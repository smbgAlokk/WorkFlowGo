
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserService, SMTPConfig } from '../../services/mockDatabase';
import { Save, ArrowLeft, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

const SMTPSettings: React.FC = () => {
  const { user } = useAuth();
  const [config, setConfig] = useState<SMTPConfig>({ companyId: '', host: '', port: 587, username: '', password: '', senderName: '', senderEmail: '', encryption: 'TLS' });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
      if(user) UserService.getSMTPConfig(user.companyId).then(setConfig);
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSaving(true);
      await UserService.updateSMTPConfig(config);
      setIsSaving(false);
      alert('Saved');
  };

  if (!user) return null;

  return (
      <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center gap-4 border-b pb-4">
             <Link to="/admin" className="p-2 rounded-full hover:bg-gray-100"><ArrowLeft className="w-5 h-5" /></Link>
             <h2 className="text-2xl font-bold flex items-center gap-2"><Mail className="w-6 h-6 text-blue-600"/> SMTP Configuration</h2>
          </div>
          <form onSubmit={handleSave} className="bg-white p-6 rounded shadow space-y-4">
              <div className="grid grid-cols-2 gap-4">
                  <input className="block w-full border p-2 rounded" placeholder="Host" value={config.host} onChange={e => setConfig({...config, host: e.target.value})} />
                  <input className="block w-full border p-2 rounded" type="number" placeholder="Port" value={config.port} onChange={e => setConfig({...config, port: parseInt(e.target.value)})} />
              </div>
              <input className="block w-full border p-2 rounded" placeholder="Username" value={config.username} onChange={e => setConfig({...config, username: e.target.value})} />
              <input className="block w-full border p-2 rounded" type="password" placeholder="Password" value={config.password} onChange={e => setConfig({...config, password: e.target.value})} />
              <button type="submit" disabled={isSaving} className="bg-brand-red text-white px-4 py-2 rounded flex items-center gap-2"><Save className="w-4 h-4"/> Save</button>
          </form>
      </div>
  );
};
export default SMTPSettings;
