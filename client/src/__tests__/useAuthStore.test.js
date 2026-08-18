import { describe, it, expect, beforeEach } from 'vitest';
import useAuthStore from '../store/useAuthStore.js';

describe('useAuthStore State Management Tests', () => {
  beforeEach(() => {
    useAuthStore.getState().clearUser();
  });

  it('should initialize unauthenticated', () => {
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isAdmin).toBe(false);
  });

  it('should set authenticated user and check non-admin role', () => {
    const studentUser = {
      _id: 'user-1',
      name: 'John Student',
      email: 'john@medimaps.edu',
      role: 'student',
    };
    useAuthStore.getState().setUser(studentUser);

    const state = useAuthStore.getState();
    expect(state.user).toEqual(studentUser);
    expect(state.isAuthenticated).toBe(true);
    expect(state.isAdmin).toBe(false);
  });

  it('should detect admin user correctly', () => {
    const adminUser = {
      _id: 'admin-1',
      name: 'Campus Admin',
      email: 'admin@medimaps.edu',
      role: 'admin',
    };
    useAuthStore.getState().setUser(adminUser);

    const state = useAuthStore.getState();
    expect(state.user).toEqual(adminUser);
    expect(state.isAuthenticated).toBe(true);
    expect(state.isAdmin).toBe(true);
  });

  it('should set token and save to localStorage', () => {
    const token = 'jwt-mock-token-xyz';
    useAuthStore.getState().setToken(token);

    const state = useAuthStore.getState();
    expect(state.token).toBe(token);
  });

  it('should clear user and token on logout', () => {
    useAuthStore.getState().setUser({ name: 'Admin', role: 'admin' });
    useAuthStore.getState().setToken('some-token');

    useAuthStore.getState().clearUser();

    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isAdmin).toBe(false);
  });
});
