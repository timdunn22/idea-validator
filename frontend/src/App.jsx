import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import NewIdea from './pages/NewIdea';
import IdeaDetail from './pages/IdeaDetail';
import ValidationWizard from './pages/ValidationWizard';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/ideas/new"
            element={
              <PrivateRoute>
                <NewIdea />
              </PrivateRoute>
            }
          />
          <Route
            path="/ideas/:id"
            element={
              <PrivateRoute>
                <IdeaDetail />
              </PrivateRoute>
            }
          />
          <Route
            path="/ideas/:id/validate"
            element={
              <PrivateRoute>
                <ValidationWizard />
              </PrivateRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
