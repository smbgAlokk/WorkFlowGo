
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserService, AISettings as AISettingsConfig, AIProvider } from '../../services/mockDatabase';
import { Save, ArrowLeft, Bot } from 'lucide-react';
import { Link } from 'react-router-dom';

const AISettings: React.FC = () => {
  const { user } = useAuth();
  const [config, setConfig] = useState<AISettingsConfig>({ companyId: '', provider: 'GEMINI', apiKey: 'process.env.GEMINI_API_KEY', modelName: '', temperature: 0.3, maxTokens: 300 });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
      if(user) UserService.getAISettings(user.companyId).then(setConfig);
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSaving(true);
      await UserService.updateAISettings(config);
      setIsSaving(false);
      alert('Saved');
  };

  if (!user) return null;

  return (
      <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center gap-4 border-b pb-4">
             <Link to="/admin" className="p-2 rounded-full hover:bg-gray-100"><ArrowLeft className="w-5 h-5" /></Link>
             <h2 className="text-2xl font-bold flex items-center gap-2"><Bot className="w-6 h-6 text-purple-600"/> AI Configuration</h2>
          </div>
          <form onSubmit={handleSave} className="bg-white p-6 rounded shadow space-y-4">
              <select className="block w-full border p-2 rounded" value={config.provider} onChange={e => setConfig({...config, provider: e.target.value as AIProvider})}><option value="OpenAI">OpenAI</option><option value="Gemini">Gemini</option></select>
              <input className="block w-full border p-2 rounded" placeholder="API Key" type="password" value={config.apiKey} onChange={e => setConfig({...config, apiKey: e.target.value})} />
              <button type="submit" disabled={isSaving} className="bg-brand-red text-white px-4 py-2 rounded flex items-center gap-2"><Save className="w-4 h-4"/> Save</button>
          </form>
      </div>
  );
};
export default AISettings;
