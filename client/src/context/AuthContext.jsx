import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import * as authApi from '../api/auth.api.js';
import { refreshSession, setToken } from '../api/axios.js';
import { LISTER_ROLES } from '../utils/constants.js';
import { socket } from '../socket.js';


export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // true until we know whether the refresh cookie still works
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    refreshSession()
      .then((data) => setUser(data.user))
      .catch(() => {}) // not logged in
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      toast.error('Your session expired. Please log in again.');
    };
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, []);

  // Keep one socket connection open while someone is logged in
  useEffect(() => {
    if (!user?._id) return;
    socket.connect();
    return () => socket.disconnect();
  }, [user?._id]);

  const finishAuth = (res) => {
    setToken(res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const login = useCallback(async (credentials) => {
    const res = await authApi.login(credentials);
    if (res.data.twoFactorRequired) return res.data; // admin: a code is needed first
    return finishAuth(res);
  }, []);
  const verifyTwoFactor = useCallback(async (body) => finishAuth(await authApi.verifyTwoFactor(body)), []);
  const register = useCallback((details) => authApi.register(details), []);
  const verifySignup = useCallback(async (body) => finishAuth(await authApi.verifySignup(body)), []);
  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    authApi.logout().catch(() => toast.error('Could not reach the server to log out'));
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      verifyTwoFactor,
      register,
      verifySignup,
      logout,
      setUser,
      isAdmin: user?.role === 'admin',
      canList: LISTER_ROLES.includes(user?.role),
    }),
    [user, loading, login, verifyTwoFactor, register, verifySignup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
