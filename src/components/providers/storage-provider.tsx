
'use client';

import { useEffect } from 'react';
import { initializeStorage } from '@/lib/storage';

export function StorageProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    initializeStorage();
    
    // Check for low stock alerts every 5 minutes
    const interval = setInterval(() => {
      const { alertService } = require('@/lib/storage');
      alertService.checkLowStock();
    }, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);
  
  return <>{children}</>;
}
