
'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { authService } from '@/lib/auth';
import { Loader2 } from 'lucide-react';

export function AuthGuard({ 
  children, 
  requireAdmin = false 
}: { 
  children: React.ReactNode;
  requireAdmin?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      setIsLoading(true);
      const currentUser = authService.getCurrentUser();
      
      // If no user, redirect to login
      if (!currentUser) {
        if (pathname !== '/login') {
            router.push('/login');
        }
        return;
      }

      // If admin required but not admin, redirect to appropriate page
      if (requireAdmin && currentUser.role !== 'admin') {
        router.push('/dashboard/dispensing');
        return;
      }

      // If attendant trying to access admin-only pages
      const adminOnlyPaths = ['/dashboard/users', '/dashboard/settings', '/dashboard/pricing', '/dashboard/expenses', '/dashboard/inventory'];
      if (currentUser.role === 'attendant' && adminOnlyPaths.some(path => pathname.startsWith(path))) {
        router.push('/dashboard/dispensing');
        return;
      }

      setIsAuthorized(true);
      setIsLoading(false);
    };

    // Small delay to ensure localStorage is ready on initial client load
    const timer = setTimeout(checkAuth, 50);

    return () => clearTimeout(timer);
  }, [router, pathname, requireAdmin]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">Checking authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return null; // or a fallback component if you prefer
  }

  return <>{children}</>;
}
