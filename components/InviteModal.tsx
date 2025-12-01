
import React, { useState } from 'react';
import { X, Mail } from 'lucide-react';
import { UserRole } from '../context/AuthContext';

interface InviteModalProps { isOpen: boolean; onClose: () => void; onSend: (email: string, role: UserRole, department: string) => Promise<void>; }

const InviteModal: React.FC<InviteModalProps> = ({ isOpen, onClose, onSend }) => {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('Employee');
  const [department, setDepartment] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSend(email, role, department);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-500 bg-opacity-75">
      <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl">
          <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium">Invite User</h3>
              <button onClick={onClose}><X className="h-6 w-6 text-gray-400" /></button>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="block w-full border p-2 rounded" placeholder="Email" />
              <select value={role} onChange={e => setRole(e.target.value as UserRole)} className="block w-full border p-2 rounded">
                  <option value="Employee">Employee</option><option value="Manager">Manager</option><option value="Admin">Admin</option>
              </select>
              <input type="text" value={department} onChange={e => setDepartment(e.target.value)} className="block w-full border p-2 rounded" placeholder="Department" />
              <button type="submit" className="w-full bg-brand-red text-white py-2 rounded">Send Invite</button>
          </form>
      </div>
    </div>
  );
};
export default InviteModal;
