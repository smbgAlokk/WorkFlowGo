
import React, { useEffect, useState } from 'react';
import { UserService, WorkflowTypeData } from '../../services/mockDatabase';
import { useAuth } from '../../context/AuthContext';
import WorkflowTypeModal from '../../components/WorkflowTypeModal';
import { Plus, Edit2, Layout, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const WorkflowTypes: React.FC = () => {
  const { user } = useAuth();
  const [types, setTypes] = useState<WorkflowTypeData[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentType, setCurrentType] = useState<WorkflowTypeData | null>(null);

  const fetchTypes = async () => {
    if(!user) return;
    const data = await UserService.getWorkflowTypes(user.companyId);
    setTypes(data);
  };

  useEffect(() => { fetchTypes(); }, [user]);

  const handleSave = async (data: any) => {
      if(!user) return;
      const payload = { ...data, companyId: user.companyId };
      if(currentType) await UserService.updateWorkflowType(currentType.id, payload);
      else await UserService.createWorkflowType(payload);
      fetchTypes();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
            <Link to="/admin" className="p-2 rounded-full hover:bg-gray-100 text-gray-500">
                <ArrowLeft className="w-5 h-5" />
            </Link>
            <h2 className="text-2xl font-bold text-brand-black">Workflow Types</h2>
        </div>
        <button onClick={() => { setCurrentType(null); setIsModalOpen(true); }} className="bg-brand-red text-white px-4 py-2 rounded flex items-center">
            <Plus className="w-4 h-4 mr-2" /> Create Type
        </button>
      </div>
      <div className="bg-white shadow rounded overflow-hidden">
          <ul className="divide-y divide-gray-200">
              {types.map(t => (
                  <li key={t.id} className="p-4 flex justify-between items-center">
                      <div><h3 className="font-bold">{t.name}</h3><p className="text-sm text-gray-500">{t.description}</p></div>
                      <div className="flex gap-2">
                          <Link to={`/admin/workflows/${t.id}/builder`} className="text-gray-600 hover:text-brand-red p-1"><Layout className="w-5 h-5" /></Link>
                          <button onClick={() => { setCurrentType(t); setIsModalOpen(true); }} className="text-indigo-600 hover:text-indigo-800 p-1"><Edit2 className="w-5 h-5"/></button>
                      </div>
                  </li>
              ))}
          </ul>
      </div>
      <WorkflowTypeModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSave} initialData={currentType} />
    </div>
  );
};
export default WorkflowTypes;
