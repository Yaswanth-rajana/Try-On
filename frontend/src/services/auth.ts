import axiosInstance from '../utils/axiosConfig';
import { setAccessToken } from '../utils/axiosConfig';

// Service for authentication
export class AuthService {

  static async login(email: string, password: string) {
    const response = await axiosInstance.post('/auth/login', { email, password });
    if (response.data.accessToken) {
      setAccessToken(response.data.accessToken);
    }
    return response.data;
  }

  static async googleLogin(token: string) {
    const response = await axiosInstance.post('/auth/google', { token });
    if (response.data.accessToken) {
      setAccessToken(response.data.accessToken);
    }
    return response.data;
  }

  static async logout() {
    try {
      await axiosInstance.post('/auth/logout');
    } catch (err) {
      console.error('Logout failed:', err);
    }
    setAccessToken(null);
    localStorage.removeItem('user');
  }

  static async signup(email: string, password: string, name: string) {
    const response = await axiosInstance.post('/auth/signup', { email, password, name });
    return response.data;
  }

  static async forgotPassword(email: string) {
    const response = await axiosInstance.post('/auth/forgot-password', { email });
    return response.data;
  }

  static async refreshSession() {
    // Explicit call to start session
    const response = await axiosInstance.get('/auth/refresh');
    if (response.data.accessToken) {
      setAccessToken(response.data.accessToken);
    }
    return response.data;
  }

  static async resetPassword(token: string, password: string) {
    const response = await axiosInstance.post(`/auth/reset-password/${token}`, { password });
    return response.data;
  }

  static async getProfile() {
    const response = await axiosInstance.get('/users/profile');
    return response.data;
  }

  static async fetchCsrfToken() {
    return axiosInstance.get('/csrf-token');
  }

  static async generate2FA() {
    const response = await axiosInstance.post('/auth/2fa/generate');
    return response.data;
  }

  static async verify2FA(token: string) {
    const response = await axiosInstance.post('/auth/2fa/verify', { token });
    return response.data;
  }

  static async validate2FA(userId: string, token: string) {
    const response = await axiosInstance.post('/auth/2fa/validate', { userId, token });
    return response.data;
  }

  static async deleteAccount() {
    const response = await axiosInstance.delete('/auth/delete-account');
    return response.data;
  }
}
