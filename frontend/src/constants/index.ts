// Featured products
export const FEATURED_PRODUCTS = [
  {
    id: 1,
    name: "Classic White T-Shirt",
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=400&fit=crop&auto=format&q=80"
  },
  {
    id: 2,
    name: "Designer Denim Jacket",
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=300&h=400&fit=crop&auto=format&q=80"
  },
  {
    id: 3,
    name: "Summer Floral Dress",
    image: "https://images.unsplash.com/photo-1567095761054-7a02e69e5c43?w=300&h=400&fit=crop&auto=format&q=80"
  },
  {
    id: 4,
    name: "Premium Leather Boots",
    image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=300&h=400&fit=crop&auto=format&q=80"
  }
];

export const TESTIMONIALS = [
  {
    id: 1,
    name: "Sarah Johnson",
    role: "Fashion Blogger",
    image: "https://unsplash.com/photos/a-woman-wearing-a-black-suit-and-white-shirt-zLdau3Sno7Y",
    text: "TryOn completely changed how I shop online. I can finally see exactly how clothes fit before buying!"
  },
  {
    id: 2,
    name: "Mike Chen",
    role: "Tech Enthusiast",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face&auto=format&q=80",
    text: "The AI technology is incredible. It's like having a personal stylist in my pocket!"
  },
  {
    id: 3,
    name: "Emma Davis",
    role: "Student",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face&auto=format&q=80",
    text: "No more returns! I can try everything virtually and only buy what I know will look great."
  }
];


// Benefits
export const BENEFITS = [
  {
    icon: "Sparkles",
    title: "AI Fit Visualization",
    description: "See exactly how clothes fit your body type in real-time"
  },
  {
    icon: "MessageCircle",
    title: "Personalized Experience",
    description: "Get recommendations tailored to your style and preferences"
  },
  {
    icon: "ShoppingBag",
    title: "Shop with Confidence",
    description: "Reduce returns and make better purchasing decisions"
  }
];

// Features
export const FEATURES = [
  {
    icon: "Zap",
    title: "Instant Try-On",
    description: "See how clothes fit you in real-time with AI-powered virtual fitting"
  },
  {
    icon: "Smartphone",
    title: "Mobile Optimized",
    description: "Perfect virtual try-on experience on both mobile and desktop"
  },
  {
    icon: "Users",
    title: "Social Sharing",
    description: "Share your virtual outfits with friends for instant feedback"
  },
  {
    icon: "BarChart",
    title: "Style Analytics",
    description: "Get insights on what styles and colors work best for you"
  },
  {
    icon: "Shield",
    title: "Privacy First",
    description: "Your images are processed securely and never stored permanently"
  },
  {
    icon: "Sparkles",
    title: "AI Recommendations",
    description: "Personalized clothing suggestions based on your style profile"
  }
];

// How It Works Steps
export const HOW_IT_WORKS_STEPS = [
  {
    number: "01",
    title: "Upload Your Photo",
    description: "Take a clear photo or use your webcam to create your virtual model"
  },
  {
    number: "02",
    title: "Browse Collection",
    description: "Explore thousands of items from top brands and designers"
  },
  {
    number: "03",
    title: "Virtual Try-On",
    description: "See how clothes fit your body perfectly with our AI technology"
  },
  {
    number: "04",
    title: "Save & Share",
    description: "Save your favorite looks and share them with friends"
  }
];

// Stats
export const STATS = [
  { value: "50K+", label: "Happy Customers" },
  { value: "10K+", label: "Products Available" },
  { value: "98%", label: "Accuracy Rate" },
  { value: "85%", label: "Reduced Returns" }
];

// Footer Links
export const FOOTER_LINKS = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#" },
      { label: "How It Works", href: "#" },
      { label: "Pricing", href: "#" },
      { label: "API", href: "#" },
      { label: "FAQ", href: "#" }
    ]
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Press", href: "#" },
      { label: "Partners", href: "#" }
    ]
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "#" },
      { label: "Terms of Service", href: "#" },
      { label: "Cookie Policy", href: "#" },
      { label: "GDPR", href: "#" },
      { label: "Contact", href: "#" }
    ]
  }
];

// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    SIGNUP: '/api/auth/signup',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    RESET_PASSWORD: '/api/auth/reset-password',
    REFRESH_TOKEN: '/api/auth/refresh'
  },
  USER: {
    PROFILE: '/api/user/profile',
    UPDATE_PROFILE: '/api/user/profile',
    FAVORITES: '/api/user/favorites'
  },
  PRODUCTS: {
    LIST: '/api/products',
    DETAILS: '/api/products/:id',
    CATEGORIES: '/api/products/categories'
  }
};

// Application constants
export const APP_CONFIG = {
  NAME: 'Try On',
  DESCRIPTION: 'Virtual Fashion Experience',
  VERSION: '1.0.0',
  SUPPORT_EMAIL: 'support@tryon.com'
};

// Router paths
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VIRTUAL_TRY_ON: '/virtual-try-on',
  FAVORITES: '/favorites',
  PROFILE: '/profile'
};

// UI constants
export const UI_CONFIG = {
  ANIMATION_DURATION: 300,
  DEBOUNCE_DELAY: 300,
  TOAST_DURATION: 3000,
  MODAL_BACKDROP_OPACITY: 0.5,
  LOADING_SPINNER_SIZE: 40,
  CARD_SHADOW: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  BORDER_RADIUS: {
    SM: '0.375rem',
    MD: '0.5rem',
    LG: '0.75rem',
    XL: '1rem'
  }
};

// Clothing categories
export const CLOTHING_CATEGORIES = {
  ALL: 'all',
  TOPS: 'tops',
  BOTTOMS: 'bottoms',
  DRESSES: 'dresses',
  OUTERWEAR: 'outerwear',
  ACCESSORIES: 'accessories'
} as const;

// Clothing category labels for UI
export const CLOTHING_CATEGORY_LABELS: Record<string, string> = {
  all: 'All Items',
  tops: 'Tops',
  bottoms: 'Bottoms',
  dresses: 'Dresses',
  outerwear: 'Outerwear',
  accessories: 'Accessories'
};

// Default clothing items
export const DEFAULT_CLOTHING_ITEMS = [
  { id: 1, name: "Polo T-Shirt", category: "tops", image: "/images/polo.webp" },
  { id: 2, name: "Casual Shirt", category: "tops", image: "/images/shirt.jpg" },
  { id: 3, name: "Track Pant", category: "bottoms", image: "/images/trackPant.jpg" },
  { id: 4, name: "Jeans", category: "bottoms", image: "/images/jeans.jpg" },
  { id: 5, name: "Dress", category: "dresses", image: "/images/dress.jpg" },
  { id: 6, name: "Dress", category: "dresses", image: "/images/dress1.jpg" },
  { id: 7, name: "Sweat Shirt", category: "tops", image: "/images/sweatShirt.jpg" },
  { id: 8, name: "Casual T-Shirt", category: "tops", image: "/images/tshirt.avif" },
  { id: 9, name: "Kurti", category: "tops", image: "/images/kurti.jpg" },
  { id: 10, name: "Salwar", category: "dresses", image: "/images/salwar.jpg" }
];

// ============================================================================
// New Constants for VirtualTryOn Improvements
// ============================================================================

// Keyboard shortcuts configuration
export const KEYBOARD_SHORTCUTS = {
  MOVE_LEFT: { key: 'ArrowLeft', description: 'Move clothing left' },
  MOVE_RIGHT: { key: 'ArrowRight', description: 'Move clothing right' },
  MOVE_UP: { key: 'ArrowUp', description: 'Move clothing up' },
  MOVE_DOWN: { key: 'ArrowDown', description: 'Move clothing down' },
  ZOOM_IN: { key: '+', description: 'Zoom in' },
  ZOOM_OUT: { key: '-', description: 'Zoom out' },
  UNDO: { key: 'z', modifiers: ['ctrl'], description: 'Undo last adjustment' },
  REDO: { key: 'y', modifiers: ['ctrl'], description: 'Redo last adjustment' },
  REDO_ALT: { key: 'z', modifiers: ['ctrl', 'shift'], description: 'Redo last adjustment' },
  ESCAPE: { key: 'Escape', description: 'Close modal / Clear selection' },
  CATEGORY_ALL: { key: '0', description: 'Select All categories' },
  CATEGORY_TOPS: { key: '1', description: 'Select Tops category' },
  CATEGORY_BOTTOMS: { key: '2', description: 'Select Bottoms category' },
  CATEGORY_DRESSES: { key: '3', description: 'Select Dresses category' },
  SAVE: { key: 's', description: 'Save snapshot' },
  TOGGLE_CAMERA: { key: 'c', description: 'Toggle camera' },
  TOGGLE_MIRROR: { key: 'm', description: 'Toggle mirror' },
  TOGGLE_VIEW: { key: 'b', description: 'Toggle before/after view' },
  RESET_ADJUSTMENTS: { key: 'r', description: 'Reset clothing adjustments' },
  TOGGLE_FAVORITE: { key: 'f', description: 'Toggle favorite' },
} as const;

// Zoom limits
export const ZOOM_LIMITS = {
  MIN: 0.5,
  MAX: 3,
  DEFAULT: 1,
  STEP: 0.1
};

// Clothing position adjustment limits
export const ADJUSTMENT_LIMITS = {
  X: { min: -100, max: 100, step: 5, default: 0 },
  Y: { min: -100, max: 100, step: 5, default: 0 },
  SCALE: { min: 0.5, max: 1.5, step: 0.1, default: 1 },
  ROTATION: { min: -45, max: 45, step: 5, default: 0 },
  OPACITY: { min: 0.5, max: 1, step: 0.1, default: 1 }
};

// History limits
export const HISTORY_LIMITS = {
  MAX_SIZE: 50,
  UNDO_STACK: 20,
  RECENT_ITEMS: 10
};

// Model loading configuration
export const MODEL_CONFIG = {
  ARCHITECTURE: 'MobileNetV1',
  OUTPUT_STRIDE: 16,
  MULTIPLIER: 0.75,
  QUANT_BYTES: 2,
  SEGMENTATION_THRESHOLD: 0.7,
  INTERNAL_RESOLUTION: 'medium' as const,
  FLIP_HORIZONTAL: false
};

// Image processing configuration
export const IMAGE_CONFIG = {
  MAX_WIDTH: 1920,
  MAX_HEIGHT: 1080,
  QUALITY: 0.9,
  FORMAT: 'image/png' as const,
  CROSS_ORIGIN: 'anonymous' as const
};

// Webcam configuration
export const WEBCAM_CONFIG = {
  WIDTH: 640,
  HEIGHT: 480,
  FACING_MODE: 'user' as const,
  AUTO_ROTATE: true,
  MIRROR: true,
  FPS: 30
};

// Toast notification configuration
export const TOAST_CONFIG = {
  DEFAULT_DURATION: 3000,
  SUCCESS_DURATION: 3000,
  ERROR_DURATION: 5000,
  WARNING_DURATION: 4000,
  INFO_DURATION: 3000
};

// Loading states
export const LOADING_MESSAGES = {
  MODEL_LOADING: 'Loading AI model...',
  MODEL_LOADED: 'Model loaded successfully',
  SEGMENTATION: 'Analyzing body pose...',
  PROCESSING: 'Applying clothing...',
  RENDERING: 'Rendering result...',
  SAVING: 'Saving image...',
  UPLOADING: 'Uploading image...'
};

// Error messages
export const ERROR_MESSAGES = {
  MODEL_LOAD_FAILED: 'Failed to load AI model. Please refresh the page.',
  IMAGE_LOAD_FAILED: 'Failed to load image. Please try another image.',
  PROCESSING_FAILED: 'Failed to process image. Please try again.',
  CAMERA_ACCESS_DENIED: 'Camera access denied. Please enable camera permissions.',
  CROSS_ORIGIN_ERROR: 'Unable to load image due to cross-origin restrictions. Please try a different image.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.'
};

// Success messages
export const SUCCESS_MESSAGES = {
  IMAGE_PROCESSED: 'Image processed successfully!',
  SAVED: 'Image saved successfully!',
  ADDED_TO_FAVORITES: 'Added to favorites!',
  REMOVED_FROM_FAVORITES: 'Removed from favorites!',
  CLOTHING_APPLIED: 'Clothing applied successfully!'
};

// Comparison view labels
export const COMPARISON_LABELS = {
  BEFORE: 'Original',
  AFTER: 'Processed',
  SLIDER_POSITION: 'Drag to compare'
};

// Tooltip messages
export const TOOLTIP_MESSAGES = {
  UPLOAD_PHOTO: 'Upload a photo from your device',
  USE_WEBCAM: 'Use your webcam to take a photo',
  IMPORT_DRESS: 'Import a dress from a URL',
  ADD_TO_FAVORITES: 'Add to your favorites',
  REMOVE_FROM_FAVORITES: 'Remove from favorites',
  SAVE_SNAPSHOT: 'Save the processed image',
  RESET_ADJUSTMENTS: 'Reset all adjustments',
  TOGGLE_MIRROR: 'Mirror the image horizontally',
  ZOOM_IN: 'Zoom in on the image',
  ZOOM_OUT: 'Zoom out on the image',
  PREVIOUS_ITEM: 'Previous clothing item',
  NEXT_ITEM: 'Next clothing item',
  TOGGLE_VIEW: 'Switch between original and processed'
};

// Accessibility labels
export const ACCESSIBILITY_LABELS = {
  CLOTHING_ITEM: (name: string) => `Clothing item: ${name}`,
  CLOTHING_IMAGE: (name: string) => `Image of ${name}`,
  ADJUST_X: 'Horizontal position adjustment',
  ADJUST_Y: 'Vertical position adjustment',
  ADJUST_SCALE: 'Size adjustment',
  ADJUST_ROTATION: 'Rotation adjustment',
  ADJUST_OPACITY: 'Opacity adjustment',
  CATEGORY_BUTTON: (category: string) => `Filter by ${category}`,
  CAMERA_BUTTON: 'Open camera',
  UPLOAD_BUTTON: 'Upload photo',
  IMPORT_BUTTON: 'Import dress from URL',
  FAVORITE_BUTTON: 'Add to favorites',
  SAVE_BUTTON: 'Save snapshot',
  COMPARISON_SLIDER: 'Image comparison slider',
  SLIDER_HANDLE: 'Drag to compare before and after images'
};

// Debounce delays
export const DEBOUNCE_DELAYS = {
  POSITION_ADJUSTMENT: 100,
  SLIDER_CHANGE: 150,
  SEARCH_FILTER: 300,
  API_CALL: 500,
  AUTO_SAVE: 2000
};

// Local storage keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'tryon_auth_token',
  USER_PREFERENCES: 'tryon_user_preferences',
  RECENT_SEARCHES: 'tryon_recent_searches',
  FAVORITES: 'tryon_favorites'
} as const;

// Extended storage keys
export const STORAGE_KEYS_EXTENDED = {
  ...STORAGE_KEYS,
  RECENT_ITEMS: 'tryon_recent_items',
  CLOTHING_HISTORY: 'tryon_clothing_history',
  USER_PREFERENCES: 'tryon_user_preferences',
  COMPARISON_PREFERENCES: 'tryon_comparison_preferences'
} as const;

// Validation rules
export const VALIDATION_RULES = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD: {
    MIN_LENGTH: 8,
    PATTERN: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/
  },
  NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 50
  }
};
