
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { SuperAdminService, Company, CompanyUsage, CompanyBilling, Plan, UserService } from '../services/mockDatabase';
import { Shield, Building, Users, Activity, Zap, Trash2, StopCircle, PlayCircle, Search } from 'lucide-react';
import { Navigate } from 'react-router-dom';

const SuperAdmin: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'companies' | 'health' | 'logs'>('companies');
  const [companies, setCompanies] = useState<(Company & { usage: CompanyUsage, billing: CompanyBilling })[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
      setIsLoading(true);
      try {
          if (activeTab === 'companies') {
              const data = await SuperAdminService.getAllCompanies();
              setCompanies(data);
              const plansData = await UserService.getPlans();
              setPlans(plansData);
          }
      } catch (e) {
          console.error(e);
      } finally {
          setIsLoading(false);
      }
  };

  const handleStatusChange = async (id: string, status: 'Active' | 'Suspended') => {
      await SuperAdminService.updateCompanyStatus(id, status);
      loadData();
  };

  const handleDelete = async (id: string) => {
      if (confirm('Permanently delete this company?')) {
          await SuperAdminService.deleteCompany(id);
          loadData();
      }
  };

  const handlePlanChange = async (id: string, plan: string) => {
      await SuperAdminService.setCompanyPlan(id, plan);
      loadData();
  };

  if (!user || user.role !== 'SuperAdmin') return <Navigate to="/dashboard" />;

  const filteredCompanies = companies.filter(c => c.company_name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="min-h-screen bg-gray-50 -m-8 p-8">
        <div className="max-w-7xl mx-auto space-y-8">
            <div className="bg-gray-900 rounded-xl p-6 text-white shadow-xl flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-gray-800 rounded-lg border border-gray-700"><Shield className="w-8 h-8 text-red-500" /></div>
                    <div><h1 className="text-2xl font-bold">SuperAdmin Console</h1></div>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => setActiveTab('companies')} className={`px-4 py-2 rounded-md text-sm ${activeTab === 'companies' ? 'bg-red-600' : 'hover:bg-gray-800'}`}>Companies</button>
                    <button onClick={() => setActiveTab('health')} className={`px-4 py-2 rounded-md text-sm ${activeTab === 'health' ? 'bg-red-600' : 'hover:bg-gray-800'}`}>Health</button>
                </div>
            </div>

            {isLoading ? <div className="text-center py-20">Loading...</div> : (
                activeTab === 'companies' && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="p-4 border-b bg-gray-50 flex justify-between">
                            <h3 className="font-bold text-gray-700">Tenants</h3>
                            <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" /><input type="text" placeholder="Search..." className="pl-9 pr-4 py-2 border rounded-md text-sm" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div>
                        </div>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50"><tr><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Plan</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Usage</th><th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th><th className="px-6 py-3 text-right">Actions</th></tr></thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredCompanies.map(c => (
                                    <tr key={c.id}>
                                        <td className="px-6 py-4"><div>{c.company_name}</div><div className="text-xs text-gray-500">{c.subdomain}</div></td>
                                        <td className="px-6 py-4">
                                            <select className="text-sm border rounded p-1" value={c.plan_name} onChange={e => handlePlanChange(c.id, e.target.value)}>
                                                {plans.map(p => <option key={p.plan_name} value={p.plan_name}>{p.plan_name}</option>)}
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600 flex gap-2"><span title="Users"><Users className="w-3 h-3 inline"/>{c.usage.users_count}</span><span title="Workflows"><Activity className="w-3 h-3 inline"/>{c.usage.workflows_count}</span></td>
                                        <td className="px-6 py-4"><span className={`px-2 py-1 text-xs rounded-full ${c.status==='Active'?'bg-green-100 text-green-800':'bg-red-100'}`}>{c.status}</span></td>
                                        <td className="px-6 py-4 text-right flex justify-end gap-2">
                                            {c.status==='Active' ? <button onClick={()=>handleStatusChange(c.id, 'Suspended')}><StopCircle className="w-5 h-5 text-yellow-600"/></button> : <button onClick={()=>handleStatusChange(c.id, 'Active')}><PlayCircle className="w-5 h-5 text-green-600"/></button>}
                                            <button onClick={()=>handleDelete(c.id)}><Trash2 className="w-5 h-5 text-red-600"/></button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )
            )}
        </div>
    </div>
  );
};
export default SuperAdmin;
