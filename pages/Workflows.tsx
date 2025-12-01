
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ArrowRight, PlayCircle } from 'lucide-react';
import { UserService, WorkflowTypeData } from '../services/mockDatabase';
import { useAuth } from '../context/AuthContext';

const Workflows: React.FC = () => {
  const { user } = useAuth();
  const [workflows, setWorkflows] = useState<WorkflowTypeData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchWorkflows = async () => {
      if (!user) return;
      setIsLoading(true);
      try {
        const data = await UserService.getWorkflowTypes(user.companyId);
        // Only show active workflows to regular users
        setWorkflows(data.filter(w => w.active));
      } catch (error) {
        console.error('Error fetching workflows:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchWorkflows();
  }, [user]);

  return (
    <div className="space-y-6">
        <div className="flex justify-between items-center">
            <div>
                <h2 className="text-2xl font-bold text-brand-black">Available Workflows</h2>
                <p className="text-gray-500 mt-1">Select a workflow type to start a new request.</p>
            </div>
        </div>
        
        {isLoading ? (
             <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-white rounded-lg shadow-sm p-6 animate-pulse h-48"></div>
                ))}
             </div>
        ) : workflows.length === 0 ? (
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <div className="p-12 text-center text-gray-500">
                    <p>No active workflows found. Contact your administrator.</p>
                </div>
            </div>
        ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {workflows.map((workflow) => (
                    <div key={workflow.id} className="bg-white overflow-hidden shadow rounded-lg border border-gray-200 hover:shadow-md transition-shadow flex flex-col">
                        <div className="p-6 flex-1">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-3 bg-red-50 rounded-lg text-brand-red">
                                    <PlayCircle className="w-6 h-6" />
                                </div>
                                <h3 className="text-lg font-bold text-gray-900">{workflow.name}</h3>
                            </div>
                            <p className="text-sm text-gray-500 line-clamp-3">
                                {workflow.description}
                            </p>
                        </div>
                        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100">
                            <Link 
                                to={`/workflows/${workflow.id}/new`}
                                className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-brand-red hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-red group"
                            >
                                Start Request
                                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </div>
  );
};

export default Workflows;
