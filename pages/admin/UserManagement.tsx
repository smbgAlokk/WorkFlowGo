
import React, { useEffect, useState } from 'react';
import { UserService, UserData, UserInvite } from '../../services/mockDatabase';
import { useAuth } from '../../context/AuthContext';
import UserModal from '../../components/UserModal';
import InviteModal from '../../components/InviteModal';
import { Edit2, Mail, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const UserManagement: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<UserData[]>([]);
  const [invites, setInvites] = useState<UserInvite[]>([]);
  const [activeTab, setActiveTab] = useState<'active' | 'invites'>('active');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);

  const fetchData = async () => {
    if(!currentUser) return;
    const userData = await UserService.getUsers(currentUser.companyId);
    const inviteData = await UserService.getInvites(currentUser.companyId);
    setUsers(userData);
    setInvites(inviteData);
  };

  useEffect(() => { fetchData(); }, [currentUser]);

  const handleSaveUser = async (data: any) => {
      if(!currentUser) return;
      const payload = { ...data, companyId: currentUser.companyId };
      if(editingUser) await UserService.updateUser(editingUser.id, payload);
      else await UserService.createUser(payload);
      fetchData();
  };

  const handleSendInvite = async (email: string, role: any, department: string) => {
      if(!currentUser) return;
      try {
          const invite = await UserService.createInvite(currentUser.companyId, email, role, department, currentUser.email);
          alert(`Invite Link Copied: ${window.location.origin}/#/join?token=${invite.token}`);
          fetchData();
      } catch (e: any) { alert(e.message); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
            <Link to="/admin" className="p-2 rounded-full hover:bg-gray-100 text-gray-500">
                <ArrowLeft className="w-5 h-5" />
            </Link>
            <h2 className="text-2xl font-bold text-brand-black">User Management</h2>
        </div>
        <div className="flex gap-3">
            <button onClick={() => { setEditingUser(null); setIsModalOpen(true); }} className="text-brand-red border border-red-200 px-3 py-2 rounded text-sm">Direct Add</button>
            <button onClick={() => setIsInviteModalOpen(true)} className="bg-brand-red text-white px-4 py-2 rounded text-sm font-bold flex items-center"><Mail className="w-4 h-4 mr-2" /> Invite User</button>
        </div>
      </div>

      <div className="bg-white shadow rounded overflow-hidden">
          <div className="border-b border-gray-200 flex px-4">
              <button onClick={() => setActiveTab('active')} className={`py-4 px-4 text-sm font-medium border-b-2 ${activeTab === 'active' ? 'border-brand-red text-brand-red' : 'border-transparent text-gray-500'}`}>Active ({users.length})</button>
              <button onClick={() => setActiveTab('invites')} className={`py-4 px-4 text-sm font-medium border-b-2 ${activeTab === 'invites' ? 'border-brand-red text-brand-red' : 'border-transparent text-gray-500'}`}>Pending Invites ({invites.filter(i=>i.status==='Pending').length})</button>
          </div>

          {activeTab === 'active' ? (
              <table className="min-w-full divide-y divide-gray-200">
                  <tbody className="bg-white divide-y divide-gray-200">
                    {users.map(u => (
                        <tr key={u.id}>
                            <td className="px-6 py-4"><div>{u.name}</div><div className="text-sm text-gray-500">{u.email}</div></td>
                            <td className="px-6 py-4">{u.role}</td>
                            <td className="px-6 py-4 text-right"><button onClick={() => { setEditingUser(u); setIsModalOpen(true); }} className="text-indigo-600"><Edit2 className="w-5 h-5"/></button></td>
                        </tr>
                    ))}
                  </tbody>
              </table>
          ) : (
              <table className="min-w-full divide-y divide-gray-200">
                  <tbody className="bg-white divide-y divide-gray-200">
                    {invites.map(i => (
                        <tr key={i.id}>
                            <td className="px-6 py-4">{i.email}</td>
                            <td className="px-6 py-4">{i.role}</td>
                            <td className="px-6 py-4"><span className={`px-2 py-1 rounded-full text-xs ${i.status==='Pending'?'bg-yellow-100':'bg-green-100'}`}>{i.status}</span></td>
                        </tr>
                    ))}
                  </tbody>
              </table>
          )}
      </div>
      <UserModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSave={handleSaveUser} initialData={editingUser} />
      <InviteModal isOpen={isInviteModalOpen} onClose={() => setIsInviteModalOpen(false)} onSend={handleSendInvite} />
    </div>
  );
};
export default UserManagement;
