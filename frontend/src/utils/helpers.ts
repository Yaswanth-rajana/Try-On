// ============================================================================
// Utility Functions for VirtualTryOn Application
// ============================================================================

/**
 * Debounce function - delays invoking func until after wait milliseconds
 * @param func - The function to debounce
 * @param wait - The number of milliseconds to delay
 * @returns A debounced function that can only be called after wait ms
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout | null = null;
  
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

/**
 * Debounce a value - returns the debounced value
 * @param value - The value to debounce
 * @param delay - The delay in milliseconds
 * @returns The debounced value
 */
export const useDebouncedValue = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  
  return debouncedValue;
};

/**
 * Clamp a value between min and max
 * @param value - The value to clamp
 * @param min - The minimum value
 * @param max - The maximum value
 * @returns The clamped value
 */
export const clamp = (value: number, min: number, max: number): number => {
  return Math.min(Math.max(value, min), max);
};

/**
 * Generate a unique ID
 * @returns A unique number ID
 */
export const generateId = (): number => {
  return Date.now() + Math.floor(Math.random() * 1000);
};

/**
 * Format a timestamp to a readable date string
 * @param timestamp - The timestamp to format
 * @returns A formatted date string
 */
export const formatDate = (timestamp: number): string => {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/**
 * Format file size to human readable string
 * @param bytes - The file size in bytes
 * @returns A formatted file size string
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Check if a URL is a valid image URL
 * @param url - The URL to check
 * @returns Whether the URL is a valid image URL
 */
export const isValidImageUrl = (url: string): boolean => {
  const imageExtensions = /\.(jpg|jpeg|png|gif|webp|avif|bmp)(\?.*)?$/i;
  return imageExtensions.test(url) || url.startsWith('data:image/');
};

/**
 * Extract file extension from URL or filename
 * @param url - The URL or filename
 * @returns The file extension
 */
export const getFileExtension = (url: string): string => {
  const match = url.match(/\.(jpg|jpeg|png|gif|webp|avif|bmp)(\?.*)?$/i);
  return match ? match[1].toLowerCase() : '';
};

/**
 * Check if running in browser environment
 * @returns Whether running in browser
 */
export const isBrowser = (): boolean => {
  return typeof window !== 'undefined';
};

/**
 * Get image dimensions from a URL
 * @param url - The image URL
 * @returns A promise resolving to image dimensions
 */
export const getImageDimensions = (url: string): Promise<{ width: number; height: number }> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      resolve({ width: img.width, height: img.height });
    };
    
    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };
    
    img.src = url;
  });
};

/**
 * Create a blob URL from a base64 string
 * @param base64 - The base64 string
 * @returns A blob URL
 */
export const base64ToBlob = (base64: string): Blob => {
  const byteString = atob(base64.split(',')[1]);
  const mimeType = base64.split(',')[0].split(':')[1].split(';')[0];
  
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  
  return new Blob([ab], { type: mimeType });
};

/**
 * Download data as a file
 * @param data - The data to download (URL, blob, or baseparam filename - The filename to save64)
 * @ as
 * @param type - The MIME type
 */
export const downloadFile = (
  data: string | Blob,
  filename: string,
  type: string = 'image/png'
): void => {
  let blob: Blob;
  
  if (typeof data === 'string' && data.startsWith('data:')) {
    blob = base64ToBlob(data);
  } else if (data instanceof Blob) {
    blob = data;
  } else {
    blob = new Blob([data], { type });
  }
  
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

/**
 * Deep clone an object
 * @param obj - The object to clone
 * @returns A deep clone of the object
 */
export const deepClone = <T>(obj: T): T => {
  return JSON.parse(JSON.stringify(obj));
};

/**
 * Check if two values are equal
 * @param a - First value
 * @param b - Second value
 * @returns Whether the values are equal
 */
export const isEqual = (a: any, b: any): boolean => {
  return JSON.stringify(a) === JSON.stringify(b);
};

/**
 * Get contrast color (black or white) based on background color
 * @param hexColor - The background color in hex format
 * @returns 'black' or 'white'
 */
export const getContrastColor = (hexColor: string): string => {
  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? 'black' : 'white';
};

/**
 * Generate a random color
 * @returns A random hex color
 */
export const getRandomColor = (): string => {
  return '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
};

// Import useState and useEffect for useDebouncedValue
import { useState, useEffect } from 'react';

