
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserService, CompanyBilling, CompanyUsage, Plan } from '../../services/mockDatabase';
import { CreditCard, CheckCircle, TrendingUp, AlertTriangle, Package, Zap, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const BillingSettings: React.FC = () => {
  const { user } = useAuth();
  const [billing, setBilling] = useState<CompanyBilling | null>(null);
  const [usage, setUsage] = useState<CompanyUsage | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [processingPlan, setProcessingPlan] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
        if (!user) return;
        try {
            const billingData = await UserService.getBilling(user.companyId);
            const usageData = await UserService.getUsage(user.companyId);
            const plansData = await UserService.getPlans();
            setBilling(billingData);
            setUsage(usageData);
            setPlans(plansData);
        } catch (e) {
            console.error("Failed to load billing", e);
        } finally {
            setIsLoading(false);
        }
    };
    loadData();
  }, [user]);

  const handleSubscribe = async (planName: string) => {
      if (!user) return;
      setProcessingPlan(planName);
      
      // Simulate Razorpay Modal Delay
      setTimeout(async () => {
          const confirmed = confirm(`Mock Razorpay: Payment successful for ${planName} plan?`);
          if (confirmed) {
              await UserService.updateSubscription(user.companyId, planName);
              // Reload
              const billingData = await UserService.getBilling(user.companyId);
              setBilling(billingData);
              alert("Plan updated successfully!");
          }
          setProcessingPlan(null);
      }, 1000);
  };

  if (isLoading) return <div className="p-12 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-red mx-auto"></div></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-200 pb-5">
          <div className="flex items-center gap-4">
              <Link to="/admin" className="p-2 rounded-full hover:bg-gray-100 text-gray-500">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div>
                  <h2 className="text-2xl font-bold text-brand-black">Billing & Subscription</h2>
                  <p className="text-gray-500">Manage your plan and payment methods.</p>
              </div>
          </div>
          <div className="flex items-center bg-green-50 text-green-700 px-4 py-2 rounded-full border border-green-200">
              <CheckCircle className="w-4 h-4 mr-2" />
              <span className="text-sm font-bold">{billing?.status}</span>
          </div>
      </div>

      {/* Current Usage Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center gap-2 mb-2 text-gray-500">
                  <Package className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Current Plan</span>
              </div>
              <div className="text-3xl font-bold text-brand-black">{billing?.planName}</div>
              <div className="text-sm text-gray-500 mt-1">Renews on {new Date(billing?.renewalDate || '').toLocaleDateString()}</div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center gap-2 mb-2 text-gray-500">
                  <CreditCard className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Payment Method</span>
              </div>
              <div className="text-lg font-bold text-gray-900">{billing?.paymentMethod || 'No card on file'}</div>
              <button className="text-sm text-brand-red hover:underline mt-1">Update Method</button>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center gap-2 mb-2 text-gray-500">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">Usage (Users)</span>
              </div>
              <div className="text-3xl font-bold text-brand-black">
                  {usage?.users_count} <span className="text-sm text-gray-400 font-normal">/ {plans.find(p => p.plan_name === billing?.planName)?.max_users || '∞'}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-1.5 mt-3">
                  <div className="bg-brand-red h-1.5 rounded-full" style={{ width: `${Math.min(((usage?.users_count || 0) / (plans.find(p => p.plan_name === billing?.planName)?.max_users || 1)) * 100, 100)}%` }}></div>
              </div>
          </div>
      </div>

      {/* Available Plans */}
      <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-900">Available Plans</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plans.map(plan => {
                  const isCurrent = billing?.planName === plan.plan_name;
                  return (
                      <div key={plan.plan_name} className={`bg-white rounded-xl border-2 p-6 transition-all ${isCurrent ? 'border-brand-red shadow-md relative' : 'border-gray-200 hover:border-gray-300'}`}>
                          {isCurrent && (
                              <span className="absolute top-0 right-0 bg-brand-red text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                                  CURRENT
                              </span>
                          )}
                          <h4 className="text-xl font-bold text-gray-900">{plan.plan_name}</h4>
                          <div className="mt-2 mb-6">
                              <span className="text-3xl font-bold text-brand-black">${plan.price}</span>
                              <span className="text-gray-500">/mo</span>
                          </div>
                          
                          <ul className="space-y-3 mb-8">
                              {plan.features.map((feat, i) => (
                                  <li key={i} className="flex items-start text-sm text-gray-600">
                                      <CheckCircle className="w-4 h-4 text-green-500 mr-2 mt-0.5 flex-shrink-0" />
                                      {feat}
                                  </li>
                              ))}
                          </ul>

                          <button
                            onClick={() => handleSubscribe(plan.plan_name)}
                            disabled={isCurrent || processingPlan !== null}
                            className={`w-full py-2 rounded-md font-bold text-sm transition-colors ${
                                isCurrent 
                                ? 'bg-gray-100 text-gray-400 cursor-default' 
                                : 'bg-brand-black text-white hover:bg-gray-800'
                            }`}
                          >
                              {processingPlan === plan.plan_name ? 'Processing...' : isCurrent ? 'Active Plan' : (plan.price > (plans.find(p => p.plan_name === billing?.planName)?.price || 0) ? 'Upgrade' : 'Downgrade')}
                          </button>
                      </div>
                  );
              })}
          </div>
      </div>
    </div>
  );
};

export default BillingSettings;
