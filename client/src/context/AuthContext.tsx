
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import type { AuthUser } from "../services/authService";
import { loginUser, registerUser } from "../services/authService";

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem("shopsphere-user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState<string | null>(
    () => localStorage.getItem("shopsphere-token")
  );

  const saveSession = (data: { user: AuthUser; token: string }) => {
    setUser(data.user);
    setToken(data.token);
    localStorage.setItem("shopsphere-user", JSON.stringify(data.user));
    localStorage.setItem("shopsphere-token", data.token);
  };

  const login = async (email: string, password: string) => {
    const data = await loginUser({ email, password });
    saveSession(data);
  };

  const register = async (
    name: string,
    email: string,
    password: string
  ) => {
    const data = await registerUser({ name, email, password });
    saveSession(data);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("shopsphere-user");
    localStorage.removeItem("shopsphere-token");
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
