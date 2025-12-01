
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { UserService, UserInvite } from '../services/mockDatabase';
import { useAuth } from '../context/AuthContext';

const AcceptInvite: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();
  const { login } = useAuth();
  const [invite, setInvite] = useState<UserInvite | null>(null);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const verify = async () => {
        if (!token) return setError('Missing token');
        const inv = await UserService.getInviteByToken(token);
        if (!inv || inv.status !== 'Pending') setError('Invalid invite');
        else setInvite(inv);
    };
    verify();
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!invite) return;
      try {
          await UserService.acceptInvite(invite.token, name, password);
          await login(invite.email);
          navigate('/dashboard');
      } catch (e: any) { setError(e.message); }
  };

  if (error) return <div className="p-12 text-center text-red-600">{error}</div>;
  if (!invite) return <div className="p-12 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
         <h2 className="mt-2 text-center text-3xl font-extrabold text-gray-900">Join WorkFlowGo</h2>
         <p className="text-center mt-2">You have been invited as {invite.role}</p>
      </div>
      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md bg-white py-8 px-4 shadow rounded-lg">
          <form onSubmit={handleSubmit} className="space-y-6">
              <input type="email" disabled value={invite.email} className="block w-full border p-2 rounded bg-gray-100" />
              <input type="text" required placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} className="block w-full border p-2 rounded" />
              <input type="password" required placeholder="Set Password" value={password} onChange={e => setPassword(e.target.value)} className="block w-full border p-2 rounded" />
              <button type="submit" className="w-full bg-brand-red text-white py-2 rounded">Join Now</button>
          </form>
      </div>
    </div>
  );
};
export default AcceptInvite;
