import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────

export type UserRole = 'admin' | 'restaurant';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  restaurantName?: string;
  avatar?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

// ─── Backend API URL ──────────────────────────────────────────────────────────
// The Spring Boot backend runs on port 8080
const API_BASE_URL = 'http://localhost:8080';

// ─── Context ──────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = 'dinesync_auth_user';
const TOKEN_KEY = 'dinesync_auth_token';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Rehydrate from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      const token = localStorage.getItem(TOKEN_KEY);
      // Only restore session if BOTH user data and token exist
      if (stored && token) {
        setUser(JSON.parse(stored));
      } else {
        // If either is missing, clear both to force re-login
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(TOKEN_KEY);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(TOKEN_KEY);
    }
    setIsLoading(false);
  }, []);

  // ─── Login: calls the Spring Boot backend API ───
  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        // Success — backend returns { token, id, name, email, role, restaurantName, avatar }
        const data = await response.json();

        // Extract user profile (everything except the token)
        const authUser: AuthUser = {
          id: data.id,
          name: data.name,
          email: data.email,
          role: data.role as UserRole,
          restaurantName: data.restaurantName,
          avatar: data.avatar,
        };

        // Store user + token in localStorage for session persistence
        setUser(authUser);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(authUser));
        localStorage.setItem(TOKEN_KEY, data.token);

        return { success: true };
      } else {
        // Error — backend returns { error: "Invalid email or password" }
        const errorData = await response.json();
        return { success: false, error: errorData.error || 'Login failed' };
      }
    } catch {
      // Network error — backend might not be running
      return { success: false, error: 'Unable to connect to server. Make sure the backend is running.' };
    }
  };

  // ─── Logout: clears user data and token ───
  const logout = () => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(TOKEN_KEY);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

// Helper to get the stored JWT token (for future authenticated API calls)
export function getAuthToken(): string | null {
  return localStorage.getItem('dinesync_auth_token');
}
