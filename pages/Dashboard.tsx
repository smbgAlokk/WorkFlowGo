
import React, { useEffect, useState } from 'react';
import { Clock, CheckCircle, AlertTriangle, FileText, Users, BarChart2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserService, AnalyticsData, Request } from '../services/mockDatabase';
import { Link } from 'react-router-dom';
import AIInsightsPanel from '../components/AIInsightsPanel';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [pendingRequests, setPendingRequests] = useState<Request[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            // Fetch global analytics filtered by company
            const data = await UserService.getDashboardMetrics(user.companyId);
            setAnalytics(data);

            // Fetch user specific pending items
            const pending = await UserService.getPendingApprovals(user.email, user.role, user.companyId);
            setPendingRequests(pending.slice(0, 5)); // Top 5
        } catch (e) {
            console.error("Failed to load dashboard data", e);
        } finally {
            setIsLoading(false);
        }
    };
    fetchData();
  }, [user]);

  if (!user) return null;

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div>
        <h2 className="text-2xl font-bold text-brand-black">Dashboard</h2>
        <p className="text-gray-500">Overview of workflow performance and your tasks.</p>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
         <StatCard 
            title="Total Requests" 
            value={isLoading ? '-' : analytics?.totalRequests.toString() || '0'} 
            icon={FileText} 
            color="black" 
         />
         <StatCard 
            title="Pending Approvals" 
            value={isLoading ? '-' : analytics?.pendingApprovals.toString() || '0'} 
            icon={Clock} 
            color="yellow" 
         />
         <StatCard 
            title="SLA Breaches (>48h)" 
            value={isLoading ? '-' : analytics?.slaDelays.toString() || '0'} 
            icon={AlertTriangle} 
            color="red" 
         />
         <StatCard 
            title="Active Users (24h)" 
            value={isLoading ? '-' : analytics?.activeUsers24h.toString() || '0'} 
            icon={Users} 
            color="green" 
         />
      </div>

      {/* AI Insights Panel */}
      <AIInsightsPanel />

      {/* Charts & Pending Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart 1: Workflow Volume */}
          <div className="bg-white shadow rounded-lg p-6 lg:col-span-1">
              <h3 className="text-lg font-bold text-brand-black mb-4">Requests by Type</h3>
              {isLoading ? (
                  <div className="h-48 flex items-center justify-center animate-pulse bg-gray-50 rounded"></div>
              ) : (
                  <SimpleBarChart data={analytics?.requestsByType || []} color="brand-black" />
              )}
          </div>

          {/* Chart 2: Status Distribution */}
          <div className="bg-white shadow rounded-lg p-6 lg:col-span-1">
              <h3 className="text-lg font-bold text-brand-black mb-4">Status Distribution</h3>
              {isLoading ? (
                  <div className="h-48 flex items-center justify-center animate-pulse bg-gray-50 rounded"></div>
              ) : (
                  <StatusProgressChart data={analytics?.requestsByStatus || []} />
              )}
          </div>

          {/* My Pending Approvals List */}
          <div className="bg-white shadow rounded-lg p-6 lg:col-span-1 border-t-4 border-brand-red">
              <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold text-brand-black">My Pending Approvals</h3>
                  <Link to="/approvals" className="text-xs text-brand-red hover:underline flex items-center">
                      View All <ArrowRight className="w-3 h-3 ml-1" />
                  </Link>
              </div>
              
              {isLoading ? (
                  <div className="space-y-3">
                      {[1,2,3].map(i => <div key={i} className="h-12 bg-gray-50 rounded animate-pulse"></div>)}
                  </div>
              ) : pendingRequests.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 text-sm">
                      <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-500 opacity-50" />
                      <p>You have no pending approvals.</p>
                  </div>
              ) : (
                  <div className="space-y-3">
                      {pendingRequests.map(req => (
                          <div key={req.id} className="p-3 bg-gray-50 rounded border border-gray-100 flex justify-between items-center">
                              <div className="overflow-hidden">
                                  <p className="text-sm font-bold text-gray-900 truncate">{req.workflowName}</p>
                                  <p className="text-xs text-gray-500 truncate">From: {req.requesterName}</p>
                              </div>
                              <span className="px-2 py-1 bg-white text-xs font-medium border border-gray-200 rounded text-gray-600 whitespace-nowrap">
                                  {req.currentStepName}
                              </span>
                          </div>
                      ))}
                  </div>
              )}
          </div>
      </div>
    </div>
  );
};

// --- Sub-components ---

const StatCard: React.FC<{ title: string; value: string; icon: React.ElementType; color: 'red' | 'black' | 'yellow' | 'green' }> = ({ title, value, icon: Icon, color }) => {
    const colorClasses = {
        red: 'text-brand-red bg-red-50',
        black: 'text-brand-black bg-gray-100',
        yellow: 'text-yellow-600 bg-yellow-50',
        green: 'text-green-600 bg-green-50',
    };

    return (
        <div className="bg-white overflow-hidden shadow rounded-lg border-l-4" style={{ borderColor: color === 'red' ? '#E40000' : color === 'black' ? '#000000' : color === 'yellow' ? '#CA8A04' : '#16A34A' }}>
            <div className="p-5">
                <div className="flex items-center">
                    <div className={`flex-shrink-0 rounded-md p-3 ${colorClasses[color]}`}>
                        <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                        <dl>
                            <dt className="text-sm font-medium text-gray-500 truncate">{title}</dt>
                            <dd>
                                <div className="text-2xl font-bold text-gray-900">{value}</div>
                            </dd>
                        </dl>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SimpleBarChart: React.FC<{ data: { name: string; count: number }[], color: string }> = ({ data }) => {
    if (data.length === 0) return <div className="text-sm text-gray-400 text-center py-10">No data available</div>;
    
    const max = Math.max(...data.map(d => d.count), 1);
    
    return (
        <div className="h-48 flex flex-col justify-end gap-2">
            <div className="flex-1 flex items-end justify-around gap-2 px-2">
                {data.slice(0, 5).map((item, idx) => (
                    <div key={idx} className="flex flex-col items-center justify-end h-full w-full group relative">
                        <div className="absolute -top-8 bg-gray-800 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                            {item.count}
                        </div>
                        <div 
                            className={`w-full max-w-[40px] rounded-t-sm transition-all duration-500 bg-brand-black hover:bg-brand-red`}
                            style={{ height: `${(item.count / max) * 100}%` }}
                        ></div>
                    </div>
                ))}
            </div>
            <div className="flex justify-around px-2 border-t border-gray-200 pt-2">
                {data.slice(0, 5).map((item, idx) => (
                    <div key={idx} className="text-[10px] text-gray-500 w-full text-center truncate px-1" title={item.name}>
                        {item.name.split(' ')[0]}
                    </div>
                ))}
            </div>
        </div>
    );
};

const StatusProgressChart: React.FC<{ data: { status: string; count: number }[] }> = ({ data }) => {
    const total = data.reduce((acc, curr) => acc + curr.count, 0) || 1;
    
    const getColor = (status: string) => {
        switch(status) {
            case 'Pending': return 'bg-yellow-400';
            case 'Approved': return 'bg-green-500';
            case 'Rejected': return 'bg-red-500';
            default: return 'bg-blue-400';
        }
    };

    return (
        <div className="h-48 flex flex-col justify-center space-y-4 px-2">
            {data.map((item) => (
                <div key={item.status}>
                    <div className="flex justify-between items-end mb-1">
                        <span className="text-xs font-medium text-gray-700">{item.status}</span>
                        <span className="text-xs text-gray-500">{item.count}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                        <div 
                            className={`h-3 rounded-full ${getColor(item.status)}`} 
                            style={{ width: `${(item.count / total) * 100}%` }}
                        ></div>
                    </div>
                </div>
            ))}
            {data.length === 0 && <div className="text-sm text-gray-400 text-center">No data available</div>}
        </div>
    );
};

export default Dashboard;
