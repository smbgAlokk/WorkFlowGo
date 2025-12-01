
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserService, Company } from '../../services/mockDatabase';
import { Save, ArrowLeft, Palette } from 'lucide-react';
import { Link } from 'react-router-dom';

const BrandingSettings: React.FC = () => {
  const { user, currentCompany, refreshCompany } = useAuth();
  const [config, setConfig] = useState<Partial<Company>>({});

  useEffect(() => {
      if (currentCompany) setConfig({ logo_url: currentCompany.logo_url, accent_color: currentCompany.accent_color });
  }, [currentCompany]);

  const handleSave = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user) return;
      await UserService.updateCompany(user.companyId, config);
      await refreshCompany();
      alert('Updated!');
  };

  if (!user) return null;

  return (
      <div className="max-w-4xl mx-auto space-y-6">
          <div className="flex items-center gap-4 border-b pb-4"><Link to="/admin"><ArrowLeft/></Link><h2 className="text-2xl font-bold flex items-center gap-2"><Palette className="w-6 h-6"/> Branding</h2></div>
          <form onSubmit={handleSave} className="bg-white p-6 rounded shadow space-y-6">
              <div><label>Logo URL</label><input className="block w-full border p-2 rounded" value={config.logo_url || ''} onChange={e => setConfig({...config, logo_url: e.target.value})} /></div>
              <div><label>Accent Color</label><input type="color" className="block w-16 h-10 p-0 border rounded" value={config.accent_color || '#E40000'} onChange={e => setConfig({...config, accent_color: e.target.value})} /></div>
              <button type="submit" className="bg-brand-red text-white px-6 py-2 rounded">Save Changes</button>
          </form>
      </div>
  );
};
export default BrandingSettings;
