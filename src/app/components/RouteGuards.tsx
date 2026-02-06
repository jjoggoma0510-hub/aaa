import React from 'react';
import { Navigate, Outlet } from 'react-router';
import { useApp } from '../context/AppContext';

export const RequireAuth: React.FC = () => {
  const { user } = useApp();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!user.isApproved) {
    return <Navigate to="/approval" replace />;
  }

  return <Outlet />;
};

export const RequireGuest: React.FC = () => {
  const { user } = useApp();

  if (user?.isApproved) {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
};
