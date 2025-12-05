
// Simulate backend sync for demonstration
export const syncService = {
  simulateSync: async () => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mark all pending transactions as synced
    const transactions = JSON.parse(localStorage.getItem('fsms_transactions') || '[]');
    const updatedTransactions = transactions.map((tx: any) => ({
      ...tx,
      synced: true,
    }));
    
    localStorage.setItem('fsms_transactions', JSON.stringify(updatedTransactions));
    
    return { success: true, syncedCount: transactions.length };
  },
  
  checkConnection: () => {
    // Simulate connection check
    return navigator.onLine;
  },
  
  getSyncStatus: () => {
    const transactions = JSON.parse(localStorage.getItem('fsms_transactions') || '[]');
    const pending = transactions.filter((tx: any) => !tx.synced);
    
    return {
      totalTransactions: transactions.length,
      pendingSync: pending.length,
      lastSync: localStorage.getItem('fsms_last_sync') || 'Never',
    };
  },
};
