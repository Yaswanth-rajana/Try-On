// Service for authentication
export class AuthService {
  private static readonly BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001';

  static async login(email: string, password: string) {
    const response = await fetch(`${this.BASE_URL}/api/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Login failed');
    }

    return response.json();
  }

  static async googleLogin(token: string) {
    const response = await fetch(`${this.BASE_URL}/api/v1/auth/google`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Google login failed');
    }

    return response.json();
  }

  static logout() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  }

  static async signup(email: string, password: string, name: string) {
    const response = await fetch(`${this.BASE_URL}/api/v1/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password, name }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Signup failed');
    }

    return response.json();
  }

  static async forgotPassword(email: string) {
    const response = await fetch(`${this.BASE_URL}/api/v1/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to send reset email');
    }

    return data;
  }

  static async resetPassword(token: string, password: string) {
    const response = await fetch(`${this.BASE_URL}/api/v1/auth/reset-password/${token}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password }),
    });

    if (!response.ok) {
      throw new Error('Password reset failed');
    }

    return response.json();
  }

  static async getProfile() {
    const token = localStorage.getItem('auth_token');
    const response = await fetch(`${this.BASE_URL}/api/v1/users/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch profile');
    }

    return response.json();
  }

  static async generate2FA() {
    const token = localStorage.getItem('auth_token');
    const response = await fetch(`${this.BASE_URL}/api/v1/auth/2fa/generate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    if (!response.ok) throw new Error('Failed to generate 2FA');
    return response.json();
  }

  static async verify2FA(token: string) {
    const authToken = localStorage.getItem('auth_token');
    const response = await fetch(`${this.BASE_URL}/api/v1/auth/2fa/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ token })
    });
    if (!response.ok) throw new Error('Failed to verify 2FA');
    return response.json();
  }

  static async validate2FA(userId: string, token: string) {
    const response = await fetch(`${this.BASE_URL}/api/v1/auth/2fa/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId, token })
    });
    if (!response.ok) throw new Error('Invalid 2FA code');
    return response.json();
  }
}
