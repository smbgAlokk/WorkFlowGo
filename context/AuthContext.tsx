
import React, { createContext, useContext, useState, ReactNode, useEffect, useLayoutEffect } from 'react';
import { UserService, UserData, Company } from '../services/mockDatabase';

export type UserRole = 'Employee' | 'Manager' | 'ProcessOwner' | 'Admin' | 'SuperAdmin';

export interface User {
  id: string;
  companyId: string;
  name: string;
  email: string;
  role: UserRole;
  profileImage?: string;
}

interface AuthContextType {
  user: User | null;
  currentCompany: Company | null;
  availableProfiles: { user: UserData; company: Company }[];
  login: (email: string) => Promise<void>;
  register: (data: { companyName: string; adminName: string; adminEmail: string }) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  googleLogin: (credential: string) => Promise<void>;
  refreshCompany: () => Promise<void>;
  switchCompany: (companyId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [currentCompany, setCurrentCompany] = useState<Company | null>(null);
  const [availableProfiles, setAvailableProfiles] = useState<{ user: UserData; company: Company }[]>([]);

  useEffect(() => {
      const restoreSession = async () => {
          const token = localStorage.getItem('wfg_auth_token');
          if (token) {
              try {
                  const session = JSON.parse(atob(token));
                  const foundUser = await UserService.getUserById(session.userId);
                  if (foundUser && foundUser.companyId === session.companyId) {
                      setUser({ id: foundUser.id, companyId: foundUser.companyId, name: foundUser.name, email: foundUser.email, role: foundUser.role, profileImage: foundUser.profileImage });
                      const company = await UserService.getCompanyById(foundUser.companyId);
                      setCurrentCompany(company || null);
                      const profiles = await UserService.getProfilesByEmail(foundUser.email);
                      setAvailableProfiles(profiles);
                  } else { logout(); }
              } catch (e) { logout(); }
          }
      };
      restoreSession();
  }, []);

  useLayoutEffect(() => {
      const root = document.documentElement;
      if (currentCompany?.accent_color) {
          root.style.setProperty('--brand-color', currentCompany.accent_color);
      } else {
          root.style.setProperty('--brand-color', '#E40000');
      }
  }, [currentCompany]);

  const saveSession = (userData: UserData) => {
      const token = btoa(JSON.stringify({ userId: userData.id, companyId: userData.companyId, timestamp: Date.now() }));
      localStorage.setItem('wfg_auth_token', token);
  };

  const login = async (email: string) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const profiles = await UserService.getProfilesByEmail(email);
    
    let userData: UserData;
    if (profiles.length > 0) {
        userData = profiles[0].user;
    } else {
        // Fallback for demo/unknown users - assume default company employee
        userData = { id: Math.random().toString(), companyId: 'comp_default', name: 'Demo User', email, role: 'Employee', mobile: '', department: '', manager: '', active: true };
    }
    
    saveSession(userData);
    setUser({ id: userData.id, companyId: userData.companyId, name: userData.name, email: userData.email, role: userData.role, profileImage: userData.profileImage });
    setAvailableProfiles(profiles);
    const company = await UserService.getCompanyById(userData.companyId);
    setCurrentCompany(company || null);
  };

  const switchCompany = async (targetCompanyId: string) => {
      const targetProfile = availableProfiles.find(p => p.company.id === targetCompanyId);
      if (targetProfile) {
          saveSession(targetProfile.user);
          setUser({ id: targetProfile.user.id, companyId: targetProfile.user.companyId, name: targetProfile.user.name, email: targetProfile.user.email, role: targetProfile.user.role, profileImage: targetProfile.user.profileImage });
          setCurrentCompany(targetProfile.company);
          window.location.reload(); 
      }
  };

  const register = async (data: any) => {
      const newUser = await UserService.registerCompany(data);
      saveSession(newUser);
      setUser({ id: newUser.id, companyId: newUser.companyId, name: newUser.name, email: newUser.email, role: newUser.role, profileImage: newUser.profileImage });
      const company = await UserService.getCompanyById(newUser.companyId);
      setCurrentCompany(company || null);
      setAvailableProfiles([{ user: newUser, company: company! }]);
  };

  const googleLogin = async (credential: string) => {
      // Proper decoding
      const base64Url = credential.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
      const payload = JSON.parse(jsonPayload);
      
      const profile = {
          email: payload.email,
          name: payload.name,
          googleId: payload.sub,
          picture: payload.picture
      };

      // Use the real service logic
      const userData = await UserService.loginOrRegisterWithGoogle(profile);
      
      saveSession(userData);
      setUser({
          id: userData.id,
          companyId: userData.companyId,
          name: userData.name,
          email: userData.email,
          role: userData.role,
          profileImage: userData.profileImage
      });
      
      // Load context
      const profiles = await UserService.getProfilesByEmail(userData.email);
      setAvailableProfiles(profiles);
      const company = await UserService.getCompanyById(userData.companyId);
      setCurrentCompany(company || null);
  };

  const logout = () => {
    setUser(null); setCurrentCompany(null); setAvailableProfiles([]); localStorage.removeItem('wfg_auth_token');
  };

  return (
    <AuthContext.Provider value={{ user, currentCompany, availableProfiles, login, register, logout, isAuthenticated: !!user, googleLogin, refreshCompany: async () => {}, switchCompany }}>
      {children}
    </AuthContext.Provider>
  );
};
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
