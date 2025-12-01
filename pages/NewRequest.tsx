
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { UserService, WorkflowTypeData } from '../services/mockDatabase';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import DynamicForm from '../components/DynamicForm';

const NewRequest: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [workflow, setWorkflow] = useState<WorkflowTypeData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchWorkflow = async () => {
      if (!id) return;
      setIsLoading(true);
      try {
        const data = await UserService.getWorkflowTypeById(id);
        if (data) {
          setWorkflow(data);
        } else {
            setError('Workflow not found');
        }
      } catch (err) {
        console.error('Error fetching workflow:', err);
        setError('Failed to load workflow definition');
      } finally {
        setIsLoading(false);
      }
    };

    fetchWorkflow();
  }, [id]);

  const handleSubmit = async (formData: Record<string, any>) => {
    if (!workflow || !user) return;

    setIsSubmitting(true);
    try {
        const userData = await UserService.getUserByEmail(user.email);
        if (!userData) throw new Error("User profile not found");

        await UserService.createRequest(workflow.id, userData, formData);
        
        navigate('/requests');
    } catch (err) {
        console.error('Submission failed:', err);
        alert('Failed to submit request. Please try again.');
    } finally {
        setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
        <div className="flex justify-center items-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-red"></div>
        </div>
    );
  }

  if (error || !workflow) {
    return (
        <div className="text-center py-12">
            <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
            <h2 className="text-xl font-bold text-gray-900">{error || 'Workflow not found'}</h2>
            <Link to="/workflows" className="text-brand-red hover:underline mt-4 inline-block">Back to Workflows</Link>
        </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center gap-4 border-b border-gray-200 pb-6">
            <Link to="/workflows" className="p-2 rounded-full hover:bg-gray-100 text-gray-500">
                <ArrowLeft className="w-6 h-6" />
            </Link>
            <div>
                <h1 className="text-3xl font-bold text-brand-black">{workflow.name}</h1>
                <p className="text-gray-500 mt-1">{workflow.description}</p>
            </div>
        </div>

        {/* Dynamic Form */}
        <div className="bg-white shadow rounded-lg p-8 relative">
             {isSubmitting && (
                <div className="absolute inset-0 bg-white/50 z-10 flex items-center justify-center rounded-lg">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-red"></div>
                </div>
             )}
            <DynamicForm 
                fields={workflow.fields} 
                onSubmit={handleSubmit}
            />
        </div>
    </div>
  );
};

export default NewRequest;
