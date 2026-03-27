import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, useGetCurrentUser, setAuthTokenGetter } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

// Wire up the token getter once at module load so ALL API requests
// automatically include the Authorization: Bearer header
setAuthTokenGetter(() => localStorage.getItem("token"));

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));
  const queryClient = useQueryClient();

  const { data: user, isLoading, error } = useGetCurrentUser({
    query: {
      enabled: !!token,
      retry: false,
    }
  });

  useEffect(() => {
    if (error) {
      localStorage.removeItem("token");
      setToken(null);
    }
  }, [error]);

  const setAuth = (newUser: User, newToken: string) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    queryClient.setQueryData(["/api/auth/me"], newUser);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    queryClient.setQueryData(["/api/auth/me"], null);
    queryClient.clear(); // Clear all queries on logout for security
  };

  return (
    <AuthContext.Provider value={{ user: user || null, isLoading, token, setAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
