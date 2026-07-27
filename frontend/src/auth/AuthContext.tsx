import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { clearToken, getToken, setSessionExpiredHandler, setToken as saveToken } from "../api/client";

interface AuthContextValue {
  isAuthenticated: boolean;
  login: (token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(getToken());

  const logout = () => {
    clearToken();
    setTokenState(null);
  };

  useEffect(() => {
    setSessionExpiredHandler(() => setTokenState(null));
    return () => setSessionExpiredHandler(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthenticated: !!token,
      login: (newToken: string) => {
        saveToken(newToken);
        setTokenState(newToken);
      },
      logout,
    }),
    [token],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
