
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { UserService, WorkflowTypeData, FormField, WorkflowStep, WorkflowRule, FieldType, NotificationTemplate } from '../../services/mockDatabase';
import FieldModal from '../../components/FieldModal';
import StepModal from '../../components/StepModal';
import RuleModal from '../../components/RuleModal';
import TemplateModal from '../../components/TemplateModal';
import TestWorkflowModal from '../../components/TestWorkflowModal';
import { Plus, Save, ArrowLeft, Trash2, Edit2, GripVertical, CheckCircle, AlertCircle, List, GitBranch, Split, PlayCircle, Bell, Settings, Type, Hash, Calendar, Upload, PenTool, Table, MapPin, Calculator } from 'lucide-react';

const WorkflowBuilder: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [workflow, setWorkflow] = useState<WorkflowTypeData | null>(null);
  const [fields, setFields] = useState<FormField[]>([]);
  const [steps, setSteps] = useState<WorkflowStep[]>([]);
  const [rules, setRules] = useState<WorkflowRule[]>([]);
  const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
  
  const [activeTab, setActiveTab] = useState<'form' | 'steps' | 'rules' | 'notifications' | 'settings'>('form');
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [isFieldModalOpen, setIsFieldModalOpen] = useState(false);
  const [currentField, setCurrentField] = useState<FormField | null>(null);

  const [isStepModalOpen, setIsStepModalOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState<WorkflowStep | null>(null);

  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
  const [currentRule, setCurrentRule] = useState<WorkflowRule | null>(null);
  
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState<NotificationTemplate | null>(null);

  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  
  // Drag state
  const [draggedRuleIndex, setDraggedRuleIndex] = useState<number | null>(null);
  const [draggedStepIndex, setDraggedStepIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchWorkflow = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const data = await UserService.getWorkflowTypeById(id);
        if (data) {
          setWorkflow(data);
          setFields(data.fields || []);
          setSteps((data.steps || []).sort((a, b) => a.order - b.order));
          setRules((data.rules || []).sort((a, b) => (a.priority || 0) - (b.priority || 0)));
          setTemplates(data.notificationTemplates || []);
        }
      } catch (error) {
        console.error('Error fetching workflow:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWorkflow();
  }, [id]);

  const handleSaveWorkflow = async () => {
    if (!workflow || !id) return;
    setIsSaving(true);
    try {
      // Re-map priorities based on current list order
      const rulesWithPriority = rules.map((r, index) => ({ ...r, priority: index + 1 }));
      setRules(rulesWithPriority);
      
      // Re-map Step Order based on current list order
      const stepsWithOrder = steps.map((s, index) => ({ ...s, order: index + 1 }));
      setSteps(stepsWithOrder);

      // Update the main workflow object with all local state
      const updatedWorkflow = { 
          ...workflow, // Keep SLA config etc which is updated directly in 'workflow' state
          fields, 
          steps: stepsWithOrder, 
          rules: rulesWithPriority,
          notificationTemplates: templates
      };

      await UserService.updateWorkflowType(id, updatedWorkflow);
      setWorkflow(updatedWorkflow); // Update local state
      
      showNotification('Workflow saved successfully!', 'success');
    } catch (error) {
      console.error('Error saving workflow:', error);
      showNotification('Failed to save workflow.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const showNotification = (message: string, type: 'success' | 'error') => {
      setNotification({ message, type });
      setTimeout(() => setNotification(null), 3000);
  };

  // --- Field Handlers ---
  const handleAddField = () => { setCurrentField(null); setIsFieldModalOpen(true); };
  const handleEditField = (field: FormField) => { setCurrentField(field); setIsFieldModalOpen(true); };
  const handleDeleteField = (fieldId: string) => { if (confirm('Remove field?')) setFields(fields.filter(f => f.id !== fieldId)); };
  const handleSaveField = (field: FormField) => {
    if (currentField) setFields(fields.map(f => f.id === field.id ? field : f));
    else setFields([...fields, field]);
  };

  // --- Step Handlers ---
  const handleAddStep = () => { setCurrentStep(null); setIsStepModalOpen(true); };
  const handleEditStep = (step: WorkflowStep) => { setCurrentStep(step); setIsStepModalOpen(true); };
  const handleDeleteStep = (stepId: string) => {
    if (confirm('Remove step?')) {
        const updatedSteps = steps.filter(s => s.id !== stepId);
        setSteps(updatedSteps); // Order will be fixed on save
    }
  };
  const handleSaveStep = (step: WorkflowStep) => {
    let newSteps = [...steps];
    if (currentStep) newSteps = newSteps.map(s => s.id === step.id ? step : s);
    else newSteps.push(step);
    setSteps(newSteps);
  };
  
  // Step Drag and Drop
  const handleStepDragStart = (e: React.DragEvent, index: number) => { 
      setDraggedStepIndex(index); 
      e.dataTransfer.setData("text/plain", index.toString()); 
      e.dataTransfer.effectAllowed = "move"; 
  };
  const handleStepDragOver = (e: React.DragEvent, index: number) => { 
      e.preventDefault(); 
      e.dataTransfer.dropEffect = "move"; 
      if (draggedStepIndex === null || draggedStepIndex === index) return; 
      
      const newSteps = [...steps]; 
      const draggedItem = newSteps[draggedStepIndex]; 
      newSteps.splice(draggedStepIndex, 1); 
      newSteps.splice(index, 0, draggedItem); 
      
      setSteps(newSteps); 
      setDraggedStepIndex(index); 
  };
  const handleStepDrop = (e: React.DragEvent) => { 
      e.preventDefault(); 
      setDraggedStepIndex(null); 
  };

  // --- Rule Handlers ---
  const handleAddRule = () => { setCurrentRule(null); setIsRuleModalOpen(true); };
  const handleEditRule = (rule: WorkflowRule) => { setCurrentRule(rule); setIsRuleModalOpen(true); };
  const handleDeleteRule = (ruleId: string) => { if (confirm('Delete rule?')) setRules(rules.filter(r => r.id !== ruleId)); };
  const handleSaveRule = (rule: WorkflowRule) => {
      if (currentRule) setRules(rules.map(r => r.id === rule.id ? rule : r));
      else setRules([...rules, { ...rule, priority: rules.length + 1 }]);
  };
  
  // Rule Drag and Drop
  const handleRuleDragStart = (e: React.DragEvent, index: number) => { 
      setDraggedRuleIndex(index); 
      e.dataTransfer.setData("text/plain", index.toString()); 
      e.dataTransfer.effectAllowed = "move"; 
  };
  const handleRuleDragOver = (e: React.DragEvent, index: number) => { 
      e.preventDefault(); 
      e.dataTransfer.dropEffect = "move"; 
      if (draggedRuleIndex === null || draggedRuleIndex === index) return; 
      
      const newRules = [...rules]; 
      const draggedItem = newRules[draggedRuleIndex]; 
      newRules.splice(draggedRuleIndex, 1); 
      newRules.splice(index, 0, draggedItem); 
      
      setRules(newRules); 
      setDraggedRuleIndex(index); 
  };
  const handleRuleDrop = (e: React.DragEvent) => { 
      e.preventDefault(); 
      setDraggedRuleIndex(null); 
  };

  // --- Template Handlers ---
  const handleAddTemplate = () => { setCurrentTemplate(null); setIsTemplateModalOpen(true); };
  const handleEditTemplate = (template: NotificationTemplate) => { setCurrentTemplate(template); setIsTemplateModalOpen(true); };
  const handleDeleteTemplate = (id: string) => { if (confirm('Delete template?')) setTemplates(templates.filter(t => t.id !== id)); };
  const handleToggleTemplate = (id: string) => { setTemplates(templates.map(t => t.id === id ? { ...t, active: !t.active } : t)); };
  const handleSaveTemplate = async (templateData: Omit<NotificationTemplate, 'id' | 'active'>) => {
      if (currentTemplate) {
          setTemplates(templates.map(t => t.id === currentTemplate.id ? { ...t, ...templateData } : t));
      } else {
          const newTemplate: NotificationTemplate = {
              ...templateData,
              id: Math.random().toString(36).substr(2, 9),
              active: true
          };
          setTemplates([...templates, newTemplate]);
      }
      return Promise.resolve();
  };

  const getFieldIcon = (type: FieldType) => {
      switch (type) {
          case 'short_text':
          case 'long_text': return <Type className="w-4 h-4 text-gray-500" />;
          case 'number': return <Hash className="w-4 h-4 text-blue-500" />;
          case 'date': 
          case 'datetime': return <Calendar className="w-4 h-4 text-green-500" />;
          case 'file':
          case 'image':
          case 'pdf': return <Upload className="w-4 h-4 text-orange-500" />;
          case 'signature': return <PenTool className="w-4 h-4 text-purple-500" />;
          case 'table': return <Table className="w-4 h-4 text-indigo-500" />;
          case 'gps': return <MapPin className="w-4 h-4 text-red-500" />;
          case 'formula': return <Calculator className="w-4 h-4 text-teal-500" />;
          default: return <List className="w-4 h-4 text-gray-400" />;
      }
  };


  if (isLoading) {
    return (
        <div className="flex justify-center items-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-red"></div>
        </div>
    );
  }

  if (!workflow) {
    return (
        <div className="text-center py-12">
            <h2 className="text-xl font-bold text-gray-900">Workflow not found</h2>
            <Link to="/admin/workflows" className="text-brand-red hover:underline mt-2 inline-block">Return to list</Link>
        </div>
    );
  }

  return (
    <div className="space-y-6">
       {notification && (
            <div className={`fixed top-20 right-4 px-4 py-3 rounded shadow-lg z-50 text-white flex items-center ${notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
                {notification.type === 'success' ? <CheckCircle className="w-5 h-5 mr-2" /> : <AlertCircle className="w-5 h-5 mr-2" />}
                {notification.message}
            </div>
       )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div className="flex items-center gap-4">
             <Link to="/admin/workflows" className="p-2 rounded-full hover:bg-gray-100 text-gray-500">
                <ArrowLeft className="w-5 h-5" />
             </Link>
             <div>
                <h2 className="text-2xl font-bold text-brand-black">Workflow Builder</h2>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span className="font-medium text-gray-900">{workflow.name}</span>
                </div>
             </div>
        </div>
        <div className="flex gap-3">
             <button onClick={() => setIsTestModalOpen(true)} className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none">
                <PlayCircle className="w-4 h-4 mr-2 text-green-600" /> Test Logic
             </button>
             <button onClick={handleSaveWorkflow} disabled={isSaving} className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-brand-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 disabled:opacity-50">
                <Save className="w-4 h-4 mr-2" /> {isSaving ? 'Saving...' : 'Save Changes'}
             </button>
        </div>
      </div>

      <div className="border-b border-gray-200 overflow-x-auto">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            {[
                { id: 'form', icon: List, label: 'Form Designer' },
                { id: 'steps', icon: GitBranch, label: 'Steps' },
                { id: 'rules', icon: Split, label: 'Rules' },
                { id: 'notifications', icon: Bell, label: 'Notifications' },
                { id: 'settings', icon: Settings, label: 'Settings & SLA' }
            ].map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`${
                    activeTab === tab.id
                        ? 'border-brand-red text-brand-red'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
                >
                    <tab.icon className="w-4 h-4 mr-2" />
                    {tab.label}
                </button>
            ))}
        </nav>
      </div>

      <div className="min-h-[400px]">
          {/* --- FORM DESIGNER TAB --- */}
          {activeTab === 'form' && (
              <div className="bg-white shadow rounded-lg p-6">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-medium text-gray-900">Form Fields</h3>
                      <button onClick={handleAddField} className="text-sm text-brand-red hover:underline font-medium flex items-center">
                          <Plus className="w-4 h-4 mr-1" /> Add Field
                      </button>
                  </div>
                  
                  {fields.length === 0 ? (
                      <div className="text-center py-12 bg-gray-50 rounded border-2 border-dashed border-gray-200">
                          <p className="text-gray-500">No fields added yet.</p>
                          <button onClick={handleAddField} className="mt-2 text-brand-red font-medium">Add your first field</button>
                      </div>
                  ) : (
                      <div className="space-y-3">
                          {fields.map((field, idx) => (
                              <div key={field.id} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-md hover:shadow-sm">
                                  <div className="flex items-center gap-3">
                                      <span className="text-gray-400 text-xs font-mono w-6 text-center">{idx + 1}</span>
                                      <div className="p-2 bg-gray-50 rounded text-gray-500">
                                          {getFieldIcon(field.type)}
                                      </div>
                                      <div>
                                          <p className="text-sm font-medium text-gray-900">{field.label}</p>
                                          <div className="flex items-center gap-2">
                                              <p className="text-xs text-gray-500 font-mono">{field.id}</p>
                                              {field.required && <span className="text-xs bg-red-100 text-red-800 px-1.5 rounded">Req</span>}
                                              {field.visibilityRules && field.visibilityRules.length > 0 && <span className="text-xs bg-blue-100 text-blue-800 px-1.5 rounded">Logic</span>}
                                          </div>
                                      </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                      <button onClick={() => handleEditField(field)} className="p-1 text-gray-400 hover:text-blue-600">
                                          <Edit2 className="w-4 h-4" />
                                      </button>
                                      <button onClick={() => handleDeleteField(field.id)} className="p-1 text-gray-400 hover:text-red-600">
                                          <Trash2 className="w-4 h-4" />
                                      </button>
                                  </div>
                              </div>
                          ))}
                      </div>
                  )}
              </div>
          )}

          {/* --- STEPS TAB --- */}
          {activeTab === 'steps' && (
              <div className="bg-white shadow rounded-lg p-6">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-medium text-gray-900">Workflow Steps</h3>
                      <button onClick={handleAddStep} className="text-sm text-brand-red hover:underline font-medium flex items-center">
                          <Plus className="w-4 h-4 mr-1" /> Add Step
                      </button>
                  </div>

                  {steps.length === 0 ? (
                      <div className="text-center py-12 bg-gray-50 rounded border-2 border-dashed border-gray-200">
                          <p className="text-gray-500">No approval steps defined.</p>
                      </div>
                  ) : (
                      <div className="space-y-2">
                          {steps.map((step, idx) => (
                              <div 
                                key={step.id} 
                                draggable 
                                onDragStart={(e) => handleStepDragStart(e, idx)}
                                onDragOver={(e) => handleStepDragOver(e, idx)}
                                onDrop={handleStepDrop}
                                className={`flex items-center justify-between p-4 bg-white border rounded-md transition-all ${draggedStepIndex === idx ? 'opacity-50 border-brand-red border-dashed' : 'border-gray-200 hover:shadow-md'}`}
                              >
                                  <div className="flex items-center gap-4">
                                      <div className="cursor-move text-gray-300 hover:text-gray-600">
                                          <GripVertical className="w-5 h-5" />
                                      </div>
                                      <div className="h-8 w-8 rounded-full bg-brand-black text-white flex items-center justify-center font-bold text-sm">
                                          {idx + 1}
                                      </div>
                                      <div>
                                          <p className="text-sm font-bold text-gray-900">{step.name}</p>
                                          <p className="text-xs text-gray-500">
                                              Assignee: <span className="font-medium">{step.actorType === 'Dynamic' ? 'Dynamic' : step.actorValue}</span>
                                          </p>
                                      </div>
                                  </div>
                                  <div className="flex items-center gap-4">
                                      <div className="flex gap-1">
                                          {step.actions.map(a => (
                                              <span key={a} className="px-2 py-0.5 rounded text-xs bg-gray-100 text-gray-600 border border-gray-200">{a}</span>
                                          ))}
                                      </div>
                                      <div className="flex items-center gap-2 border-l pl-4 border-gray-200">
                                          <button onClick={() => handleEditStep(step)} className="p-1 text-gray-400 hover:text-blue-600">
                                              <Edit2 className="w-4 h-4" />
                                          </button>
                                          <button onClick={() => handleDeleteStep(step.id)} className="p-1 text-gray-400 hover:text-red-600">
                                              <Trash2 className="w-4 h-4" />
                                          </button>
                                      </div>
                                  </div>
                              </div>
                          ))}
                      </div>
                  )}
                  <p className="text-xs text-gray-400 mt-4 text-center">Drag and drop to reorder execution sequence.</p>
              </div>
          )}

          {/* --- RULES TAB --- */}
          {activeTab === 'rules' && (
              <div className="bg-white shadow rounded-lg p-6">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-medium text-gray-900">Condition Rules</h3>
                      <button onClick={handleAddRule} className="text-sm text-brand-red hover:underline font-medium flex items-center">
                          <Plus className="w-4 h-4 mr-1" /> Add Rule
                      </button>
                  </div>

                  {rules.length === 0 ? (
                      <div className="text-center py-12 bg-gray-50 rounded border-2 border-dashed border-gray-200">
                          <p className="text-gray-500">No rules defined.</p>
                      </div>
                  ) : (
                      <div className="space-y-2">
                          {rules.map((rule, idx) => (
                              <div 
                                key={rule.id}
                                draggable 
                                onDragStart={(e) => handleRuleDragStart(e, idx)}
                                onDragOver={(e) => handleRuleDragOver(e, idx)}
                                onDrop={handleRuleDrop} 
                                className={`flex items-center justify-between p-3 bg-white border rounded-md ${draggedRuleIndex === idx ? 'opacity-50 border-brand-red border-dashed' : 'border-gray-200 hover:shadow-md'}`}
                              >
                                  <div className="flex items-center gap-3">
                                      <div className="cursor-move text-gray-300 hover:text-gray-600">
                                          <GripVertical className="w-4 h-4" />
                                      </div>
                                      <div className="text-xs font-mono text-gray-400 w-6 text-center">#{idx + 1}</div>
                                      <div>
                                          <p className="text-sm font-bold text-gray-900">{rule.name}</p>
                                          <div className="text-xs text-gray-600 flex items-center gap-1 mt-0.5">
                                              <span className="bg-gray-100 px-1 rounded">IF {rule.fieldId} {rule.operator} {rule.value}</span>
                                              <span>THEN</span>
                                              <span className={`px-1 rounded text-white ${
                                                  rule.actionType === 'SkipStep' ? 'bg-orange-500' :
                                                  rule.actionType === 'AddStep' ? 'bg-purple-500' :
                                                  rule.actionType === 'GoToStep' ? 'bg-blue-500' :
                                                  'bg-green-500'
                                              }`}>
                                                  {rule.actionType}
                                              </span>
                                              <span>{rule.actionTarget}</span>
                                          </div>
                                      </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                      <button onClick={() => handleEditRule(rule)} className="p-1 text-gray-400 hover:text-blue-600">
                                          <Edit2 className="w-4 h-4" />
                                      </button>
                                      <button onClick={() => handleDeleteRule(rule.id)} className="p-1 text-gray-400 hover:text-red-600">
                                          <Trash2 className="w-4 h-4" />
                                      </button>
                                  </div>
                              </div>
                          ))}
                      </div>
                  )}
                  <p className="text-xs text-gray-400 mt-4 text-center">Rules are evaluated in order. Higher rules take precedence.</p>
              </div>
          )}

          {/* --- NOTIFICATIONS TAB --- */}
          {activeTab === 'notifications' && (
              <div className="bg-white shadow rounded-lg p-6">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-medium text-gray-900">Notification Templates</h3>
                      <button onClick={handleAddTemplate} className="text-sm text-brand-red hover:underline font-medium flex items-center">
                          <Plus className="w-4 h-4 mr-1" /> Add Template
                      </button>
                  </div>

                  <div className="space-y-3">
                      {templates.map(tpl => (
                          <div key={tpl.id} className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-md hover:bg-gray-50">
                              <div>
                                  <div className="flex items-center gap-2">
                                      <p className="text-sm font-bold text-gray-900">{tpl.name}</p>
                                      {!tpl.active && <span className="text-xs bg-gray-200 text-gray-600 px-1.5 rounded">Inactive</span>}
                                  </div>
                                  <div className="text-xs text-gray-500 mt-1 flex gap-2">
                                      <span className="bg-blue-50 text-blue-700 px-1.5 rounded">{tpl.channel}</span>
                                      <span>On {tpl.eventType}</span>
                                  </div>
                              </div>
                              <div className="flex items-center gap-3">
                                  <button 
                                    onClick={() => handleToggleTemplate(tpl.id)} 
                                    className={`text-xs font-medium ${tpl.active ? 'text-red-600' : 'text-green-600'} hover:underline`}
                                  >
                                      {tpl.active ? 'Disable' : 'Enable'}
                                  </button>
                                  <div className="h-4 w-px bg-gray-300"></div>
                                  <button onClick={() => handleEditTemplate(tpl)} className="text-gray-400 hover:text-blue-600">
                                      <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button onClick={() => handleDeleteTemplate(tpl.id)} className="text-gray-400 hover:text-red-600">
                                      <Trash2 className="w-4 h-4" />
                                  </button>
                              </div>
                          </div>
                      ))}
                      {templates.length === 0 && (
                          <p className="text-center text-gray-500 text-sm py-4">No templates configured.</p>
                      )}
                  </div>
              </div>
          )}

          {/* --- SETTINGS TAB --- */}
          {activeTab === 'settings' && workflow && (
               <div className="bg-white shadow rounded-lg p-6 max-w-2xl">
                   <h3 className="text-lg font-medium text-gray-900 mb-6">SLA Configuration</h3>
                   
                   <div className="space-y-6">
                       <div className="flex items-center justify-between">
                           <div>
                               <label className="text-sm font-medium text-gray-900">Enable SLA Tracking</label>
                               <p className="text-xs text-gray-500">Track delays and flag requests.</p>
                           </div>
                           <div className="flex items-center">
                               <input 
                                    type="checkbox" 
                                    className="h-4 w-4 text-brand-red border-gray-300 rounded"
                                    checked={workflow.slaConfig?.enabled}
                                    onChange={(e) => setWorkflow({...workflow, slaConfig: { ...workflow.slaConfig!, enabled: e.target.checked }})}
                               />
                           </div>
                       </div>

                       {workflow.slaConfig?.enabled && (
                           <div className="grid grid-cols-2 gap-6 bg-gray-50 p-4 rounded-md border border-gray-200">
                               <div>
                                   <label className="block text-sm font-medium text-gray-700">Warning Threshold (Hours)</label>
                                   <input 
                                        type="number" 
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                        value={workflow.slaConfig.warningHours}
                                        onChange={(e) => setWorkflow({...workflow, slaConfig: { ...workflow.slaConfig!, warningHours: parseInt(e.target.value) }})}
                                   />
                               </div>
                               <div>
                                   <label className="block text-sm font-medium text-gray-700">Critical Threshold (Hours)</label>
                                   <input 
                                        type="number" 
                                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                        value={workflow.slaConfig.criticalHours}
                                        onChange={(e) => setWorkflow({...workflow, slaConfig: { ...workflow.slaConfig!, criticalHours: parseInt(e.target.value) }})}
                                   />
                               </div>
                           </div>
                       )}
                   </div>
               </div>
          )}
      </div>

      <FieldModal
        isOpen={isFieldModalOpen}
        onClose={() => setIsFieldModalOpen(false)}
        onSave={handleSaveField}
        initialData={currentField}
        existingFields={fields}
      />

      <StepModal
        isOpen={isStepModalOpen}
        onClose={() => setIsStepModalOpen(false)}
        onSave={handleSaveStep}
        initialData={currentStep}
        stepCount={steps.length}
      />

      <RuleModal
        isOpen={isRuleModalOpen}
        onClose={() => setIsRuleModalOpen(false)}
        onSave={handleSaveRule}
        initialData={currentRule}
        fields={fields}
        steps={steps}
        workflowTypeId={workflow?.id || ''}
      />

      <TemplateModal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        onSave={handleSaveTemplate}
        initialData={currentTemplate}
      />

      {workflow && (
        <TestWorkflowModal
            isOpen={isTestModalOpen}
            onClose={() => setIsTestModalOpen(false)}
            workflowType={{ ...workflow, fields, steps, rules }} // Pass current state
        />
      )}
    </div>
  );
};

export default WorkflowBuilder;
