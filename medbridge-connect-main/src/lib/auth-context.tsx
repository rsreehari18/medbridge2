import React, { createContext, useContext, useState, type ReactNode } from "react";

export type UserRole = "donor" | "recipient" | "coordinator" | null;

interface AuthState {
  isLoggedIn: boolean;
  role: UserRole;
  orgId: string | null;
  orgName: string | null;
  isVerified: boolean;
  login: (role: UserRole, orgId: string, orgName: string, isVerified?: boolean) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthState>({
  isLoggedIn: false,
  role: null,
  orgId: null,
  orgName: null,
  isVerified: false,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole>(null);
  const [orgId, setOrgId] = useState<string | null>(null);
  const [orgName, setOrgName] = useState<string | null>(null);
  const [isVerified, setIsVerified] = useState<boolean>(false);

  const login = (r: UserRole, id: string, name: string, verified = true) => {
    setRole(r);
    setOrgId(id);
    setOrgName(name);
    setIsVerified(verified);
  };

  const logout = () => {
    setRole(null);
    setOrgId(null);
    setOrgName(null);
    setIsVerified(false);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn: !!role, role, orgId, orgName, isVerified, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
