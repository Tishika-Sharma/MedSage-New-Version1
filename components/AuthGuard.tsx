
import React, { useEffect, useState } from 'react';

interface AuthGuardProps {
  children: React.ReactNode;
  onNavigate: (page: string) => void;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children, onNavigate }) => {
  const [isAuth, setIsAuth] = useState<boolean | null>(null);

  useEffect(() => {
    const userId = localStorage.getItem('medsage_user_id');
    if (!userId) {
      onNavigate('login');
      setIsAuth(false);
    } else {
      setIsAuth(true);
    }
  }, [onNavigate]);

  if (isAuth === null) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (isAuth === false) return null;

  return <>{children}</>;
};
