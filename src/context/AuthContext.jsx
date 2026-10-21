import { createContext, useContext, useState, useEffect } from "react";
import { apiFetch } from "../utils/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check login status on load
  const checkAuth = async () => {
    try {
      const res = await apiFetch("/api/auth/me");
      const result = await res.json();
      if (res.ok && result.success) {
        setUser(result.data);
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error("Auth check failed:", err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        if (result.token) {
          localStorage.setItem("cwu_admin_token", result.token);
        }
        setUser(result.data);
        return { success: true, user: result.data };
      } else {
        return { success: false, message: result.message || "Login failed." };
      }
    } catch (err) {
      console.error("Login failed:", err);
      return { success: false, message: "Network error. Please try again." };
    }
  };

  const logout = async () => {
    try {
      localStorage.removeItem("cwu_admin_token");
      const res = await apiFetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        setUser(null);
        return { success: true };
      }
    } catch (err) {
      console.error("Logout failed:", err);
    }
    return { success: false };
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser: checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
