import { VALIDATION_RULES, STORAGE_KEYS } from '../constants';

// Validation utilities
export const validation = {
  email: (email: string): boolean => {
    return VALIDATION_RULES.EMAIL.test(email);
  },

  password: (password: string): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];
    
    if (password.length < VALIDATION_RULES.PASSWORD.MIN_LENGTH) {
      errors.push(`Password must be at least ${VALIDATION_RULES.PASSWORD.MIN_LENGTH} characters long`);
    }
    
    if (!VALIDATION_RULES.PASSWORD.PATTERN.test(password)) {
      errors.push('Password must contain at least one uppercase letter, one lowercase letter, and one number');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  },

  name: (name: string): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];
    
    if (name.length < VALIDATION_RULES.NAME.MIN_LENGTH) {
      errors.push(`Name must be at least ${VALIDATION_RULES.NAME.MIN_LENGTH} characters long`);
    }
    
    if (name.length > VALIDATION_RULES.NAME.MAX_LENGTH) {
      errors.push(`Name must be no more than ${VALIDATION_RULES.NAME.MAX_LENGTH} characters long`);
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }
};

// String utilities
export const stringUtils = {
  capitalize: (str: string): string => {
    return str.charAt(0).toUpperCase() + str.slice(1);
  },

  truncate: (str: string, maxLength: number): string => {
    if (str.length <= maxLength) return str;
    return str.slice(0, maxLength) + '...';
  },

  slugify: (str: string): string => {
    return str
      .toLowerCase()
      .replace(/[^\w ]+/g, '')
      .replace(/ +/g, '-');
  },

  formatName: (name: string): string => {
    return name.split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }
};

// Local storage utilities
export const storage = {
  get: <T>(key: string, defaultValue: T): T => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`Error reading from localStorage for key "${key}":`, error);
      return defaultValue;
    }
  },

  set: <T>(key: string, value: T): void => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error writing to localStorage for key "${key}":`, error);
    }
  },

  remove: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing from localStorage for key "${key}":`, error);
    }
  },

  clear: (): void => {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }
};

// Authentication utilities
export const auth = {
  getToken: (): string | null => {
    return storage.get(STORAGE_KEYS.AUTH_TOKEN, null);
  },

  setToken: (token: string): void => {
    storage.set(STORAGE_KEYS.AUTH_TOKEN, token);
  },

  removeToken: (): void => {
    storage.remove(STORAGE_KEYS.AUTH_TOKEN);
  },

  isAuthenticated: (): boolean => {
    return !!auth.getToken();
  }
};

// Image utilities
export const imageUtils = {
  preloadImage: (src: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  },

  compressImage: (file: File, maxWidth: number = 800, quality: number = 0.8): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;
      const img = new Image();
      
      img.onload = () => {
        // Calculate new dimensions
        const ratio = Math.min(maxWidth / img.width, maxWidth / img.height);
        canvas.width = img.width * ratio;
        canvas.height = img.height * ratio;
        
        // Draw and compress
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to compress image'));
          }
        }, 'image/jpeg', quality);
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  },

  getImageDimensions: (src: string): Promise<{ width: number; height: number }> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.width, height: img.height });
      img.onerror = reject;
      img.src = src;
    });
  }
};

// URL utilities
export const urlUtils = {
  buildUrl: (base: string, params: Record<string, string | number>): string => {
    const url = new URL(base, window.location.origin);
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.set(key, String(value));
    });
    return url.toString();
  },

  getQueryParam: (param: string): string | null => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
  },

  setQueryParam: (param: string, value: string): void => {
    const url = new URL(window.location.href);
    url.searchParams.set(param, value);
    window.history.pushState({}, '', url.toString());
  },

  removeQueryParam: (param: string): void => {
    const url = new URL(window.location.href);
    url.searchParams.delete(param);
    window.history.pushState({}, '', url.toString());
  }
};

// Debounce utility
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

// Throttle utility
export const throttle = <T extends (...args: any[]) => any>(
  func: T,
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Array utilities
export const arrayUtils = {
  unique: <T>(arr: T[]): T[] => {
    return Array.from(new Set(arr));
  },

  chunk: <T>(arr: T[], size: number): T[][] => {
    const chunks: T[][] = [];
    for (let i = 0; i < arr.length; i += size) {
      chunks.push(arr.slice(i, i + size));
    }
    return chunks;
  },

  groupBy: <T, K extends keyof T>(arr: T[], key: K): Record<string, T[]> => {
    return arr.reduce((groups, item) => {
      const group = String(item[key]);
      groups[group] = groups[group] || [];
      groups[group].push(item);
      return groups;
    }, {} as Record<string, T[]>);
  }
};

// Error handling utilities
export const errorHandler = {
  getErrorMessage: (error: unknown): string => {
    if (error instanceof Error) {
      return error.message;
    }
    if (typeof error === 'string') {
      return error;
    }
    return 'An unknown error occurred';
  },

  isNetworkError: (error: unknown): boolean => {
    return error instanceof Error && error.message.includes('fetch');
  },

  handleAsync: async <T>(promise: Promise<T>): Promise<[T | null, Error | null]> => {
    try {
      const result = await promise;
      return [result, null];
    } catch (error) {
      return [null, error as Error];
    }
  }
};

// Performance utilities
export const performanceUtils = {
  measure: async <T>(name: string, fn: () => Promise<T>): Promise<T> => {
    const start = (window.performance && window.performance.now()) || Date.now();
    try {
      const result = await fn();
      const end = (window.performance && window.performance.now()) || Date.now();
      console.log(`${name} took ${end - start} milliseconds`);
      return result;
    } catch (error) {
      const end = (window.performance && window.performance.now()) || Date.now();
      console.error(`${name} failed after ${end - start} milliseconds:`, error);
      throw error;
    }
  },

  measureSync: <T>(name: string, fn: () => T): T => {
    const start = (window.performance && window.performance.now()) || Date.now();
    try {
      const result = fn();
      const end = (window.performance && window.performance.now()) || Date.now();
      console.log(`${name} took ${end - start} milliseconds`);
      return result;
    } catch (error) {
      const end = (window.performance && window.performance.now()) || Date.now();
      console.error(`${name} failed after ${end - start} milliseconds:`, error);
      throw error;
    }
  }
};
