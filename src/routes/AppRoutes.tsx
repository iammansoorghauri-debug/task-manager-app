import { Routes, Route } from "react-router";
import Login from "../features/auth/components/Login";
import Register from "../features/auth/components/Register";
import Dashboard from "../features/tasks/Dashboard";
import NotFound from "../features/common/components/NotFound";
import ProtectedRoute from "./ProtectedRoute";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
