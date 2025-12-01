
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, Mail, Globe, User, Bot, MessageCircle, Layout, ArrowRight, Activity, CheckCircle, Play, CreditCard, Palette, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { UserService } from '../services/mockDatabase';

const Admin: React.FC = () => {
  const { user } = useAuth();
  const [isRunning, setIsRunning] = useState(false);
  const [lastRunStatus, setLastRunStatus] = useState<string | null>(null);

  if (user?.role !== 'Admin') {
    return (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-lg shadow-sm">
            <div className="p-4 bg-red-50 rounded-full mb-4">
                <ShieldAlert className="w-12 h-12 text-brand-red" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Access Denied</h2>
            <p className="text-gray-500 mt-2">You require administrative privileges to view this area.</p>
            <Link to="/dashboard" className="mt-6 px-6 py-2 bg-brand-black text-white rounded-md hover:bg-gray-800 transition-colors">
                Return to Dashboard
            </Link>
        </div>
    );
  }

  const handleRunScheduler = async () => {
      setIsRunning(true);
      try {
          await UserService.runScheduler();
          setLastRunStatus("Completed at " + new Date().toLocaleTimeString());
      } catch (e) {
          setLastRunStatus("Failed");
      } finally {
          setIsRunning(false);
      }
  };

  const CoreCard = ({ to, icon: Icon, title, subtitle }: any) => (
      <Link to={to} className="group relative flex flex-col justify-between p-6 bg-white border border-gray-200 rounded-xl hover:border-brand-red hover:shadow-md transition-all duration-200 h-full overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-10 transition-opacity">
              <Icon className="w-24 h-24 text-brand-red transform translate-x-4 -translate-y-4" />
          </div>
          <div className="relative z-10 flex justify-between items-start mb-6">
              <div className="p-3 bg-gray-50 rounded-lg group-hover:bg-red-50 transition-colors">
                  <Icon className="w-8 h-8 text-brand-black group-hover:text-brand-red" />
              </div>
              <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-brand-red transition-colors">
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-white" />
              </div>
          </div>
          <div className="relative z-10">
              <h3 className="text-xl font-bold text-gray-900 group-hover:text-brand-red transition-colors">{title}</h3>
              <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          </div>
      </Link>
  );

  const SettingRow = ({ to, icon: Icon, title, desc }: any) => (
      <Link to={to} className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-lg hover:border-gray-300 hover:bg-gray-50 transition-all group">
          <div className="flex items-center gap-4">
              <div className="p-2 bg-gray-100 rounded-md group-hover:bg-white group-hover:shadow-sm transition-all">
                  <Icon className="w-5 h-5 text-gray-600 group-hover:text-brand-red" />
              </div>
              <div>
                  <span className="block text-sm font-bold text-gray-800">{title}</span>
                  <span className="block text-xs text-gray-500">{desc}</span>
              </div>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-brand-red" />
      </Link>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-10 pb-12">
        <div className="flex items-center justify-between border-b border-gray-200 pb-6">
            <div>
                <h2 className="text-2xl font-bold text-brand-black tracking-tight">Admin Console</h2>
                <p className="text-sm text-gray-500 mt-1">System configuration and management.</p>
            </div>
            <Link to="/dashboard" className="text-sm font-medium text-gray-500 hover:text-brand-red transition-colors">
                Back to Dashboard
            </Link>
        </div>

        <section>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <CoreCard to="/admin/users" icon={User} title="User Management" subtitle="Manage employees, roles, and access permissions." />
                <CoreCard to="/admin/workflows" icon={Layout} title="Workflow Builder" subtitle="Design request forms, approval steps, and automation rules." />
            </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">Settings & Integrations</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <SettingRow to="/admin/settings/branding" icon={Palette} title="Branding" desc="White Label Settings" />
                    <SettingRow to="/admin/settings/billing" icon={CreditCard} title="Billing & Subscription" desc="Manage plans & payments" />
                    <SettingRow to="/admin/settings/whatsapp" icon={MessageCircle} title="WhatsApp API" desc="Meta Business Setup" />
                    <SettingRow to="/admin/settings/smtp" icon={Mail} title="Email / SMTP" desc="Outbound Mail Server" />
                    <SettingRow to="/admin/settings/google" icon={Globe} title="Google Auth" desc="SSO Configuration" />
                    <SettingRow to="/admin/settings/ai" icon={Bot} title="AI Settings" desc="LLM Provider & Keys" />
                </div>
            </div>

            <div className="space-y-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider ml-1">System Operations</h3>
                <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                    <div className="flex items-center gap-2 mb-3">
                        <div className="p-1.5 bg-gray-100 rounded">
                            <Activity className="w-4 h-4 text-gray-600" />
                        </div>
                        <span className="font-bold text-gray-800 text-sm">Background Jobs</span>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed mb-4">
                        Manually trigger the scheduler to check for SLA breaches and send pending reminders.
                    </p>
                    
                    {lastRunStatus && (
                        <div className="mb-3 text-xs font-medium text-green-600 flex items-center bg-green-50 p-2 rounded border border-green-100">
                            <CheckCircle className="w-3 h-3 mr-1.5" /> {lastRunStatus}
                        </div>
                    )}
                    
                    <button onClick={handleRunScheduler} disabled={isRunning} className="w-full flex items-center justify-center px-4 py-2 bg-brand-black text-white rounded-lg text-xs font-bold uppercase tracking-wide hover:bg-gray-800 disabled:opacity-50 transition-all shadow-sm hover:shadow">
                        {isRunning ? (<><span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>Processing...</>) : (<><Play className="w-3 h-3 mr-2" /> Run Scheduler</>)}
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};
export default Admin;
