import React, { useState, useEffect } from 'react';
import { X, Clock } from 'lucide-react';
import { WorkflowStep, ActorType, ActionType, ReminderConfig } from '../services/mockDatabase';

interface StepModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (step: WorkflowStep) => void;
  initialData?: WorkflowStep | null;
  stepCount: number;
}

const StepModal: React.FC<StepModalProps> = ({ isOpen, onClose, onSave, initialData, stepCount }) => {
  const [formData, setFormData] = useState<Partial<WorkflowStep>>({
    name: '',
    actorType: 'Role',
    actorValue: 'Manager',
    actions: ['Approve', 'Reject'],
    order: 0,
    reminderConfig: {
        enabled: false,
        intervalHours: 24,
        maxReminders: 3,
        escalateTo: ''
    }
  });

  useEffect(() => {
    if (isOpen) {
        if (initialData) {
            setFormData({ 
                ...initialData,
                reminderConfig: initialData.reminderConfig || {
                    enabled: false,
                    intervalHours: 24,
                    maxReminders: 3,
                    escalateTo: ''
                }
            });
        } else {
            setFormData({
                name: '',
                actorType: 'Role',
                actorValue: 'Manager',
                actions: ['Approve', 'Reject'],
                order: stepCount + 1,
                reminderConfig: {
                    enabled: false,
                    intervalHours: 24,
                    maxReminders: 3,
                    escalateTo: ''
                }
            });
        }
    }
  }, [initialData, isOpen, stepCount]);

  if (!isOpen) return null;

  const handleActionChange = (action: ActionType) => {
    const currentActions = formData.actions || [];
    if (currentActions.includes(action)) {
      setFormData({ ...formData, actions: currentActions.filter(a => a !== action) });
    } else {
      setFormData({ ...formData, actions: [...currentActions, action] });
    }
  };

  const handleReminderChange = (field: keyof ReminderConfig, value: any) => {
      setFormData(prev => ({
          ...prev,
          reminderConfig: {
              ...prev.reminderConfig!,
              [field]: value
          }
      }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newStep: WorkflowStep = {
        id: initialData?.id || Math.random().toString(36).substr(2, 9),
        name: formData.name || 'New Step',
        actorType: formData.actorType as ActorType,
        actorValue: formData.actorValue as string,
        actions: formData.actions || [],
        order: formData.order || stepCount + 1,
        reminderConfig: formData.reminderConfig
    };

    onSave(newStep);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose}></div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full sm:p-6">
          <div className="absolute top-0 right-0 pt-4 pr-4">
            <button
              type="button"
              className="bg-white rounded-md text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red"
              onClick={onClose}
            >
              <span className="sr-only">Close</span>
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          
          <div className="sm:flex sm:items-start">
            <div className="mt-3 text-center sm:mt-0 sm:ml-0 sm:text-left w-full">
              <h3 className="text-lg leading-6 font-medium text-gray-900" id="modal-title">
                {initialData ? 'Edit Step' : 'Add Workflow Step'}
              </h3>
              <div className="mt-4">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Basic Info Section */}
                  <div className="space-y-4">
                      <h4 className="text-sm font-medium text-gray-900 border-b pb-2">Basic Information</h4>
                      <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Step Name</label>
                        <input
                        type="text"
                        name="name"
                        id="name"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                        placeholder="e.g. Manager Approval"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="actorType" className="block text-sm font-medium text-gray-700">Actor Type</label>
                            <select
                                id="actorType"
                                name="actorType"
                                value={formData.actorType}
                                onChange={(e) => setFormData({ ...formData, actorType: e.target.value as ActorType, actorValue: '' })}
                                className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                            >
                                <option value="Role">Specific Role</option>
                                <option value="Dynamic">Dynamic (Relational)</option>
                                <option value="User">Specific User</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="actorValue" className="block text-sm font-medium text-gray-700">Assigned To</label>
                            {formData.actorType === 'Role' ? (
                                <select
                                    id="actorValue"
                                    value={formData.actorValue}
                                    onChange={(e) => setFormData({ ...formData, actorValue: e.target.value })}
                                    className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                >
                                    <option value="Manager">Manager</option>
                                    <option value="ProcessOwner">Process Owner</option>
                                    <option value="Admin">Admin</option>
                                    <option value="Employee">Employee</option>
                                </select>
                            ) : formData.actorType === 'Dynamic' ? (
                                <select
                                    id="actorValue"
                                    value={formData.actorValue}
                                    onChange={(e) => setFormData({ ...formData, actorValue: e.target.value })}
                                    className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                >
                                    <option value="requester_manager">Requester's Manager</option>
                                    <option value="dept_head">Department Head</option>
                                </select>
                            ) : (
                                <input
                                    type="text"
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                    placeholder="Enter User Email"
                                    value={formData.actorValue}
                                    onChange={(e) => setFormData({ ...formData, actorValue: e.target.value })}
                                />
                            )}
                        </div>
                      </div>

                      <div>
                        <span className="block text-sm font-medium text-gray-700 mb-2">Allowed Actions</span>
                        <div className="flex gap-4">
                            <label className="inline-flex items-center">
                                <input 
                                    type="checkbox" 
                                    className="form-checkbox h-4 w-4 text-brand-red border-gray-300 rounded focus:ring-brand-red"
                                    checked={formData.actions?.includes('Approve')}
                                    onChange={() => handleActionChange('Approve')}
                                />
                                <span className="ml-2 text-sm text-gray-700">Approve</span>
                            </label>
                            <label className="inline-flex items-center">
                                <input 
                                    type="checkbox" 
                                    className="form-checkbox h-4 w-4 text-brand-red border-gray-300 rounded focus:ring-brand-red"
                                    checked={formData.actions?.includes('Reject')}
                                    onChange={() => handleActionChange('Reject')}
                                />
                                <span className="ml-2 text-sm text-gray-700">Reject</span>
                            </label>
                            <label className="inline-flex items-center">
                                <input 
                                    type="checkbox" 
                                    className="form-checkbox h-4 w-4 text-brand-red border-gray-300 rounded focus:ring-brand-red"
                                    checked={formData.actions?.includes('Clarify')}
                                    onChange={() => handleActionChange('Clarify')}
                                />
                                <span className="ml-2 text-sm text-gray-700">Clarify</span>
                            </label>
                        </div>
                      </div>
                  </div>
                  
                  {/* Reminders Section */}
                  <div className="space-y-4 bg-gray-50 p-4 rounded-md border border-gray-200">
                      <div className="flex items-center justify-between">
                          <h4 className="text-sm font-medium text-gray-900 flex items-center">
                              <Clock className="w-4 h-4 mr-1 text-gray-500" />
                              Reminders & Escalation
                          </h4>
                          <div className="flex items-center">
                                <input
                                    id="enable_reminders"
                                    type="checkbox"
                                    className="h-4 w-4 text-brand-red border-gray-300 rounded focus:ring-brand-red"
                                    checked={formData.reminderConfig?.enabled}
                                    onChange={(e) => handleReminderChange('enabled', e.target.checked)}
                                />
                                <label htmlFor="enable_reminders" className="ml-2 text-sm text-gray-700">Enable</label>
                          </div>
                      </div>

                      {formData.reminderConfig?.enabled && (
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div>
                                  <label htmlFor="interval" className="block text-xs font-medium text-gray-700">Interval (Hours)</label>
                                  <input
                                    type="number"
                                    id="interval"
                                    min="1"
                                    value={formData.reminderConfig.intervalHours}
                                    onChange={(e) => handleReminderChange('intervalHours', parseInt(e.target.value))}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                  />
                              </div>
                              <div>
                                  <label htmlFor="max_reminders" className="block text-xs font-medium text-gray-700">Max Reminders</label>
                                  <input
                                    type="number"
                                    id="max_reminders"
                                    min="1"
                                    value={formData.reminderConfig.maxReminders}
                                    onChange={(e) => handleReminderChange('maxReminders', parseInt(e.target.value))}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                  />
                              </div>
                              <div className="sm:col-span-2">
                                  <label htmlFor="escalate_to" className="block text-xs font-medium text-gray-700">Escalate To (Role/Email)</label>
                                  <input
                                    type="text"
                                    id="escalate_to"
                                    placeholder="e.g. ProcessOwner or admin@demo.com"
                                    value={formData.reminderConfig.escalateTo || ''}
                                    onChange={(e) => handleReminderChange('escalateTo', e.target.value)}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                  />
                                  <p className="text-xs text-gray-400 mt-1">Leave empty to disable escalation.</p>
                              </div>
                          </div>
                      )}
                  </div>

                  <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                    <button
                      type="submit"
                      className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-brand-red text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red sm:ml-3 sm:w-auto sm:text-sm"
                    >
                      {initialData ? 'Update Step' : 'Add Step'}
                    </button>
                    <button
                      type="button"
                      className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red sm:mt-0 sm:w-auto sm:text-sm"
                      onClick={onClose}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StepModal;