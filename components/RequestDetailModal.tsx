
import React, { useState, useEffect } from 'react';
import { 
  X, CheckCircle, XCircle, HelpCircle, FileText, User, Clock, 
  MessageSquare, Mail, MessageCircle, AlertTriangle, GitCommit,
  FastForward, GitBranch, UserPlus, Settings, Activity, Zap, ShieldAlert,
  Play
} from 'lucide-react';
import { Request, ActionType, WorkflowTypeData, RequestLog, UserService } from '../services/mockDatabase';
import { useAuth } from '../context/AuthContext';
import DynamicForm from './DynamicForm';
import AISummaryCard from './AISummaryCard';

interface RequestDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: Request | null;
  workflowType: WorkflowTypeData | null;
  onAction: (action: ActionType, comment: string) => Promise<void>;
}

const RequestDetailModal: React.FC<RequestDetailModalProps> = ({ isOpen, onClose, request: initialRequest, workflowType, onAction }) => {
  const [request, setRequest] = useState<Request | null>(initialRequest);
  const [comment, setComment] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'timeline'>('details');
  const { user } = useAuth();

  useEffect(() => {
      setRequest(initialRequest);
  }, [initialRequest]);

  // Auto-generate summary on load if missing
  useEffect(() => {
      if (isOpen && request && !request.aiSummary) {
          // Trigger generation in background
          UserService.generateRequestSummary(request.id).then(({summary, highlights}) => {
              setRequest(prev => prev ? ({ ...prev, aiSummary: summary, aiHighlights: highlights }) : null);
          }).catch(e => console.error(e));
      }
  }, [isOpen, request?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleRefreshSummary = async () => {
      if (!request) return;
      const requests = await UserService.getRequests();
      const updated = requests.find(r => r.id === request.id);
      if (updated) setRequest(updated);
  };

  if (!isOpen || !request || !workflowType) return null;

  const currentStep = workflowType.steps.find(s => s.id === request.currentStepId);
  const allowedActions = currentStep?.actions || [];
  
  const isAssignedToUser = request.assignedTo === user?.email || request.assignedTo === user?.role || request.assignedTo === 'Admin User'; 
  const canAct = (request.status === 'Pending' || request.status === 'Clarification') && isAssignedToUser;

  const handleActionClick = async (action: ActionType) => {
    if ((action === 'Reject' || action === 'Clarify') && !comment.trim()) {
      alert('Please provide a comment when rejecting or asking for clarification.');
      return;
    }
    
    if (confirm(`Are you sure you want to ${action} this request?`)) {
        setIsProcessing(true);
        try {
            await onAction(action, comment);
            setComment('');
            onClose();
        } catch (error) {
            console.error(error);
            alert("Action failed");
        } finally {
            setIsProcessing(false);
        }
    }
  };

  const getLogStyle = (log: RequestLog) => {
    if (log.type === 'notification') {
        const isWhatsApp = log.metadata?.channel === 'WhatsApp';
        return { 
            icon: isWhatsApp ? MessageCircle : Mail, 
            bgColor: isWhatsApp ? 'bg-green-100' : 'bg-blue-100', 
            iconColor: isWhatsApp ? 'text-green-600' : 'text-blue-600',
            label: 'Notification Sent'
        };
    }

    if (log.type === 'system') {
        if (log.metadata?.ruleId) {
             if (log.action.includes('Skipped') || log.action.includes('Jumped')) {
                 return { icon: FastForward, bgColor: 'bg-orange-100', iconColor: 'text-orange-600', label: 'Rule: Skip Step' };
             }
             if (log.action.includes('Added') || log.action.includes('Step')) {
                 return { icon: GitBranch, bgColor: 'bg-purple-100', iconColor: 'text-purple-600', label: 'Rule: Insert Step' };
             }
             if (log.action.includes('Approver')) {
                 return { icon: UserPlus, bgColor: 'bg-indigo-100', iconColor: 'text-indigo-600', label: 'Rule: Re-assign' };
             }
             return { icon: Zap, bgColor: 'bg-yellow-100', iconColor: 'text-yellow-600', label: 'Rule Matched' };
        }

        if (log.action.includes('SLA')) {
             return { icon: ShieldAlert, bgColor: 'bg-red-100', iconColor: 'text-red-600', label: 'SLA Breach' };
        }
        if (log.action.includes('Escalated')) {
             return { icon: AlertTriangle, bgColor: 'bg-red-100', iconColor: 'text-red-600', label: 'Escalation' };
        }
        if (log.action === 'Auto-Approved') {
            return { icon: CheckCircle, bgColor: 'bg-green-100', iconColor: 'text-green-600', label: 'System Auto-Approve' };
        }

        return { icon: Settings, bgColor: 'bg-gray-100', iconColor: 'text-gray-600', label: 'System Event' };
    }
    
    if (log.action === 'Submitted') return { icon: Play, bgColor: 'bg-blue-500', iconColor: 'text-white', label: 'Request Submitted' };
    if (log.action === 'Approve') return { icon: CheckCircle, bgColor: 'bg-green-500', iconColor: 'text-white', label: 'Approved' };
    if (log.action === 'Reject') return { icon: XCircle, bgColor: 'bg-red-500', iconColor: 'text-white', label: 'Rejected' };
    if (log.action === 'Clarify') return { icon: HelpCircle, bgColor: 'bg-yellow-500', iconColor: 'text-white', label: 'Clarification Requested' };
    
    return { icon: Activity, bgColor: 'bg-gray-200', iconColor: 'text-gray-500', label: log.action };
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={onClose}></div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-lg pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all my-4 sm:my-8 sm:align-middle sm:max-w-2xl w-full p-0">
          
          {/* Header */}
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200 flex justify-between items-start bg-gray-50">
              <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-gray-200 text-gray-700 uppercase tracking-wide">
                        {workflowType.name}
                    </span>
                    <span className="text-xs text-gray-400 font-mono">{request.id}</span>
                  </div>
                  <h3 className="text-xl leading-6 font-bold text-brand-black" id="modal-title">
                    {request.workflowName}
                  </h3>
                  <div className="flex items-center text-sm text-gray-500 mt-2 gap-4">
                      <span className="flex items-center"><User className="w-4 h-4 mr-1.5 text-gray-400" /> {request.requesterName}</span>
                      <span className="flex items-center"><Clock className="w-4 h-4 mr-1.5 text-gray-400" /> {new Date(request.createdAt).toLocaleString()}</span>
                  </div>
              </div>
              <button
                type="button"
                className="bg-white rounded-full p-1 text-gray-400 hover:text-gray-500 focus:outline-none hover:bg-gray-100 transition-colors"
                onClick={onClose}
              >
                <X className="h-6 w-6" />
              </button>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200 bg-white sticky top-0 z-10">
            <nav className="-mb-px flex px-6" aria-label="Tabs">
                <button
                    onClick={() => setActiveTab('details')}
                    className={`${activeTab === 'details' ? 'border-brand-red text-brand-red' : 'border-transparent text-gray-500 hover:text-gray-700'} flex-1 py-4 px-1 text-center border-b-2 font-medium text-sm flex items-center justify-center transition-colors`}
                >
                    <FileText className="w-4 h-4 mr-2" />
                    Request Details
                </button>
                <button
                    onClick={() => setActiveTab('timeline')}
                    className={`${activeTab === 'timeline' ? 'border-brand-red text-brand-red' : 'border-transparent text-gray-500 hover:text-gray-700'} flex-1 py-4 px-1 text-center border-b-2 font-medium text-sm flex items-center justify-center transition-colors`}
                >
                    <Activity className="w-4 h-4 mr-2" />
                    Timeline & Process
                </button>
            </nav>
          </div>

          <div className="px-4 sm:px-6 py-6 h-[60vh] overflow-y-auto bg-gray-50 scrollbar-thin scrollbar-thumb-gray-300">
              
              {/* --- DETAILS TAB --- */}
              {activeTab === 'details' && (
                  <div className="space-y-6">
                      
                      {/* AI Summary Section */}
                      <AISummaryCard request={request} onRefresh={handleRefreshSummary} />

                      <div className="bg-white rounded-lg p-5 border border-gray-200 shadow-sm">
                          <h4 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-3 mb-4 flex items-center">
                              <FileText className="w-4 h-4 mr-2 text-gray-400" />
                              Submission Data
                          </h4>
                          <DynamicForm 
                              fields={workflowType.fields} 
                              initialData={request.data}
                              readOnly={true}
                          />
                      </div>
                  </div>
              )}

              {/* --- TIMELINE TAB --- */}
              {activeTab === 'timeline' && (
                  <div className="space-y-8">
                      {/* 1. Dynamic Step Sequence */}
                      <div>
                          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center">
                              <GitCommit className="w-4 h-4 mr-2" /> Current Progress
                          </h4>
                          <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                             <div className="relative">
                                 {/* Vertical Line */}
                                 <div className="absolute top-4 bottom-4 left-4 w-0.5 bg-gray-100 -z-10"></div>
                                 
                                 {request.stepInstances.map((step, idx) => (
                                     <div key={idx} className="flex items-start mb-8 last:mb-0 relative group">
                                         <div className={`
                                             flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center border-2 mr-4 bg-white z-10 transition-colors
                                             ${step.status === 'Completed' ? 'border-green-500 text-green-500 shadow-sm' :
                                               step.status === 'Active' ? 'border-brand-red text-brand-red ring-4 ring-red-50 shadow-md' :
                                               step.status === 'Skipped' ? 'border-gray-200 text-gray-300' :
                                               'border-gray-300 text-gray-400'}
                                         `}>
                                             {step.status === 'Completed' ? <CheckCircle className="w-5 h-5" /> :
                                              step.status === 'Skipped' ? <FastForward className="w-4 h-4" /> :
                                              step.status === 'Active' ? <div className="w-2.5 h-2.5 bg-brand-red rounded-full animate-pulse" /> :
                                              <span className="text-xs font-bold">{idx + 1}</span>}
                                         </div>
                                         <div className="flex-1 min-w-0 pt-1">
                                             <div className="flex justify-between items-start">
                                                <div>
                                                    <p className={`text-sm font-bold ${step.status === 'Skipped' ? 'text-gray-400 line-through decoration-gray-300' : 'text-gray-900'}`}>
                                                        {step.name}
                                                    </p>
                                                    <p className="text-xs text-gray-500 mt-0.5">
                                                        {step.status === 'Skipped' ? 'Skipped by rule' : 
                                                         step.status === 'Completed' ? 'Completed' :
                                                         step.assignedTo ? `Assigned: ${step.assignedTo}` : 'Pending Assignment'}
                                                    </p>
                                                </div>
                                                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                                                    step.status === 'Completed' ? 'bg-green-50 text-green-700 border-green-100' :
                                                    step.status === 'Active' ? 'bg-red-50 text-brand-red border-red-100' :
                                                    step.status === 'Skipped' ? 'bg-gray-50 text-gray-400 border-gray-100' :
                                                    'bg-gray-50 text-gray-400 border-gray-100'
                                                }`}>
                                                    {step.status}
                                                </span>
                                             </div>
                                         </div>
                                     </div>
                                 ))}
                             </div>
                          </div>
                      </div>

                      {/* 2. Enhanced Activity Log */}
                      <div>
                          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 flex items-center">
                              <Activity className="w-4 h-4 mr-2" /> Activity Log
                          </h4>
                          <div className="flow-root">
                              <ul className="-mb-8">
                                  {request.logs.map((log, logIdx) => {
                                      const style = getLogStyle(log);
                                      const Icon = style.icon;
                                      return (
                                          <li key={logIdx}>
                                              <div className="relative pb-8">
                                                  {logIdx !== request.logs.length - 1 ? (
                                                      <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true"></span>
                                                  ) : null}
                                                  <div className="relative flex space-x-3">
                                                      <div>
                                                          <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-4 ring-white shadow-sm ${style.bgColor} ${style.iconColor}`}>
                                                              <Icon className="h-4 w-4" />
                                                          </span>
                                                      </div>
                                                      <div className="min-w-0 flex-1 pt-1.5">
                                                          <div className="flex justify-between items-start">
                                                              <div>
                                                                <div className="text-sm font-bold text-gray-900">
                                                                    {style.label}
                                                                </div>
                                                                {log.type !== 'system' && log.type !== 'notification' && (
                                                                     <p className="text-xs text-gray-500">by {log.actorName}</p>
                                                                )}
                                                              </div>
                                                              <p className="text-[10px] text-gray-400 whitespace-nowrap">
                                                                  {new Date(log.date).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                              </p>
                                                          </div>
                                                          
                                                          {/* Comment / Details Box */}
                                                          <div className={`mt-2 text-sm rounded-md p-3 border ${
                                                              log.type === 'notification' ? 'bg-blue-50 text-blue-900 border-blue-100' :
                                                              log.type === 'system' ? 'bg-gray-50 text-gray-700 border-gray-200 font-mono text-xs' :
                                                              'bg-white text-gray-700 border-gray-200'
                                                          }`}>
                                                              {log.comment || 'No details provided.'}
                                                          </div>
                                                      </div>
                                                  </div>
                                              </div>
                                          </li>
                                      );
                                  })}
                              </ul>
                          </div>
                      </div>
                  </div>
              )}
          </div>

          {/* Footer Actions */}
          <div className="border-t border-gray-200 p-4 sm:px-6 bg-white sticky bottom-0 z-10">
            {canAct && allowedActions.length > 0 ? (
              <div className="space-y-4">
                <div>
                    <label htmlFor="comment" className="sr-only">Comment</label>
                    <div className="relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <MessageSquare className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            name="comment"
                            id="comment"
                            className="focus:ring-brand-red focus:border-brand-red block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-3 border"
                            placeholder="Add a comment (required for Reject/Clarify)..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                        />
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-end w-full">
                    {allowedActions.includes('Clarify') && (
                        <button
                            type="button"
                            onClick={() => handleActionClick('Clarify')}
                            disabled={isProcessing}
                            className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red disabled:opacity-50"
                        >
                            <HelpCircle className="-ml-1 mr-2 h-4 w-4 text-gray-500" />
                            Clarify
                        </button>
                    )}
                    {allowedActions.includes('Reject') && (
                        <button
                            type="button"
                            onClick={() => handleActionClick('Reject')}
                            disabled={isProcessing}
                            className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                        >
                            <XCircle className="-ml-1 mr-2 h-4 w-4" />
                            Reject
                        </button>
                    )}
                    {allowedActions.includes('Approve') && (
                        <button
                            type="button"
                            onClick={() => handleActionClick('Approve')}
                            disabled={isProcessing}
                            className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                        >
                            <CheckCircle className="-ml-1 mr-2 h-4 w-4" />
                            Approve
                        </button>
                    )}
                </div>
              </div>
            ) : (
                <div className="text-center">
                     <p className="text-sm text-gray-500 italic flex items-center justify-center">
                         {request.status === 'Approved' ? <CheckCircle className="w-4 h-4 mr-1 text-green-500" /> : 
                          request.status === 'Rejected' ? <XCircle className="w-4 h-4 mr-1 text-red-500" /> : 
                          <Clock className="w-4 h-4 mr-1 text-gray-400" />}
                         
                         {request.status === 'Pending' 
                            ? (isAssignedToUser ? 'Waiting for your action.' : `Waiting for ${request.assignedTo || 'approver'}.`) 
                            : `Request is ${request.status}.`
                         }
                     </p>
                 </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default RequestDetailModal;
