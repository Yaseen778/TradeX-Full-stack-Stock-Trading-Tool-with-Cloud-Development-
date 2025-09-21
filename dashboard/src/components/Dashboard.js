import React from "react";
import { Route, Routes, Navigate } from "react-router-dom";

import Funds from "./Funds";
import Holdings from "./Holdings";
import Login from "./Login";
import Market from "./Market";
import Marketplace from "./Marketplace";
import Orders from "./Orders";
import Positions from "./Positions";
import Register from "./Register";
import Summary from "./Summary";
import Watchlist from "./Watchlist";
import Charts from "./Charts";
import ForgotPassword from "./ForgotPassword";
import ResetPassword from "./ResetPassword";
import ProtectedRoute from "./ProtectedRoute";
import AuthLayout from "./AuthLayout";
import DashboardLayout from "./DashboardLayout";

const Dashboard = () => {
  return (
    <Routes>
      {/* Authentication routes - No navbar/sidebar */}
      <Route path="/login" element={
        <AuthLayout>
          <Login />
        </AuthLayout>
      } />
      <Route path="/register" element={
        <AuthLayout>
          <Register />
        </AuthLayout>
      } />
      <Route path="/forgot-password" element={
        <AuthLayout>
          <ForgotPassword />
        </AuthLayout>
      } />
      <Route path="/reset-password/:token" element={
        <AuthLayout>
          <ResetPassword />
        </AuthLayout>
      } />
      
      {/* Redirect root to dashboard */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      
      {/* Dashboard routes - With navbar/sidebar */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <DashboardLayout>
            <Summary />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/orders" element={
        <ProtectedRoute>
          <DashboardLayout>
            <Orders />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/holdings" element={
        <ProtectedRoute>
          <DashboardLayout>
            <Holdings />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/marketplace" element={
        <ProtectedRoute>
          <DashboardLayout>
            <Marketplace />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/market" element={
        <ProtectedRoute>
          <DashboardLayout>
            <Market />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/watchlist" element={
        <ProtectedRoute>
          <DashboardLayout>
            <Watchlist />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/positions" element={
        <ProtectedRoute>
          <DashboardLayout>
            <Positions />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/funds" element={
        <ProtectedRoute>
          <DashboardLayout>
            <Funds />
          </DashboardLayout>
        </ProtectedRoute>
      } />
      <Route path="/charts" element={
        <ProtectedRoute>
          <DashboardLayout>
            <Charts />
          </DashboardLayout>
        </ProtectedRoute>
      } />
    </Routes>
  );
};

export default Dashboard;