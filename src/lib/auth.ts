
import { storage, triggerStorageUpdate } from './storage';
import type { User } from './types';

export const authService = {
  login: (email: string, pin: string): { success: boolean; user?: User; error?: string } => {
    const users = storage.getUsers();
    const user = users.find(u => u.email === email && u.pin === pin && u.isActive);
    
    if (user) {
      // Update last login
      const updatedUsers = users.map(u => 
        u.id === user.id ? { ...u, lastLogin: new Date().toISOString() } : u
      );
      localStorage.setItem('fsms_users', JSON.stringify(updatedUsers));
      
      storage.setCurrentUser(user); // This will trigger storage update
      return { success: true, user };
    }
    
    return { success: false, error: 'Invalid email or PIN' };
  },

  logout: () => {
    const currentUser = storage.getCurrentUser();
    const activeShift = storage.getActiveShift();
    
    // Prevent logout if shift is active and not completed
    if (currentUser?.role === 'attendant' && activeShift && activeShift.status === 'active') {
      return { 
        success: false, 
        error: 'Cannot logout without completing shift. Please end your shift first.' 
      };
    }
    
    storage.setCurrentUser(null); // This will trigger storage update
    return { success: true };
  },

  getCurrentUser: () => {
    return storage.getCurrentUser();
  },

  isAuthenticated: () => {
    return !!storage.getCurrentUser();
  },

  updateUser: (userId: string, updates: Partial<User>) => {
    const users = storage.getUsers();
    const index = users.findIndex(u => u.id === userId);
    
    if (index !== -1) {
      users[index] = { ...users[index], ...updates };
      localStorage.setItem('fsms_users', JSON.stringify(users));
      
      // Update current user if it's the same user
      const currentUser = storage.getCurrentUser();
      if (currentUser?.id === userId) {
        storage.setCurrentUser(users[index]);
      }
      
      triggerStorageUpdate();
      return users[index];
    }
    
    return null;
  },

  createUser: (userData: Omit<User, 'id' | 'createdAt' | 'lastLogin'>) => {
    const users = storage.getUsers();
    const newUser: User = {
      ...userData,
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
    };
    
    users.push(newUser);
    localStorage.setItem('fsms_users', JSON.stringify(users));
    triggerStorageUpdate();
    return newUser;
  },
};
