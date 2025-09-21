import React from "react";
import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  
  // For development: add mock token if none exists
  if (process.env.NODE_ENV === 'development' && !token) {
    localStorage.setItem("token", "mock-development-token");
    return children;
  }
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

export default ProtectedRoute;


