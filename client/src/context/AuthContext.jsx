import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import * as authApi from '../api/auth.api.js';
import { TOKEN_KEY, getToken } from '../api/axios.js';
import { LISTER_ROLES } from '../utils/constants.js';
import { socket } from '../socket.js';


export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // If a token exists we must ask the server who it belongs to before rendering protected pages.
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  useEffect(() => {
    if (!getToken()) return;
    authApi
      .me()
      .then((res) => setUser(res.data.user))
      .catch(() => window.localStorage.removeItem(TOKEN_KEY))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onExpired = () => {
      window.localStorage.removeItem(TOKEN_KEY);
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
    return () => socket.disconnect(); // runs on logout
  }, [user?._id]);
  
  const finishAuth = (res) => {
    window.localStorage.setItem(TOKEN_KEY, res.data.token);
    setUser(res.data.user);
    return res.data.user;
  };

  const login = useCallback(async (credentials) => finishAuth(await authApi.login(credentials)), []);
   const register = useCallback((details) => authApi.register(details), []);
  const verifySignup = useCallback(async (body) => finishAuth(await authApi.verifySignup(body)), []); 
  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      verifySignup,
      logout,
      setUser,
      isAdmin: user?.role === 'admin',
      canList: LISTER_ROLES.includes(user?.role),
    }),
    [user, loading, login, register, verifySignup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
