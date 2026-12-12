import React from 'react';
import RequirePermission from '../auth/RequirePermission';
import { ScopeLevel } from '../../store/authStore';

interface PermissionGateProps {
  module: string;
  action?: string;
  scope?: ScopeLevel;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export default function PermissionGate(props: PermissionGateProps) {
  return <RequirePermission {...props} />;
}
