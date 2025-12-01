
import React, { useState, useEffect } from 'react';
import { X, HelpCircle, Eye, Calculator, Type, List, Hash, Calendar, Upload, User, MapPin, PenTool, Table } from 'lucide-react';
import { FormField, FieldType, VisibilityRule, VisibilityOperator } from '../services/mockDatabase';

interface FieldModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (field: FormField) => void;
  initialData?: FormField | null;
  existingFields: FormField[]; // To use for visibility rules
}

const FieldModal: React.FC<FieldModalProps> = ({ isOpen, onClose, onSave, initialData, existingFields }) => {
  const [activeTab, setActiveTab] = useState<'general' | 'config' | 'advanced'>('general');
  const [formData, setFormData] = useState<Partial<FormField>>({
    label: '',
    id: '',
    type: 'short_text',
    required: false,
    options: [],
    placeholder: '',
    helpText: '',
    defaultValue: '',
    visibilityRules: [],
    formulaConfig: { expression: '' },
    tableConfig: { columns: [] },
    fileConfig: { maxSizeBytes: 5242880, allowedTypes: ['image/*', 'application/pdf'] },
    autoIdConfig: { prefix: 'REQ-', minDigits: 5 },
    userPickerConfig: { restrictToRole: '', restrictToDept: '' },
  });
  
  const [optionsText, setOptionsText] = useState('');

  // Reset or load data
  useEffect(() => {
    if (isOpen) {
        if (initialData) {
            setFormData({ 
                ...initialData,
                // Ensure sub-objects exist
                formulaConfig: initialData.formulaConfig || { expression: '' },
                tableConfig: initialData.tableConfig || { columns: [] },
                fileConfig: initialData.fileConfig || { maxSizeBytes: 5242880, allowedTypes: ['image/*', 'application/pdf'] },
                autoIdConfig: initialData.autoIdConfig || { prefix: 'REQ-', minDigits: 5 },
                userPickerConfig: initialData.userPickerConfig || { restrictToRole: '', restrictToDept: '' },
            });
            setOptionsText(initialData.options ? initialData.options.join('\n') : '');
        } else {
            setFormData({
                label: '',
                id: '',
                type: 'short_text',
                required: false,
                options: [],
                placeholder: '',
                helpText: '',
                defaultValue: '',
                visibilityRules: [],
                formulaConfig: { expression: '' },
                tableConfig: { columns: [] },
                fileConfig: { maxSizeBytes: 5242880, allowedTypes: ['image/*', 'application/pdf'] },
                autoIdConfig: { prefix: 'REQ-', minDigits: 5 },
                userPickerConfig: { restrictToRole: '', restrictToDept: '' },
            });
            setOptionsText('');
        }
        setActiveTab('general');
    }
  }, [initialData, isOpen]);

  // Auto-generate key from label if new
  const handleLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      const updates: any = { label: val };
      if (!initialData && !formData.id) {
          updates.id = val.toLowerCase().replace(/[^a-z0-9]/g, '_');
      }
      setFormData({ ...formData, ...updates });
  };

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Parse options
    const options = ['dropdown', 'multi_select', 'radio', 'checkbox_group'].includes(formData.type!)
        ? optionsText.split('\n').map(o => o.trim()).filter(o => o !== '') 
        : undefined;

    const newField: FormField = {
        id: formData.id || Math.random().toString(36).substr(2, 9),
        label: formData.label || 'New Field',
        type: formData.type as FieldType,
        required: !!formData.required,
        options,
        placeholder: formData.placeholder,
        helpText: formData.helpText,
        defaultValue: formData.defaultValue,
        visibilityRules: formData.visibilityRules,
        formulaConfig: formData.formulaConfig,
        tableConfig: formData.tableConfig,
        fileConfig: formData.fileConfig,
        autoIdConfig: formData.autoIdConfig,
        userPickerConfig: formData.userPickerConfig,
    };

    onSave(newField);
    onClose();
  };

  // Helper for visibility rules
  const addVisibilityRule = () => {
      const current = formData.visibilityRules || [];
      setFormData({ 
          ...formData, 
          visibilityRules: [...current, { fieldId: '', operator: 'eq', value: '' }] 
      });
  };

  const updateVisibilityRule = (index: number, field: keyof VisibilityRule, value: any) => {
      const current = [...(formData.visibilityRules || [])];
      current[index] = { ...current[index], [field]: value };
      setFormData({ ...formData, visibilityRules: current });
  };

  const removeVisibilityRule = (index: number) => {
      const current = [...(formData.visibilityRules || [])];
      current.splice(index, 1);
      setFormData({ ...formData, visibilityRules: current });
  };

  // Helper for Nested Column (Table) - Simplified for this demo
  const addTableColumn = () => {
      const current = formData.tableConfig?.columns || [];
      const newCol: FormField = {
          id: `col_${Math.random().toString(36).substr(2,5)}`,
          label: 'New Column',
          type: 'short_text',
          required: false
      };
      setFormData({
          ...formData,
          tableConfig: { columns: [...current, newCol] }
      });
  };
  
  const updateTableColumn = (index: number, updates: Partial<FormField>) => {
      const current = [...(formData.tableConfig?.columns || [])];
      current[index] = { ...current[index], ...updates };
      setFormData({ ...formData, tableConfig: { columns: current } });
  };

  const removeTableColumn = (index: number) => {
      const current = [...(formData.tableConfig?.columns || [])];
      current.splice(index, 1);
      setFormData({ ...formData, tableConfig: { columns: current } });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-center justify-center min-h-screen px-4 pb-20 text-center sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>
        <div className="inline-block bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-2xl sm:w-full">
            
            {/* Header */}
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                    {initialData ? 'Edit Field' : 'Add New Field'}
                </h3>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
                    <X className="h-6 w-6" />
                </button>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200">
                <nav className="-mb-px flex" aria-label="Tabs">
                    <button
                        onClick={() => setActiveTab('general')}
                        className={`w-1/3 py-4 px-1 text-center border-b-2 font-medium text-sm ${activeTab === 'general' ? 'border-brand-red text-brand-red' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                    >
                        General Settings
                    </button>
                    <button
                        onClick={() => setActiveTab('config')}
                        className={`w-1/3 py-4 px-1 text-center border-b-2 font-medium text-sm ${activeTab === 'config' ? 'border-brand-red text-brand-red' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                    >
                        Type Configuration
                    </button>
                    <button
                        onClick={() => setActiveTab('advanced')}
                        className={`w-1/3 py-4 px-1 text-center border-b-2 font-medium text-sm ${activeTab === 'advanced' ? 'border-brand-red text-brand-red' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}
                    >
                        Advanced & Logic
                    </button>
                </nav>
            </div>

            {/* Content */}
            <form onSubmit={handleSubmit} className="p-6 max-h-[70vh] overflow-y-auto">
                
                {/* GENERAL TAB */}
                {activeTab === 'general' && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Field Label</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.label}
                                    onChange={handleLabelChange}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                    placeholder="e.g. Employee Name"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Field Key (ID)</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.id}
                                    onChange={(e) => setFormData({...formData, id: e.target.value})}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm bg-gray-50 font-mono"
                                    placeholder="e.g. employee_name"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Field Type</label>
                            <select
                                value={formData.type}
                                onChange={(e) => setFormData({...formData, type: e.target.value as FieldType})}
                                className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                            >
                                <optgroup label="Text & Numbers">
                                    <option value="short_text">Short Text</option>
                                    <option value="long_text">Long Text</option>
                                    <option value="number">Number</option>
                                    <option value="email">Email</option>
                                    <option value="phone">Phone</option>
                                </optgroup>
                                <optgroup label="Selection">
                                    <option value="dropdown">Dropdown</option>
                                    <option value="multi_select">Multi-Select Dropdown</option>
                                    <option value="radio">Radio Buttons</option>
                                    <option value="checkbox_group">Checkbox Group</option>
                                </optgroup>
                                <optgroup label="Date & Time">
                                    <option value="date">Date</option>
                                    <option value="datetime">Date & Time</option>
                                    <option value="time">Time</option>
                                </optgroup>
                                <optgroup label="Files & Media">
                                    <option value="file">File Upload</option>
                                    <option value="image">Image Upload</option>
                                    <option value="pdf">PDF Upload</option>
                                    <option value="signature">Signature</option>
                                </optgroup>
                                <optgroup label="Advanced">
                                    <option value="user_picker">User Picker</option>
                                    <option value="role_picker">Role Picker</option>
                                    <option value="dept_picker">Department Picker</option>
                                    <option value="formula">Formula</option>
                                    <option value="auto_id">Auto-generated ID</option>
                                    <option value="table">Table / Line Items</option>
                                    <option value="gps">GPS Location</option>
                                    <option value="rating">Rating (1-5)</option>
                                </optgroup>
                            </select>
                        </div>

                        <div className="flex items-center space-x-4">
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={formData.required}
                                    onChange={(e) => setFormData({...formData, required: e.target.checked})}
                                    className="h-4 w-4 text-brand-red border-gray-300 rounded focus:ring-brand-red"
                                />
                                <span className="ml-2 text-sm text-gray-700 font-medium">Required Field</span>
                            </label>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Placeholder Text</label>
                            <input
                                type="text"
                                value={formData.placeholder}
                                onChange={(e) => setFormData({...formData, placeholder: e.target.value})}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                placeholder="Ghost text inside input"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Help Text</label>
                            <input
                                type="text"
                                value={formData.helpText}
                                onChange={(e) => setFormData({...formData, helpText: e.target.value})}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                placeholder="Instructions shown below input"
                            />
                        </div>
                    </div>
                )}

                {/* TYPE CONFIG TAB */}
                {activeTab === 'config' && (
                    <div className="space-y-4">
                        {['dropdown', 'multi_select', 'radio', 'checkbox_group'].includes(formData.type!) && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2 flex justify-between">
                                    Options
                                    <span className="text-xs text-gray-500 font-normal">One per line</span>
                                </label>
                                <textarea
                                    rows={5}
                                    value={optionsText}
                                    onChange={(e) => setOptionsText(e.target.value)}
                                    className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                    placeholder="Option 1&#10;Option 2&#10;Option 3"
                                />
                            </div>
                        )}

                        {formData.type === 'formula' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Formula Expression</label>
                                <input
                                    type="text"
                                    value={formData.formulaConfig?.expression}
                                    onChange={(e) => setFormData({...formData, formulaConfig: { expression: e.target.value }})}
                                    className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm font-mono"
                                    placeholder="{{qty}} * {{price}}"
                                />
                                <p className="mt-1 text-xs text-gray-500">Use {'{{field_key}}'} to reference other number fields.</p>
                            </div>
                        )}

                        {formData.type === 'user_picker' && (
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Restrict to Role</label>
                                    <select
                                        value={formData.userPickerConfig?.restrictToRole || ''}
                                        onChange={(e) => setFormData({...formData, userPickerConfig: { ...formData.userPickerConfig, restrictToRole: e.target.value }})}
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                    >
                                        <option value="">Any Role</option>
                                        <option value="Employee">Employee</option>
                                        <option value="Manager">Manager</option>
                                        <option value="ProcessOwner">ProcessOwner</option>
                                        <option value="Admin">Admin</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Restrict to Department</label>
                                    <input
                                        type="text"
                                        value={formData.userPickerConfig?.restrictToDept || ''}
                                        onChange={(e) => setFormData({...formData, userPickerConfig: { ...formData.userPickerConfig, restrictToDept: e.target.value }})}
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                        placeholder="e.g. IT, Sales"
                                    />
                                </div>
                            </div>
                        )}

                        {formData.type === 'auto_id' && (
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Prefix</label>
                                    <input
                                        type="text"
                                        value={formData.autoIdConfig?.prefix}
                                        onChange={(e) => setFormData({...formData, autoIdConfig: { ...formData.autoIdConfig!, prefix: e.target.value }})}
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Minimum Digits</label>
                                    <input
                                        type="number"
                                        value={formData.autoIdConfig?.minDigits}
                                        onChange={(e) => setFormData({...formData, autoIdConfig: { ...formData.autoIdConfig!, minDigits: parseInt(e.target.value) }})}
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                    />
                                </div>
                            </div>
                        )}

                        {formData.type === 'table' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Table Columns</label>
                                <div className="space-y-2 mb-3">
                                    {formData.tableConfig?.columns.map((col, idx) => (
                                        <div key={idx} className="flex gap-2 items-center bg-gray-50 p-2 rounded border border-gray-200">
                                            <input 
                                                className="flex-1 text-sm border-gray-300 rounded" 
                                                value={col.label} 
                                                onChange={(e) => updateTableColumn(idx, { label: e.target.value })}
                                                placeholder="Col Label"
                                            />
                                            <input 
                                                className="flex-1 text-sm border-gray-300 rounded font-mono text-xs" 
                                                value={col.id} 
                                                onChange={(e) => updateTableColumn(idx, { id: e.target.value })}
                                                placeholder="col_key"
                                            />
                                            <select 
                                                className="text-sm border-gray-300 rounded w-24"
                                                value={col.type}
                                                onChange={(e) => updateTableColumn(idx, { type: e.target.value as FieldType })}
                                            >
                                                <option value="short_text">Text</option>
                                                <option value="number">Num</option>
                                                <option value="date">Date</option>
                                                <option value="dropdown">Drop</option>
                                            </select>
                                            <button type="button" onClick={() => removeTableColumn(idx)} className="text-red-500 hover:text-red-700">
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                                <button type="button" onClick={addTableColumn} className="text-sm text-brand-red hover:underline flex items-center">
                                    <Type className="w-3 h-3 mr-1" /> Add Column
                                </button>
                            </div>
                        )}

                        {!['dropdown', 'multi_select', 'radio', 'checkbox_group', 'formula', 'auto_id', 'table', 'user_picker'].includes(formData.type!) && (
                            <div className="text-center py-8 text-gray-500 italic">
                                No specific configuration needed for this type.
                            </div>
                        )}
                    </div>
                )}

                {/* ADVANCED TAB */}
                {activeTab === 'advanced' && (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Default Value</label>
                            <input
                                type="text"
                                value={formData.defaultValue}
                                onChange={(e) => setFormData({...formData, defaultValue: e.target.value})}
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                            />
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="block text-sm font-medium text-gray-700">Visibility Rules</label>
                                <button type="button" onClick={addVisibilityRule} className="text-xs text-brand-red hover:underline">
                                    + Add Rule
                                </button>
                            </div>
                            {(!formData.visibilityRules || formData.visibilityRules.length === 0) && (
                                <p className="text-xs text-gray-400 italic">Always visible</p>
                            )}
                            <div className="space-y-2">
                                {formData.visibilityRules?.map((rule, idx) => (
                                    <div key={idx} className="flex gap-2 items-center bg-gray-50 p-2 rounded border border-gray-200">
                                        <span className="text-xs text-gray-500">Show if</span>
                                        <select 
                                            className="flex-1 text-xs border-gray-300 rounded"
                                            value={rule.fieldId}
                                            onChange={(e) => updateVisibilityRule(idx, 'fieldId', e.target.value)}
                                        >
                                            <option value="">Select Field</option>
                                            {existingFields.filter(f => f.id !== formData.id).map(f => (
                                                <option key={f.id} value={f.id}>{f.label}</option>
                                            ))}
                                        </select>
                                        <select 
                                            className="w-20 text-xs border-gray-300 rounded"
                                            value={rule.operator}
                                            onChange={(e) => updateVisibilityRule(idx, 'operator', e.target.value)}
                                        >
                                            <option value="eq">=</option>
                                            <option value="neq">!=</option>
                                            <option value="contains">has</option>
                                            <option value="gt">&gt;</option>
                                            <option value="lt">&lt;</option>
                                        </select>
                                        <input 
                                            className="flex-1 text-xs border-gray-300 rounded"
                                            value={rule.value}
                                            onChange={(e) => updateVisibilityRule(idx, 'value', e.target.value)}
                                            placeholder="Value"
                                        />
                                        <button type="button" onClick={() => removeVisibilityRule(idx)} className="text-red-500">
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-gray-200">
                    <button
                        type="button"
                        onClick={onClose}
                        className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="bg-brand-red py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red"
                    >
                        {initialData ? 'Update Field' : 'Add Field'}
                    </button>
                </div>
            </form>
        </div>
      </div>
    </div>
  );
};

export default FieldModal;
