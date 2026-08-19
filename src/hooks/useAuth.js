import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  loginUser,
  registerUser,
  logoutUser,
  resetPassword,
  changePassword,
  deleteAccount,
  initializeAuthListener,
  clearError
} from '../redux/slices/authSlice';

/**
 * Custom Hook สำหรับ Authentication ด้วย Redux
 * ใช้แทน useAuth จาก AuthContext เดิม
 */
export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, loading, error } = useSelector(state => state.auth);

  // Initialize Firebase Auth Listener
  useEffect(() => {
    const unsubscribe = initializeAuthListener(dispatch);
    return () => unsubscribe();
  }, [dispatch]);

  // Login function
  const login = async (email, password) => {
    try {
      await dispatch(loginUser({ email, password })).unwrap();
    } catch (error) {
      throw error;
    }
  };

  // Register function
  const register = async (email, password) => {
    try {
      await dispatch(registerUser({ email, password })).unwrap();
    } catch (error) {
      throw error;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
    } catch (error) {
      throw error;
    }
  };

  // Reset Password function
  const resetPasswordFn = async (email) => {
    try {
      await dispatch(resetPassword(email)).unwrap();
    } catch (error) {
      throw error;
    }
  };

  // Change Password function
  const changePasswordFn = async (currentPassword, newPassword) => {
    try {
      await dispatch(changePassword({ currentPassword, newPassword })).unwrap();
    } catch (error) {
      throw error;
    }
  };

  // Delete Account function
  const deleteAccountFn = async () => {
    try {
      await dispatch(deleteAccount()).unwrap();
    } catch (error) {
      throw error;
    }
  };

  // Clear error
  const clearAuthError = () => {
    dispatch(clearError());
  };

  return {
    user,
    loading,
    error,
    login,
    register,
    logout,
    resetPassword: resetPasswordFn,
    changePassword: changePasswordFn,
    deleteAccount: deleteAccountFn,
    clearError: clearAuthError
  };
};
