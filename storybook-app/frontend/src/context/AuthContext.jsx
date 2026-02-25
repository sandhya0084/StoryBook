import { createContext, useContext, useState, useCallback, useRef } from 'react';
import { apiClient, USE_MOCK } from '../api/client.js';
import { mockApi } from '../api/mock.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const refreshTokenRef = useRef(null);

  const login = useCallback(async (email, password) => {
    let data;
    if (USE_MOCK) {
      data = await mockApi.login({ email, password });
    } else {
      const res = await apiClient.post('/api/auth/login', { email, password });
      data = res.data;
    }
    setAccessToken(data.accessToken);
    setUser({ username: data.username });
    refreshTokenRef.current = data.refreshToken;
  }, []);

  const register = useCallback(async (email, username, password) => {
    let data;
    if (USE_MOCK) {
      data = await mockApi.register({ email, username, password });
    } else {
      const res = await apiClient.post('/api/auth/register', { email, username, password });
      data = res.data;
    }
    setAccessToken(data.accessToken);
    setUser({ username: data.username });
    refreshTokenRef.current = data.refreshToken;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (USE_MOCK) {
        await mockApi.logout();
      } else {
        await apiClient.post('/api/auth/logout',
          { refreshToken: refreshTokenRef.current },
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
      }
    } finally {
      setAccessToken(null);
      setUser(null);
      refreshTokenRef.current = null;
    }
  }, [accessToken]);

  const refreshAccessToken = useCallback(async () => {
    if (!refreshTokenRef.current) throw new Error('No refresh token.');
    const { data } = await apiClient.post('/api/auth/refresh', { refreshToken: refreshTokenRef.current });
    setAccessToken(data.accessToken);
    refreshTokenRef.current = data.refreshToken;
    return data.accessToken;
  }, []);

  return (
    <AuthContext.Provider value={{ user, accessToken, login, register, logout, refreshAccessToken }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
