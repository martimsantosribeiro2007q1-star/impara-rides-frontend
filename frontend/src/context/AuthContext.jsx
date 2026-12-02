import { createContext, useContext, useState } from 'react';
import {
  clearSession,
  getStoredToken,
  getStoredUser,
  loginUser,
  registerUser,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getStoredUser());
  const [token, setToken] = useState(() => getStoredToken());

  async function login(email, password) {
    const data = await loginUser(email, password);
    setUser(data.user);
    setToken(data.token);
    return data.user;
  }

  async function register(formData) {
    const data = await registerUser(formData);
    setUser(data.user);
    setToken(data.token);
    return data.user;
  }

  function logout() {
    clearSession();
    setUser(null);
    setToken('');
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser utilizado dentro de AuthProvider.');
  }
  return ctx;
}
