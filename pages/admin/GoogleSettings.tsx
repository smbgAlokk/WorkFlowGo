
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserService, GoogleAuthConfig } from '../../services/mockDatabase';
import { Save, ArrowLeft, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';

const GoogleSettings: React.FC = () => {
  const { user } = useAuth();
  const [config, setConfig] = useState<GoogleAuthConfig>({ companyId: '', clientId: '', clientSecret: '' });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
      if(user) UserService.getGoogleConfig(user.companyId).then(setConfig);
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSaving(true);
      await UserService.updateGoogleConfig(config);
      setIsSaving(false);
      alert('Saved');
  };

  if (!user) return null;

  return (
      <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center gap-4 border-b pb-4">
             <Link to="/admin" className="p-2 rounded-full hover:bg-gray-100"><ArrowLeft className="w-5 h-5" /></Link>
             <h2 className="text-2xl font-bold flex items-center gap-2"><Globe className="w-6 h-6 text-blue-500"/> Google Auth Configuration</h2>
          </div>
          <form onSubmit={handleSave} className="bg-white p-6 rounded shadow space-y-4">
              <input className="block w-full border p-2 rounded" placeholder="Client ID" value={config.clientId} onChange={e => setConfig({...config, clientId: e.target.value})} />
              <button type="submit" disabled={isSaving} className="bg-brand-red text-white px-4 py-2 rounded flex items-center gap-2"><Save className="w-4 h-4"/> Save</button>
          </form>
      </div>
  );
};
export default GoogleSettings;
