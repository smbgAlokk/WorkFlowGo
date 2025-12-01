
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Users, Layout, Mail, ArrowRight, ArrowLeft } from 'lucide-react';
import { UserService } from '../services/mockDatabase';
import { useAuth } from '../context/AuthContext';

const Onboarding: React.FC = () => {
  const [step, setStep] = useState(1);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [teamEmails, setTeamEmails] = useState('');
  const [selectedWorkflow, setSelectedWorkflow] = useState('Leave Request');
  const [integrations, setIntegrations] = useState({ email: false, whatsapp: false });

  const handleNext = () => {
      if (step < 4) setStep(step + 1);
      else navigate('/dashboard');
  };

  const handleBack = () => {
      if (step > 1) setStep(step - 1);
  };

  const saveTeam = async () => {
      if (teamEmails && user) {
          // Simulate adding users
          const emails = teamEmails.split(',').map(e => e.trim());
          for (const email of emails) {
              if (email) {
                  await UserService.createUser({
                      companyId: user.companyId,
                      name: email.split('@')[0],
                      email: email,
                      role: 'Employee',
                      mobile: '',
                      department: '',
                      manager: user.name, // Set admin as manager for simplicity
                  });
              }
          }
      }
      handleNext();
  };

  const saveWorkflow = async () => {
      // In this mock, registerCompany already created a default workflow.
      // We could add more logic here to customize it.
      handleNext();
  };

  const steps = [
      { id: 1, name: 'Team', icon: Users },
      { id: 2, name: 'Workflow', icon: Layout },
      { id: 3, name: 'Connect', icon: Mail },
      { id: 4, name: 'Ready', icon: Check },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
        {/* Stepper */}
        <div className="w-full max-w-3xl mb-10">
            <div className="flex items-center justify-between relative">
                <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-gray-200 -z-10"></div>
                {steps.map((s) => (
                    <div key={s.id} className="flex flex-col items-center bg-gray-50 px-2">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                            step >= s.id 
                                ? 'bg-brand-red border-brand-red text-white' 
                                : 'bg-white border-gray-300 text-gray-400'
                        }`}>
                            <s.icon className="w-5 h-5" />
                        </div>
                        <span className={`text-xs font-medium mt-2 ${step >= s.id ? 'text-brand-red' : 'text-gray-400'}`}>
                            {s.name}
                        </span>
                    </div>
                ))}
            </div>
        </div>

        <div className="w-full max-w-lg bg-white rounded-xl shadow-xl overflow-hidden border border-gray-100">
            {/* Step 1: Team */}
            {step === 1 && (
                <div className="p-8">
                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Add your team</h2>
                        <p className="text-gray-500 mt-2">Invite colleagues to start collaborating on workflows.</p>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Email Addresses (comma separated)</label>
                            <textarea 
                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-3 px-4 focus:ring-brand-red focus:border-brand-red"
                                rows={4}
                                placeholder="alice@company.com, bob@company.com"
                                value={teamEmails}
                                onChange={(e) => setTeamEmails(e.target.value)}
                            />
                        </div>
                        <button onClick={saveTeam} className="w-full py-3 bg-brand-black text-white rounded-lg font-bold hover:bg-gray-800 transition-all flex items-center justify-center">
                            Continue <ArrowRight className="w-4 h-4 ml-2" />
                        </button>
                        <button onClick={handleNext} className="w-full text-sm text-gray-500 hover:text-brand-red">Skip for now</button>
                    </div>
                </div>
            )}

            {/* Step 2: Workflow */}
            {step === 2 && (
                <div className="p-8">
                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Start your first workflow</h2>
                        <p className="text-gray-500 mt-2">Choose a template to get started instantly.</p>
                    </div>
                    <div className="space-y-3">
                        {['Leave Request', 'Expense Claim', 'Purchase Order'].map(wf => (
                            <div 
                                key={wf}
                                onClick={() => setSelectedWorkflow(wf)}
                                className={`p-4 rounded-lg border-2 cursor-pointer transition-all flex items-center justify-between ${
                                    selectedWorkflow === wf ? 'border-brand-red bg-red-50' : 'border-gray-200 hover:border-gray-300'
                                }`}
                            >
                                <span className="font-medium text-gray-900">{wf}</span>
                                {selectedWorkflow === wf && <div className="w-4 h-4 rounded-full bg-brand-red"></div>}
                            </div>
                        ))}
                        <button onClick={saveWorkflow} className="w-full py-3 mt-4 bg-brand-black text-white rounded-lg font-bold hover:bg-gray-800 transition-all flex items-center justify-center">
                            Create Workflow <ArrowRight className="w-4 h-4 ml-2" />
                        </button>
                    </div>
                </div>
            )}

            {/* Step 3: Integrations */}
            {step === 3 && (
                <div className="p-8">
                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold text-gray-900">Connect channels</h2>
                        <p className="text-gray-500 mt-2">Where should we send notifications?</p>
                    </div>
                    <div className="space-y-4">
                        <label className="flex items-center p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                            <input 
                                type="checkbox" 
                                className="h-5 w-5 text-brand-red rounded" 
                                checked={integrations.email}
                                onChange={(e) => setIntegrations({...integrations, email: e.target.checked})}
                            />
                            <div className="ml-3">
                                <span className="block text-sm font-medium text-gray-900">Email Notifications</span>
                                <span className="block text-xs text-gray-500">Send via SMTP</span>
                            </div>
                        </label>
                        <label className="flex items-center p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                            <input 
                                type="checkbox" 
                                className="h-5 w-5 text-brand-red rounded"
                                checked={integrations.whatsapp}
                                onChange={(e) => setIntegrations({...integrations, whatsapp: e.target.checked})}
                            />
                            <div className="ml-3">
                                <span className="block text-sm font-medium text-gray-900">WhatsApp Business</span>
                                <span className="block text-xs text-gray-500">Send alerts to phones</span>
                            </div>
                        </label>
                        <button onClick={handleNext} className="w-full py-3 bg-brand-black text-white rounded-lg font-bold hover:bg-gray-800 transition-all flex items-center justify-center">
                            Finish Setup <ArrowRight className="w-4 h-4 ml-2" />
                        </button>
                    </div>
                </div>
            )}

            {/* Step 4: Success */}
            {step === 4 && (
                <div className="p-8 text-center">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Check className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">You're all set!</h2>
                    <p className="text-gray-500 mt-2 mb-8">
                        Your company workspace has been created successfully.
                    </p>
                    <button onClick={() => navigate('/dashboard')} className="w-full py-3 bg-brand-red text-white rounded-lg font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-200">
                        Go to Dashboard
                    </button>
                </div>
            )}
        </div>
    </div>
  );
};

export default Onboarding;
