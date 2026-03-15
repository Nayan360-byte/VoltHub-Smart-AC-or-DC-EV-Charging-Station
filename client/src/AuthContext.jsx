// src/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from "react";
import { login as apiLogin, register as apiRegister, getMe, saveToken, clearToken, getToken } from "./api";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount: verify stored token
  useEffect(() => {
    if (getToken()) {
      getMe()
        .then(({ user }) => setUser(user))
        .catch(() => clearToken())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const data = await apiLogin({ email, password });
    saveToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password, role, type) => {
    const data = await apiRegister({ name, email, password, role, type });
    saveToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    clearToken();
    setUser(null);
  };

  const updateUser = (updates) => setUser((u) => ({ ...u, ...updates }));

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
