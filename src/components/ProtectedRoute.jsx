// src/components/ProtectedRoute.jsx
import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function ProtectedRoute({ children, adminOnly }) {
  const { currentUser, role } = useContext(AuthContext);

  const token = localStorage.getItem("token");
  const storedRole = localStorage.getItem("userRole");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && storedRole !== "admin") {
    return <Navigate to="/wheel" replace />;
  }

  return children;
}