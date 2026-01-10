// Core application types
export interface ClothingItem {
  id: string | number;
  name: string;
  category: string;
  image: string;
  price?: string;
  description?: string;
  transparentImageUrl?: string;
  originalImageUrl?: string;
  publicId?: string;
  imageHash?: string;
  metadata?: ClothingMetadata;
}

export interface ClothingMetadata {
  widthMultiplier?: number;
  verticalOffset?: number;
  rotationOffset?: number;
  shoulderPadding?: number;
}

export interface ClothingPosition {
  x: number;
  y: number;
  scale: number;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
  error: string | null;
}

export interface Product {
  id: number;
  name: string;
  image: string;
  price?: string;
  category: string;
}

export interface Testimonial {
  id: number;
  name: string;
  role: string;
  image: string;
  text: string;
}

export interface Benefit {
  icon: React.ReactNode;
  title: string;
  description: string;
}

// Router types
export type AppRoutes =
  | '/'
  | '/login'
  | '/signup'
  | '/forgot-password'
  | '/reset-password'
  | '/virtual-try-on'
  | '/favorites';

// Component props types
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface ButtonProps extends BaseComponentProps {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

export interface InputProps extends BaseComponentProps {
  type?: 'text' | 'email' | 'password' | 'url';
  placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
  required?: boolean;
}

// API types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Virtual try-on types
export interface TryOnState {
  inputMethod: 'photo' | 'webcam' | null;
  userImage: string | null;
  selectedClothing: ClothingItem | null;
  loading: boolean;
  bodySegmentation: any;
  clothingPosition: ClothingPosition;
  mirrored: boolean;
  activeCategory: string;
  cameraActive: boolean;
  importedDresses: string[];
  favoriteItems: ClothingItem[];
  showFavoriteNotification: boolean;
  processedImage: string | null;
}

// ============================================================================
// New Types for VirtualTryOn Improvements
// ============================================================================

/**
 * History state for undo/redo functionality
 */
export interface HistoryState {
  past: ClothingPosition[];
  present: ClothingPosition;
  future: ClothingPosition[];
}

/**
 * Error state for error handling
 */
export interface ErrorState {
  modelLoadError: boolean;
  imageLoadError: boolean;
  processingError: boolean;
  errorMessage: string;
  retryCount: number;
}

/**
 * Zoom state for image preview
 */
export interface ZoomState {
  scale: number;
  x: number;
  y: number;
}

/**
 * Recent item for history tracking
 */
export interface RecentItem {
  clothingItem: ClothingItem;
  timestamp: number;
  previewImage?: string;
}

/**
 * Keyboard shortcut configuration
 */
export interface KeyboardShortcut {
  key: string;
  modifiers?: ('ctrl' | 'alt' | 'shift' | 'meta')[];
  action: () => void;
  description: string;
  category?: string;
}

/**
 * Processing step for progress tracking
 */
export interface ProcessingStep {
  id: string;
  label: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  message?: string;
}

/**
 * Model loading state
 */
export interface ModelLoadState {
  isLoading: boolean;
  progress: number;
  error: string | null;
  retryEnabled: boolean;
}

/**
 * Image comparison view state
 */
export interface ComparisonViewState {
  mode: 'before' | 'after' | 'comparison';
  sliderPosition: number;
  showLabels: boolean;
}

/**
 * Toast notification
 */
export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

/**
 * Clothing adjustment controls
 */
export interface AdjustmentControls {
  x: { min: number; max: number; step: number; label: string };
  y: { min: number; max: number; step: number; label: string };
  scale: { min: number; max: number; step: number; label: string };
  rotation: { min: number; max: number; step: number; label: string };
  opacity: { min: number; max: number; step: number; label: string };
}

/**
 * Export configuration
 */
export interface ExportConfig {
  format: 'png' | 'jpeg' | 'webp';
  quality: number;
  filename: string;
  includeMetadata: boolean;
}

/**
 * Webcam configuration
 */
export interface WebcamConfig {
  width: number;
  height: number;
  facingMode: 'user' | 'environment';
  autoRotate: boolean;
  mirror: boolean;
}

/**
 * Performance metrics
 */
export interface PerformanceMetrics {
  modelLoadTime: number;
  segmentationTime: number;
  renderingTime: number;
  totalProcessingTime: number;
  memoryUsage: number;
  fps: number;
}
