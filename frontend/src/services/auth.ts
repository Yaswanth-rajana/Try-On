// Service for authentication
export class AuthService {
  private static readonly BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

  static async login(email: string, password: string) {
    const response = await fetch(`${this.BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    return response.json();
  }

  static async signup(email: string, password: string, name: string) {
    const response = await fetch(`${this.BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password, name }),
    });

    if (!response.ok) {
      throw new Error('Signup failed');
    }

    return response.json();
  }

  static async forgotPassword(email: string) {
    const response = await fetch(`${this.BASE_URL}/api/auth/forgot-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      throw new Error('Failed to send reset email');
    }

    return response.json();
  }

  static async resetPassword(token: string, password: string) {
    const response = await fetch(`${this.BASE_URL}/api/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token, password }),
    });

    if (!response.ok) {
      throw new Error('Password reset failed');
    }

    return response.json();
  }

  static async getProfile() {
    const token = localStorage.getItem('auth_token');
    const response = await fetch(`${this.BASE_URL}/api/user/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch profile');
    }

    return response.json();
  }
}
