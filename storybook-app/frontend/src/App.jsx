import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { setupInterceptors } from './api/client';
import { ProtectedRoute } from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import StoryEditor from './pages/StoryEditor';
import NotFound from './pages/NotFound';

function InnerApp() {
  const { accessToken, refreshAccessToken } = useAuth();
  setupInterceptors({ getAccessToken: () => accessToken, refreshAccessToken });
  return (
    <Routes>
      <Route path="/login"    element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard"        element={<Dashboard />} />
        <Route path="/stories/new"       element={<StoryEditor />} />
        <Route path="/stories/:id/edit"  element={<StoryEditor />} />
      </Route>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <InnerApp />
      </AuthProvider>
    </BrowserRouter>
  );
}
