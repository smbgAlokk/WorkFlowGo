
import React, { useEffect, useState } from 'react';
import { UserService, Request, WorkflowTypeData, ActionType, UserData } from '../services/mockDatabase';
import { useAuth } from '../context/AuthContext';
import { Clock, CheckCircle, AlertCircle, Eye, ArrowRight, Filter } from 'lucide-react';
import RequestDetailModal from '../components/RequestDetailModal';

const Approvals: React.FC = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<Request[]>([]);
  const [workflowTypes, setWorkflowTypes] = useState<WorkflowTypeData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [selectedWorkflowType, setSelectedWorkflowType] = useState<WorkflowTypeData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchApprovals = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      // Fetch workflow types first for mapping
      const types = await UserService.getWorkflowTypes(user.companyId);
      setWorkflowTypes(types);

      // Fetch pending approvals assigned to the current user (directly or via role)
      const data = await UserService.getPendingApprovals(user.email, user.role, user.companyId);
      setRequests(data);
    } catch (error) {
      console.error('Error fetching approvals:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovals();
  }, [user]);

  const handleOpenRequest = async (request: Request) => {
      // Find the workflow type definition for this request
      const type = workflowTypes.find(t => t.id === request.workflowTypeId);
      if (type) {
          setSelectedWorkflowType(type);
          setSelectedRequest(request);
          setIsModalOpen(true);
      } else {
          console.error("Workflow Type definition not found");
          alert("Error: Workflow definition missing for this request.");
      }
  };

  const handleAction = async (action: ActionType, comment: string) => {
      if (!selectedRequest || !user) return;
      
      const actor: UserData = {
          id: user.id,
          companyId: user.companyId,
          name: user.name,
          email: user.email,
          role: user.role,
          mobile: '', 
          department: '',
          manager: '',
          active: true
      };

      await UserService.processRequestAction(selectedRequest.id, action, actor, comment);
      await fetchApprovals(); // Refresh list to remove processed item
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
            <h2 className="text-2xl font-bold text-brand-black">Pending Approvals</h2>
            <p className="text-gray-500 mt-1">Requests waiting for your action.</p>
        </div>
        <div className="hidden sm:block">
            <button className="flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                <Filter className="w-4 h-4 mr-2" /> Filter
            </button>
        </div>
      </div>

      {isLoading ? (
          <div className="flex justify-center p-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-red"></div>
          </div>
      ) : requests.length === 0 ? (
          <div className="bg-white shadow rounded-lg p-12 text-center border border-gray-200">
            <div className="mx-auto h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">All Caught Up!</h3>
            <p className="text-gray-500 mt-2 max-w-sm mx-auto">You have no pending approvals at this time. Great job keeping the queue clean.</p>
          </div>
      ) : (
          <div className="bg-white shadow rounded-lg overflow-hidden border border-gray-200">
             <ul className="divide-y divide-gray-200">
                {requests.map((request) => (
                    <li key={request.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => handleOpenRequest(request)}>
                        <div className="p-4 sm:px-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex items-start sm:items-center w-full overflow-hidden">
                                    <div className="flex-shrink-0 h-12 w-12 bg-red-50 rounded-lg flex items-center justify-center text-brand-red font-bold mr-4 border border-red-100">
                                        {request.workflowName.substring(0, 2).toUpperCase()}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2 mb-1">
                                            <p className="text-sm font-bold text-brand-black truncate">{request.workflowName}</p>
                                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800 border border-yellow-200">
                                                {request.currentStepName}
                                            </span>
                                            {request.status === 'Clarification' && (
                                                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-200">
                                                    Clarification
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex flex-col sm:flex-row text-sm text-gray-500 gap-1 sm:gap-4">
                                            <span className="font-medium text-gray-900">{request.requesterName}</span>
                                            <span className="hidden sm:inline text-gray-300">|</span>
                                            <span className="flex items-center"><Clock className="w-3.5 h-3.5 mr-1"/> {new Date(request.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex-shrink-0 w-full sm:w-auto mt-2 sm:mt-0">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleOpenRequest(request); }}
                                        className="w-full sm:w-auto inline-flex justify-center items-center px-4 py-2 border border-brand-red text-sm leading-4 font-medium rounded-md text-brand-red bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red shadow-sm"
                                    >
                                        Review
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </li>
                ))}
             </ul>
          </div>
      )}

      <RequestDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        request={selectedRequest}
        workflowType={selectedWorkflowType}
        onAction={handleAction}
      />
    </div>
  );
};

export default Approvals;
