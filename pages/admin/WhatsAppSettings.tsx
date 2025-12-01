
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserService, WhatsAppConfig, NotificationEventType } from '../../services/mockDatabase';
import { Save, CheckCircle, AlertCircle, MessageCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const WhatsAppSettings: React.FC = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [config, setConfig] = useState<WhatsAppConfig>({ 
      companyId: '', 
      apiKey: '', 
      senderId: '', 
      templateMapping: {
        'On Submit': '',
        'On Approve': '',
        'On Reject': '',
        'On Clarify': '',
        'Reminder': '',
        'On Escalate': ''
      } 
  });
  
  const [notification, setNotification] = useState<{message: string, type: 'success' | 'error'} | null>(null);
  const eventTypes: NotificationEventType[] = ['On Submit', 'On Approve', 'On Reject', 'On Clarify', 'Reminder', 'On Escalate'];

  useEffect(() => {
      const fetch = async () => {
          if(!user) return;
          setIsLoading(true);
          const data = await UserService.getWhatsAppConfig(user.companyId);
          setConfig(data);
          setIsLoading(false);
      }
      fetch();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
      e.preventDefault();
      setIsSaving(true);
      try {
          await UserService.updateWhatsAppConfig(config);
          setNotification({message: 'Saved', type: 'success'});
      } catch(e) {
          setNotification({message: 'Error saving', type: 'error'});
      } finally {
          setIsSaving(false);
          setTimeout(() => setNotification(null), 3000);
      }
  };

  if (!user || isLoading) return <div className="p-12 text-center">Loading...</div>;

  return (
      <div className="max-w-4xl mx-auto space-y-6">
          {notification && <div className={`p-4 rounded ${notification.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{notification.message}</div>}
          
          <div className="flex items-center gap-4 border-b pb-4">
             <Link to="/admin" className="p-2 rounded-full hover:bg-gray-100"><ArrowLeft className="w-5 h-5" /></Link>
             <h2 className="text-2xl font-bold flex items-center gap-2"><MessageCircle className="w-6 h-6 text-green-600"/> WhatsApp Configuration</h2>
          </div>

          <form onSubmit={handleSave} className="bg-white p-6 rounded shadow space-y-4">
              <div>
                  <label className="block text-sm font-medium text-gray-700">API Key</label>
                  <input className="block w-full border p-2 rounded mt-1" type="password" value={config.apiKey} onChange={e => setConfig({...config, apiKey: e.target.value})} />
              </div>
              <div>
                  <label className="block text-sm font-medium text-gray-700">Phone ID</label>
                  <input className="block w-full border p-2 rounded mt-1" value={config.senderId} onChange={e => setConfig({...config, senderId: e.target.value})} />
              </div>
              
              <div className="pt-4 border-t">
                  <h3 className="font-medium mb-3">Template Mappings</h3>
                  <div className="space-y-2">
                      {eventTypes.map(evt => (
                          <div key={evt} className="grid grid-cols-3 gap-2 items-center">
                              <span className="text-sm text-gray-600">{evt}</span>
                              <input className="col-span-2 border p-1.5 rounded text-sm" placeholder="template_name" value={config.templateMapping[evt] || ''} 
                                onChange={e => setConfig({...config, templateMapping: {...config.templateMapping, [evt]: e.target.value}})} />
                          </div>
                      ))}
                  </div>
              </div>

              <button type="submit" disabled={isSaving} className="bg-brand-red text-white px-4 py-2 rounded flex items-center gap-2 mt-4"><Save className="w-4 h-4"/> Save Configuration</button>
          </form>
      </div>
  );
};
export default WhatsAppSettings;
