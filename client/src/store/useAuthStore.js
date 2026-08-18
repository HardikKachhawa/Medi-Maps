import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isAdmin: false,
      isInitialized: false, // true once AuthInit has completed its first getMe() check

      setUser: (user) =>
        set({
          user,
          isAuthenticated: !!user,
          isAdmin: user?.role === 'admin',
        }),

      setToken: (token) => {
        if (typeof localStorage !== 'undefined') {
          if (token) {
            localStorage.setItem('mm_token', token);
          } else {
            localStorage.removeItem('mm_token');
          }
        }
        set({ token });
      },

      clearUser: () => {
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem('mm_token');
        }
        set({ user: null, token: null, isAuthenticated: false, isAdmin: false });
      },

      setInitialized: () => set({ isInitialized: true }),
    }),
    {
      name: 'mm-auth',
      // Only persist the token — rebuild user on every page load via getMe()
      partialize: (state) => ({ token: state.token }),
    }
  )
);

export default useAuthStore;
