

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { WorkflowRule, FormField, WorkflowStep, RuleOperator, RuleActionType } from '../services/mockDatabase';

interface RuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (rule: WorkflowRule) => void;
  initialData?: WorkflowRule | null;
  fields: FormField[];
  steps: WorkflowStep[];
  workflowTypeId: string;
}

const RuleModal: React.FC<RuleModalProps> = ({ isOpen, onClose, onSave, initialData, fields, steps, workflowTypeId }) => {
  const [formData, setFormData] = useState<Partial<WorkflowRule>>({
    name: '',
    fieldId: '',
    operator: '=',
    value: '',
    actionType: 'GoToStep',
    actionTarget: ''
  });

  useEffect(() => {
    if (isOpen) {
        if (initialData) {
            setFormData({ ...initialData });
        } else {
            setFormData({
                name: '',
                fieldId: fields.length > 0 ? fields[0].id : '',
                operator: '=',
                value: '',
                actionType: 'GoToStep',
                actionTarget: steps.length > 0 ? steps[0].id : ''
            });
        }
    }
  }, [initialData, isOpen, fields, steps]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.fieldId || !formData.actionTarget) {
        alert("Please complete all required fields.");
        return;
    }

    const newRule: WorkflowRule = {
        id: initialData?.id || Math.random().toString(36).substr(2, 9),
        workflowTypeId: workflowTypeId,
        name: formData.name || 'New Rule',
        fieldId: formData.fieldId!,
        operator: formData.operator as RuleOperator,
        value: formData.value || '',
        actionType: formData.actionType as RuleActionType,
        actionTarget: formData.actionTarget!,
        priority: initialData?.priority || 0 // Default, will be recalculated by list order
    };

    onSave(newRule);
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
                {initialData ? 'Edit Rule' : 'Create Condition Rule'}
              </h3>
              <div className="mt-4">
                <form onSubmit={handleSubmit} className="space-y-4">
                  
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">Rule Name</label>
                    <input
                      type="text"
                      name="name"
                      id="name"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                      placeholder="e.g. High Value Approval"
                    />
                  </div>

                  <div className="bg-gray-50 p-3 rounded-md border border-gray-200 space-y-3">
                      <h4 className="text-xs font-bold text-gray-500 uppercase">If Condition</h4>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-gray-700">Form Field</label>
                            <select
                                value={formData.fieldId}
                                onChange={(e) => setFormData({ ...formData, fieldId: e.target.value })}
                                className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-1.5 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                            >
                                {fields.map(f => (
                                    <option key={f.id} value={f.id}>{f.label}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-700">Operator</label>
                            <select
                                value={formData.operator}
                                onChange={(e) => setFormData({ ...formData, operator: e.target.value as RuleOperator })}
                                className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-1.5 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                            >
                                <option value="=">Equals (=)</option>
                                <option value="!=">Not Equals (!=)</option>
                                <option value=">">Greater Than (&gt;)</option>
                                <option value="<">Less Than (&lt;)</option>
                                <option value=">=">Greater or Equal (&gt;=)</option>
                                <option value="<=">Less or Equal (&lt;=)</option>
                                <option value="contains">Contains</option>
                            </select>
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700">Value</label>
                        <input
                            type="text"
                            value={formData.value}
                            onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                            placeholder="Value to check"
                        />
                      </div>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-md border border-gray-200 space-y-3">
                      <h4 className="text-xs font-bold text-gray-500 uppercase">Then Action</h4>
                      <div className="grid grid-cols-1 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-gray-700">Action Type</label>
                            <select
                                value={formData.actionType}
                                onChange={(e) => setFormData({ ...formData, actionType: e.target.value as RuleActionType, actionTarget: '' })}
                                className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-1.5 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                            >
                                <option value="GoToStep">Go To Step (Branching)</option>
                                <option value="SkipStep">Skip Step</option>
                                <option value="AddStep">Insert Step</option>
                                <option value="ChangeApprover">Change Approver</option>
                                <option value="NotifyUser">Send Notification (To User)</option>
                                <option value="NotifyRole">Send Notification (To Role)</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-700">
                                {formData.actionType === 'ChangeApprover' ? 'New Approver (User or Role)' : 
                                 formData.actionType === 'NotifyUser' ? 'Recipient Email' :
                                 formData.actionType === 'NotifyRole' ? 'Recipient Role' :
                                 formData.actionType === 'AddStep' ? 'Step to Insert' :
                                 'Target Step'}
                            </label>
                            
                            {formData.actionType === 'GoToStep' || formData.actionType === 'SkipStep' || formData.actionType === 'AddStep' ? (
                                <select
                                    value={formData.actionTarget}
                                    onChange={(e) => setFormData({ ...formData, actionTarget: e.target.value })}
                                    className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-1.5 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                >
                                    <option value="">Select a Step</option>
                                    {steps.map(s => (
                                        <option key={s.id} value={s.id}>{s.name} (Step {s.order})</option>
                                    ))}
                                </select>
                            ) : formData.actionType === 'NotifyRole' ? (
                                <select
                                    value={formData.actionTarget}
                                    onChange={(e) => setFormData({ ...formData, actionTarget: e.target.value })}
                                    className="mt-1 block w-full bg-white border border-gray-300 rounded-md shadow-sm py-1.5 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                >
                                    <option value="">Select a Role</option>
                                    <option value="Manager">Manager</option>
                                    <option value="ProcessOwner">Process Owner</option>
                                    <option value="Admin">Admin</option>
                                </select>
                            ) : (
                                <input
                                    type="text"
                                    value={formData.actionTarget}
                                    onChange={(e) => setFormData({ ...formData, actionTarget: e.target.value })}
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 px-3 focus:outline-none focus:ring-brand-red focus:border-brand-red sm:text-sm"
                                    placeholder={formData.actionType === 'ChangeApprover' ? "Enter email or select Role" : "Enter email address"}
                                />
                            )}
                          </div>
                      </div>
                  </div>

                  <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                    <button
                      type="submit"
                      className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-brand-red text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red sm:ml-3 sm:w-auto sm:text-sm"
                    >
                      {initialData ? 'Update Rule' : 'Save Rule'}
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

export default RuleModal;
