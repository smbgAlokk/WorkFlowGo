
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Activity, LayoutDashboard, GitPullRequest, CheckSquare, Settings, LogOut, User, Building } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const location = useLocation();
  const { user, logout, currentCompany, availableProfiles, switchCompany } = useAuth();
  const navigate = useNavigate();

  const allNavItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard, roles: ['Employee', 'Manager', 'ProcessOwner', 'Admin'] },
    { name: 'Workflows', path: '/workflows', icon: Activity, roles: ['Employee', 'Manager', 'ProcessOwner', 'Admin'] },
    { name: 'Requests', path: '/requests', icon: GitPullRequest, roles: ['Employee', 'Manager', 'ProcessOwner', 'Admin'] },
    { name: 'Approvals', path: '/approvals', icon: CheckSquare, roles: ['Manager', 'ProcessOwner', 'Admin'] },
    { name: 'Admin', path: '/admin', icon: Settings, roles: ['Admin'] },
  ];

  const navItems = allNavItems.filter(item => user && item.roles.includes(user.role));
  const isActive = (path: string) => location.pathname === path;

  if (!user) return null;

  return (
    <nav className="bg-brand-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center gap-3">
              {currentCompany?.logo_url ? (
                  <img src={currentCompany.logo_url} alt={currentCompany.company_name} className="h-9 max-w-[200px] object-contain" />
              ) : (
                  <svg className="w-9 h-9" viewBox="0 0 32 32" fill="none"><rect width="32" height="32" rx="6" fill="var(--brand-color)" /><path d="M7 10L11.5 22L16 11L20.5 22L25 10" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              )}
              <span className="hidden sm:block text-xl font-bold tracking-tight text-brand-black">
                {currentCompany ? currentCompany.company_name : <>WorkFlow<span className="text-brand-red">Go</span></>}
              </span>
            </Link>
          </div>

          <div className="hidden md:flex md:items-center md:space-x-8">
            {navItems.map((item) => (
              <Link key={item.name} to={item.path} className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200 ${isActive(item.path) ? 'border-brand-red text-brand-black' : 'border-transparent text-gray-500 hover:text-brand-red hover:border-gray-300'}`}>
                <item.icon className="w-4 h-4 mr-2" /> {item.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-3 border-l border-gray-200 pl-4 relative">
                <button onClick={() => setIsProfileOpen(!isProfileOpen)} className="flex items-center gap-3 focus:outline-none">
                    <div className="flex flex-col items-end">
                        <span className="text-sm font-medium text-brand-black">{user.name}</span>
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{user.role}</span>
                    </div>
                    {user.profileImage ? <img src={user.profileImage} className="h-9 w-9 rounded-full object-cover" /> : <div className="h-9 w-9 rounded-full bg-gray-200 flex items-center justify-center text-gray-500"><User className="w-5 h-5" /></div>}
                </button>
                {isProfileOpen && (
                    <div className="absolute right-0 top-12 mt-2 w-56 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50">
                        <div className="py-1" role="menu">
                            {availableProfiles.length > 1 && (
                                <><div className="px-4 py-2 text-xs text-gray-400 uppercase tracking-wider font-semibold">Switch Workspace</div>
                                {availableProfiles.map(p => (
                                    <button key={p.company.id} onClick={() => { switchCompany(p.company.id); setIsProfileOpen(false); }} className={`w-full text-left px-4 py-2 text-sm flex items-center gap-2 ${p.company.id === user.companyId ? 'bg-gray-50 text-brand-red font-bold' : 'text-gray-700 hover:bg-gray-100'}`}>
                                        <Building className="w-4 h-4" /> {p.company.company_name}
                                    </button>
                                ))}<div className="border-t border-gray-100 my-1"></div></>
                            )}
                            <button onClick={() => { logout(); navigate('/login'); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"><LogOut className="w-4 h-4" /> Sign out</button>
                        </div>
                    </div>
                )}
            </div>
            <div className="flex items-center md:hidden">
                <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-md text-gray-400 hover:bg-gray-100"><Menu className="block h-6 w-6" /></button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};
export default Navbar;
