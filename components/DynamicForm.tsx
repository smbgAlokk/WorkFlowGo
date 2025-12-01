
import React, { useEffect, useState } from 'react';
import { FormField, VisibilityRule, UserService, UserData } from '../services/mockDatabase';
import { UploadCloud, CheckCircle, Plus, Trash2, MapPin, PenTool, Star, Loader2, AlertCircle } from 'lucide-react';

interface DynamicFormProps {
  fields: FormField[];
  initialData?: Record<string, any>;
  onSubmit?: (data: Record<string, any>) => void;
  readOnly?: boolean;
  onChange?: (data: Record<string, any>) => void;
}

const DynamicForm: React.FC<DynamicFormProps> = ({ fields, initialData, onSubmit, readOnly, onChange }) => {
  const [data, setData] = useState<Record<string, any>>(initialData || {});
  const [visibleFields, setVisibleFields] = useState<FormField[]>([]);
  const [systemUsers, setSystemUsers] = useState<UserData[]>([]);
  const [gpsLoading, setGpsLoading] = useState<Record<string, boolean>>({});

  // Update internal state when initialData changes
  useEffect(() => {
    if (initialData) setData(initialData);
  }, [initialData]);

  // Fetch users for User Pickers
  useEffect(() => {
    const loadUsers = async () => {
        try {
            const users = await UserService.getUsers();
            setSystemUsers(users);
        } catch (e) {
            console.error("Failed to load users for picker", e);
        }
    };
    loadUsers();
  }, []);

  // Handle Visibility Logic
  useEffect(() => {
    const newVisible = fields.filter(field => {
      if (!field.visibilityRules || field.visibilityRules.length === 0) return true;
      return field.visibilityRules.every(rule => checkVisibility(rule, data));
    });
    setVisibleFields(newVisible);
  }, [fields, data]);

  // Handle Formula Logic
  useEffect(() => {
    let changed = false;
    const newData = { ...data };

    fields.filter(f => f.type === 'formula').forEach(f => {
       if (f.formulaConfig?.expression) {
           let expr = f.formulaConfig.expression;
           // Replace {{field_key}} with values. Default to 0 if empty/nan for safety.
           const matches = expr.match(/\{\{([^}]+)\}\}/g);
           if (matches) {
               matches.forEach(match => {
                   const key = match.replace(/\{\{|\}\}/g, '');
                   const val = data[key] ? Number(data[key]) : 0;
                   expr = expr.replace(match, (isNaN(val) ? 0 : val).toString());
               });
           }
           try {
               // Safe eval for basic math
               // eslint-disable-next-line no-new-func
               const result = Function(`"use strict"; return (${expr})`)();
               // Round to 2 decimals if needed
               const finalResult = Math.round(result * 100) / 100;
               
               if (newData[f.id] !== finalResult) {
                   newData[f.id] = finalResult;
                   changed = true;
               }
           } catch (e) {
               // Ignore calc errors (e.g. division by zero)
           }
       }
    });

    if (changed) {
        setData(newData);
        if (onChange) onChange(newData);
    }
  }, [data, fields, onChange]);

  const checkVisibility = (rule: VisibilityRule, currentData: Record<string, any>): boolean => {
      const val = currentData[rule.fieldId];
      const target = rule.value;

      switch (rule.operator) {
          case 'eq': return String(val) === target;
          case 'neq': return String(val) !== target;
          case 'contains': return String(val).includes(target || '');
          case 'gt': return Number(val) > Number(target);
          case 'lt': return Number(val) < Number(target);
          case 'filled': return !!val;
          case 'empty': return !val;
          default: return true;
      }
  };

  const handleChange = (id: string, value: any) => {
    const newData = { ...data, [id]: value };
    setData(newData);
    if (onChange) onChange(newData);
  };

  const handleGPS = (fieldId: string) => {
      if (!navigator.geolocation) {
          alert("Geolocation is not supported by your browser");
          return;
      }
      setGpsLoading(prev => ({ ...prev, [fieldId]: true }));
      navigator.geolocation.getCurrentPosition(
          (position) => {
              const coords = `${position.coords.latitude.toFixed(6)}, ${position.coords.longitude.toFixed(6)}`;
              handleChange(fieldId, coords);
              setGpsLoading(prev => ({ ...prev, [fieldId]: false }));
          },
          (error) => {
              console.error("Error getting location", error);
              alert("Unable to retrieve location: " + error.message);
              setGpsLoading(prev => ({ ...prev, [fieldId]: false }));
          },
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      
      // Custom Validation for Checkbox Groups (HTML5 'required' doesn't handle "at least one" for groups)
      for (const field of visibleFields) {
          if (field.type === 'checkbox_group' && field.required) {
              const val = data[field.id];
              if (!Array.isArray(val) || val.length === 0) {
                  alert(`Please select at least one option for "${field.label}"`);
                  return;
              }
          }
      }

      if (onSubmit) onSubmit(data);
  };

  // --- Render Helpers ---

  const renderInput = (field: FormField) => {
      if (readOnly) {
           const val = data[field.id];
           if (field.type === 'file' || field.type === 'image' || field.type === 'pdf') {
               return <span className="text-brand-red underline cursor-pointer">{val || 'No file'}</span>;
           }
           if (field.type === 'signature') {
               return val ? <div className="border border-gray-300 p-3 bg-gray-50 text-sm italic text-gray-500 font-script">Signed: {val}</div> : <span>-</span>;
           }
           if (field.type === 'rating') {
               return <div className="flex text-yellow-500">{Array(Number(val)||0).fill(0).map((_,i) => <Star key={i} className="w-4 h-4 fill-current"/>)}</div>
           }
           if (field.type === 'table') {
               return renderTable(field, true);
           }
           if (Array.isArray(val)) {
               return <span className="text-gray-900">{val.join(', ')}</span>;
           }
           return <span className="text-gray-900">{typeof val === 'object' ? JSON.stringify(val) : String(val || '-')}</span>;
      }

      switch (field.type) {
        case 'short_text':
        case 'email':
        case 'phone':
             return (
                 <input
                    type={field.type === 'email' ? 'email' : field.type === 'phone' ? 'tel' : 'text'}
                    className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                    placeholder={field.placeholder}
                    value={data[field.id] || ''}
                    onChange={e => handleChange(field.id, e.target.value)}
                    required={field.required}
                 />
             );
        case 'long_text':
             return (
                 <textarea
                    rows={4}
                    className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                    placeholder={field.placeholder}
                    value={data[field.id] || ''}
                    onChange={e => handleChange(field.id, e.target.value)}
                    required={field.required}
                 />
             );
        case 'number':
        case 'rating': 
            if (field.type === 'rating') return renderRating(field);
            return (
                <input
                    type="number"
                    className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                    placeholder={field.placeholder}
                    value={data[field.id] || ''}
                    onChange={e => handleChange(field.id, e.target.value)}
                    required={field.required}
                    step="any"
                 />
             );
        case 'date':
        case 'datetime':
        case 'time':
             return (
                <input
                    type={field.type === 'datetime' ? 'datetime-local' : field.type}
                    className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                    value={data[field.id] || ''}
                    onChange={e => handleChange(field.id, e.target.value)}
                    required={field.required}
                 />
             );
        case 'dropdown':
        case 'role_picker':
        case 'dept_picker':
        case 'location_picker':
             const options = field.options && field.options.length > 0 ? field.options :
                field.type === 'role_picker' ? ['Employee', 'Manager', 'ProcessOwner', 'Admin'] :
                field.type === 'dept_picker' ? ['IT', 'Sales', 'HR', 'Finance', 'Marketing', 'Operations'] :
                field.type === 'location_picker' ? ['New York (HQ)', 'London', 'Tokyo', 'Singapore', 'Berlin', 'Remote'] :
                [];
             return (
                 <select
                    className="block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                    value={data[field.id] || ''}
                    onChange={e => handleChange(field.id, e.target.value)}
                    required={field.required}
                 >
                     <option value="">Select...</option>
                     {options.map(o => <option key={o} value={o}>{o}</option>)}
                 </select>
             );
        case 'multi_select':
            return (
                <select
                    multiple
                    className="block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm h-32"
                    value={data[field.id] || []}
                    onChange={e => {
                        const options = Array.from(e.target.selectedOptions, option => option.value);
                        handleChange(field.id, options);
                    }}
                    required={field.required}
                >
                    {field.options?.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
            );
        case 'user_picker':
             // Filter users based on config
             const usersToDisplay = systemUsers.filter(u => {
                 if (field.userPickerConfig?.restrictToRole && u.role !== field.userPickerConfig.restrictToRole) return false;
                 if (field.userPickerConfig?.restrictToDept && u.department !== field.userPickerConfig.restrictToDept) return false;
                 return true;
             });

             return (
                 <select
                    className="block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                    value={data[field.id] || ''}
                    onChange={e => handleChange(field.id, e.target.value)}
                    required={field.required}
                 >
                     <option value="">Select User...</option>
                     {usersToDisplay.map(u => (
                         <option key={u.id} value={u.email}>{u.name} ({u.role})</option>
                     ))}
                 </select>
             );
        case 'radio':
             return (
                 <div className="space-y-2 mt-2">
                     {field.options?.map(opt => (
                         <div key={opt} className="flex items-center">
                             <input
                                id={`${field.id}_${opt}`}
                                type="radio"
                                className="focus:ring-brand-red h-4 w-4 text-brand-red border-gray-300"
                                name={field.id}
                                value={opt}
                                checked={data[field.id] === opt}
                                onChange={e => handleChange(field.id, e.target.value)}
                                required={field.required}
                             />
                             <label htmlFor={`${field.id}_${opt}`} className="ml-3 block text-sm font-medium text-gray-700">
                                {opt}
                             </label>
                         </div>
                     ))}
                 </div>
             );
        case 'checkbox_group':
             const currentValues = (data[field.id] as string[]) || [];
             return (
                 <div className="space-y-2 mt-2">
                     {field.options?.map(opt => (
                         <div key={opt} className="flex items-center">
                             <input
                                id={`${field.id}_${opt}`}
                                type="checkbox"
                                className="focus:ring-brand-red h-4 w-4 text-brand-red border-gray-300 rounded"
                                value={opt}
                                checked={currentValues.includes(opt)}
                                onChange={e => {
                                    if (e.target.checked) {
                                        handleChange(field.id, [...currentValues, opt]);
                                    } else {
                                        handleChange(field.id, currentValues.filter(v => v !== opt));
                                    }
                                }}
                             />
                             <label htmlFor={`${field.id}_${opt}`} className="ml-3 block text-sm font-medium text-gray-700">
                                {opt}
                             </label>
                         </div>
                     ))}
                 </div>
             );
        case 'file':
        case 'image':
        case 'pdf':
             return (
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md relative hover:bg-gray-50 transition-colors">
                    <div className="space-y-1 text-center">
                        <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                        <div className="flex text-sm text-gray-600 justify-center">
                            <label className="relative cursor-pointer bg-white rounded-md font-medium text-brand-red hover:text-red-500 focus-within:outline-none">
                                <span>Upload a file</span>
                                <input 
                                    type="file" 
                                    className="sr-only" 
                                    accept={field.fileConfig?.allowedTypes?.join(',') || '*/*'}
                                    onChange={(e) => {
                                        if (e.target.files?.[0]) handleChange(field.id, e.target.files[0].name);
                                    }}
                                    required={field.required && !data[field.id]}
                                />
                            </label>
                        </div>
                        <p className="text-xs text-gray-500">Max size {field.fileConfig?.maxSizeBytes ? (field.fileConfig.maxSizeBytes/1024/1024).toFixed(1) + 'MB' : '5MB'}</p>
                        {data[field.id] && (
                            <div className="flex items-center justify-center text-sm text-green-600 mt-2 font-medium">
                                <CheckCircle className="w-4 h-4 mr-1" />
                                {data[field.id]}
                            </div>
                        )}
                    </div>
                </div>
             );
        case 'signature':
             return (
                 <div 
                    className={`border-2 border-gray-300 rounded-md h-32 bg-white flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors ${field.required && !data[field.id] ? 'border-dashed' : 'border-solid'}`} 
                    onClick={() => handleChange(field.id, 'Signed by User (' + new Date().toLocaleTimeString() + ')')}
                 >
                     {data[field.id] ? (
                         <div className="text-center">
                             <span className="text-green-600 font-script text-2xl italic block">{data[field.id]}</span>
                             <span className="text-xs text-gray-400">Click to re-sign</span>
                         </div>
                     ) : (
                         <div className="text-gray-400 flex flex-col items-center">
                             <PenTool className="w-6 h-6 mb-1"/>
                             <span className="text-sm font-medium">Tap to Sign</span>
                         </div>
                     )}
                     <input type="hidden" value={data[field.id] || ''} required={field.required} />
                 </div>
             );
        case 'gps':
             return (
                 <div className="flex items-center gap-2">
                     <button 
                        type="button" 
                        onClick={() => handleGPS(field.id)} 
                        disabled={gpsLoading[field.id]}
                        className="flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red disabled:opacity-50"
                     >
                         {gpsLoading[field.id] ? (
                             <Loader2 className="w-4 h-4 mr-2 animate-spin text-brand-red" />
                         ) : (
                             <MapPin className={`w-4 h-4 mr-2 ${data[field.id] ? 'text-green-500' : 'text-gray-400'}`} />
                         )}
                         {data[field.id] ? "Update Location" : "Get Current Location"}
                     </button>
                     {data[field.id] && <span className="text-xs text-gray-500 font-mono">{data[field.id]}</span>}
                     <input type="hidden" value={data[field.id] || ''} required={field.required} />
                 </div>
             );
        case 'auto_id':
             return (
                 <input
                    type="text"
                    className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 bg-gray-100 text-gray-500 sm:text-sm cursor-not-allowed"
                    value={data[field.id] || '(Auto-generated)'}
                    disabled
                 />
             );
        case 'formula':
             return (
                 <input
                    type="text"
                    className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 bg-gray-50 font-bold text-gray-900 sm:text-sm cursor-not-allowed"
                    value={data[field.id] || ''}
                    disabled
                 />
             );
        case 'table':
             return renderTable(field, false);
        default:
             return <input type="text" className="block w-full border border-gray-300 rounded-md p-2" disabled placeholder="Unknown Type" />;
      }
  };

  const renderRating = (field: FormField) => {
      const current = Number(data[field.id]) || 0;
      return (
          <div className="flex gap-1 items-center">
              {[1,2,3,4,5].map(star => (
                  <button 
                    key={star} 
                    type="button" 
                    onClick={() => handleChange(field.id, star)}
                    className="focus:outline-none focus:scale-110 transition-transform p-1"
                  >
                      <Star className={`w-8 h-8 ${star <= current ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                  </button>
              ))}
              <input type="hidden" value={data[field.id] || ''} required={field.required} />
              <span className="ml-2 text-sm text-gray-500">{current > 0 ? `${current}/5` : ''}</span>
          </div>
      )
  };

  const renderTable = (field: FormField, isReadOnly: boolean) => {
      const columns = field.tableConfig?.columns || [];
      const rows = (data[field.id] as any[]) || [];

      const addRow = () => {
          const newRow: any = {};
          columns.forEach(c => newRow[c.id] = '');
          handleChange(field.id, [...rows, newRow]);
      };

      const updateRow = (idx: number, colId: string, val: any) => {
          const newRows = [...rows];
          newRows[idx] = { ...newRows[idx], [colId]: val };
          handleChange(field.id, newRows);
      };

      const deleteRow = (idx: number) => {
          const newRows = rows.filter((_, i) => i !== idx);
          handleChange(field.id, newRows);
      };

      return (
          <div className="border border-gray-200 rounded-md overflow-hidden ring-1 ring-gray-200">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            {columns.map(col => (
                                <th key={col.id} className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[120px]">
                                    {col.label} {col.required && <span className="text-red-500">*</span>}
                                </th>
                            ))}
                            {!isReadOnly && <th className="w-10"></th>}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                                {columns.map(col => (
                                    <td key={col.id} className="px-3 py-2 whitespace-nowrap">
                                        {isReadOnly ? (
                                            <span className="text-sm text-gray-900">{row[col.id]}</span>
                                        ) : (
                                            <input 
                                                className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-brand-red focus:border-brand-red sm:text-xs py-1.5 px-2"
                                                value={row[col.id] || ''}
                                                onChange={(e) => updateRow(rIdx, col.id, e.target.value)}
                                                type={col.type === 'number' ? 'number' : 'text'}
                                                required={col.required}
                                                placeholder={col.label}
                                            />
                                        )}
                                    </td>
                                ))}
                                {!isReadOnly && (
                                    <td className="px-2 py-2 whitespace-nowrap text-right">
                                        <button type="button" onClick={() => deleteRow(rIdx)} className="text-gray-400 hover:text-red-500">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))}
                        {rows.length === 0 && (
                            <tr>
                                <td colSpan={columns.length + (isReadOnly ? 0 : 1)} className="px-3 py-4 text-center text-sm text-gray-400 italic">
                                    No items added.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
              </div>
              {!isReadOnly && (
                  <div className="bg-gray-50 px-4 py-2 border-t border-gray-200">
                      <button type="button" onClick={addRow} className="text-xs font-bold text-brand-red flex items-center hover:text-red-700">
                          <Plus className="w-4 h-4 mr-1" /> ADD ITEM
                      </button>
                  </div>
              )}
          </div>
      );
  };

  return (
    <form onSubmit={handleFormSubmit} className="space-y-6" noValidate={false}>
        {visibleFields.map((field) => (
            <div key={field.id} className="space-y-1">
                <div className="flex justify-between items-baseline">
                    <label htmlFor={field.id} className="block text-sm font-medium text-gray-700">
                        {field.label} {field.required && <span className="text-brand-red">*</span>}
                    </label>
                </div>
                
                {renderInput(field)}

                {field.helpText && (
                    <p className="text-xs text-gray-500 mt-1">{field.helpText}</p>
                )}
            </div>
        ))}
        
        {visibleFields.length === 0 && (
            <div className="text-center py-12 text-gray-500">
                No visible fields for this section.
            </div>
        )}

        {!readOnly && onSubmit && (
            <div className="pt-6 border-t border-gray-200 flex justify-end">
                <button
                    type="submit"
                    className="inline-flex justify-center rounded-md border border-transparent shadow-sm px-6 py-2 bg-brand-red text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red sm:text-sm"
                >
                    Submit Request
                </button>
            </div>
        )}
    </form>
  );
};

export default DynamicForm;
