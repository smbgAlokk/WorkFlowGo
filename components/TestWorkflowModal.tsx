
import React, { useState } from 'react';
import { X, Play, RefreshCcw, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { WorkflowTypeData, RequestStepInstance, RequestLog, UserService } from '../services/mockDatabase';

interface TestWorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
  workflowType: WorkflowTypeData;
}

const TestWorkflowModal: React.FC<TestWorkflowModalProps> = ({ isOpen, onClose, workflowType }) => {
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [result, setResult] = useState<{ steps: RequestStepInstance[], logs: RequestLog[] } | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleInputChange = (fieldId: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [fieldId]: value
    }));
  };

  const handleRunTest = async () => {
    setIsLoading(true);
    setResult(null);
    try {
        // Pass the full workflow definition object (which might contain unsaved/reordered rules)
        // instead of just the ID, to ensure we test the current state of the builder.
        const simulation = await UserService.simulateWorkflowExecution(workflowType, formData);
        setResult(simulation);
    } catch (error) {
        console.error("Simulation failed", error);
        alert("Failed to run simulation");
    } finally {
        setIsLoading(false);
    }
  };

  const resetForm = () => {
      setFormData({});
      setResult(null);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose}></div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full sm:p-6">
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
          
          <div className="sm:flex sm:items-start w-full">
            <div className="w-full">
                <h3 className="text-lg leading-6 font-bold text-gray-900 border-b border-gray-200 pb-2 mb-4">
                    Test Workflow Logic: {workflowType.name}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left Column: Input Data */}
                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="text-sm font-bold text-gray-700 uppercase">Input Test Data</h4>
                            <button onClick={resetForm} className="text-xs text-brand-red hover:underline flex items-center">
                                <RefreshCcw className="w-3 h-3 mr-1" /> Reset
                            </button>
                        </div>
                        
                        <div className="space-y-3">
                            {workflowType.fields.length === 0 ? (
                                <p className="text-sm text-gray-500 italic">No fields to test.</p>
                            ) : (
                                workflowType.fields.map(field => (
                                    <div key={field.id}>
                                        <label className="block text-xs font-medium text-gray-500 mb-1">{field.label}</label>
                                        {field.type === 'dropdown' ? (
                                            <select
                                                className="block w-full border border-gray-300 rounded-md shadow-sm py-1.5 px-3 text-sm focus:ring-brand-red focus:border-brand-red"
                                                value={formData[field.id] || ''}
                                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                            >
                                                <option value="">Select option</option>
                                                {field.options?.map(opt => (
                                                    <option key={opt} value={opt}>{opt}</option>
                                                ))}
                                            </select>
                                        ) : field.type === 'number' ? (
                                            <input
                                                type="number"
                                                className="block w-full border border-gray-300 rounded-md shadow-sm py-1.5 px-3 text-sm focus:ring-brand-red focus:border-brand-red"
                                                value={formData[field.id] || ''}
                                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                            />
                                        ) : (
                                            <input
                                                type="text"
                                                className="block w-full border border-gray-300 rounded-md shadow-sm py-1.5 px-3 text-sm focus:ring-brand-red focus:border-brand-red"
                                                value={formData[field.id] || ''}
                                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                                placeholder={field.type === 'date' ? 'YYYY-MM-DD' : ''}
                                            />
                                        )}
                                    </div>
                                ))
                            )}
                        </div>
                        
                        <div className="mt-6">
                            <button
                                onClick={handleRunTest}
                                disabled={isLoading}
                                className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-brand-black hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 disabled:opacity-50"
                            >
                                {isLoading ? 'Running...' : (
                                    <>
                                        <Play className="w-4 h-4 mr-2" /> Run Simulation
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Right Column: Results */}
                    <div className="bg-white p-4 rounded-lg border border-gray-200 flex flex-col h-full">
                        <h4 className="text-sm font-bold text-gray-700 uppercase mb-4">Simulation Results</h4>
                        
                        {!result ? (
                            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 text-sm italic min-h-[200px]">
                                <Play className="w-8 h-8 mb-2 opacity-20" />
                                <p>Enter data and click Run to see the workflow path.</p>
                            </div>
                        ) : (
                            <div className="flex-1 flex flex-col space-y-6 overflow-y-auto max-h-[400px] pr-2">
                                {/* Logs Section */}
                                {result.logs.length > 0 && (
                                    <div>
                                        <h5 className="text-xs font-bold text-gray-500 mb-2">Rule Execution Log</h5>
                                        <div className="bg-gray-900 rounded p-3 text-xs font-mono space-y-1">
                                            {result.logs.filter(l => l.type === 'system' || l.type === 'notification').map((log, i) => (
                                                <div key={i} className="flex gap-2">
                                                    <span className="text-gray-500">[{new Date(log.date).toLocaleTimeString()}]</span>
                                                    <span className={log.action === 'Rule Match' ? 'text-green-400' : 'text-blue-300'}>
                                                        {log.action}:
                                                    </span>
                                                    <span className="text-gray-300">{log.comment}</span>
                                                </div>
                                            ))}
                                            {result.logs.filter(l => l.type === 'system').length === 0 && (
                                                <span className="text-gray-500">No rules matched.</span>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Steps Sequence */}
                                <div>
                                    <h5 className="text-xs font-bold text-gray-500 mb-2">Resulting Step Sequence</h5>
                                    <div className="space-y-2">
                                        {result.steps.map((step, idx) => (
                                            <div key={idx} className={`p-3 rounded-md border flex items-center justify-between ${
                                                step.status === 'Skipped' ? 'bg-gray-50 border-gray-200 opacity-60' :
                                                step.status === 'Active' ? 'bg-green-50 border-green-200' :
                                                'bg-white border-gray-200'
                                            }`}>
                                                <div className="flex items-center gap-3">
                                                    <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold ${
                                                        step.status === 'Skipped' ? 'bg-gray-200 text-gray-500' :
                                                        step.status === 'Active' ? 'bg-green-500 text-white' :
                                                        'bg-brand-black text-white'
                                                    }`}>
                                                        {idx + 1}
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">{step.name}</div>
                                                        <div className="text-xs text-gray-500">Assigned to: {step.assignedTo || 'Unassigned'}</div>
                                                    </div>
                                                </div>
                                                <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                                                     step.status === 'Skipped' ? 'bg-gray-200 text-gray-600' :
                                                     step.status === 'Active' ? 'bg-green-100 text-green-800' :
                                                     'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                    {step.status}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestWorkflowModal;
