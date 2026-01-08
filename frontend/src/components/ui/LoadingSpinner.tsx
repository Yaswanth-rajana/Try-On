import React from 'react';

/**
 * Loading spinner props
 */
export interface LoadingSpinnerProps {
  /** Size of the spinner in pixels */
  size?: number;
  /** Color of the spinner */
  color?: string;
  /** Secondary color for gradient */
  secondaryColor?: string;
  /** Thickness of the spinner line */
  thickness?: number;
  /** Speed of the animation in seconds */
  speed?: number;
  /** Whether to show a label */
  label?: string;
  /** Label position */
  labelPosition?: 'top' | 'bottom' | 'left' | 'right';
  /** Additional CSS classes */
  className?: string;
  /** Full screen overlay */
  fullScreen?: boolean;
  /** Custom style overrides */
  style?: React.CSSProperties;
}

/**
 * Circular loading spinner
 */
export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 40,
  color = '#3b82f6',
  secondaryColor = 'transparent',
  thickness = 4,
  speed = 1,
  label,
  labelPosition = 'bottom',
  className = '',
  fullScreen = false,
  style,
}) => {
  const spinner = (
    <div
      className={`loading-spinner ${className}`}
      style={{
        display: 'inline-flex',
        flexDirection: labelPosition === 'left' || labelPosition === 'right' ? 'row' : 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: label ? '8px' : '0',
        ...style,
      }}
      role="status"
      aria-label={label || 'Loading'}
    >
      <div
        style={{
          width: size,
          height: size,
          border: `${thickness}px solid ${secondaryColor}`,
          borderTopColor: color,
          borderRadius: '50%',
          animation: `spin ${speed}s linear infinite`,
        }}
      />
      {label && (
        <span
          style={{
            fontSize: '0.875rem',
            color: '#6b7280',
          }}
        >
          {label}
        </span>
      )}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );

  if (fullScreen) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          zIndex: 9999,
        }}
      >
        {spinner}
      </div>
    );
  }

  return spinner;
};

/**
 * Dots loading indicator
 */
export const LoadingDots: React.FC<{
  size?: number;
  color?: string;
  count?: number;
  speed?: number;
  className?: string;
}> = ({
  size = 8,
  color = '#3b82f6',
  count = 3,
  speed = 1.4,
  className = '',
}) => {
  return (
    <div
      className={`loading-dots ${className}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
      }}
      role="status"
      aria-label="Loading"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          style={{
            width: size,
            height: size,
            backgroundColor: color,
            borderRadius: '50%',
            animation: `bounce ${speed}s infinite ease-in-out both`,
            animationDelay: `${index * 0.16}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0); }
          40% { transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

/**
 * Pulse loading indicator
 */
export const LoadingPulse: React.FC<{
  size?: number;
  color?: string;
  speed?: number;
  className?: string;
}> = ({
  size = 40,
  color = '#3b82f6',
  speed = 2,
  className = '',
}) => {
  return (
    <div
      className={`loading-pulse ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        borderRadius: '50%',
        animation: `pulse ${speed}s ease-in-out infinite`,
      }}
      role="status"
      aria-label="Loading"
    />
  );
};

/**
 * Bars loading indicator
 */
export const LoadingBars: React.FC<{
  width?: number;
  height?: number;
  color?: string;
  count?: number;
  speed?: number;
  className?: string;
}> = ({
  width = 4,
  height = 20,
  color = '#3b82f6',
  count = 4,
  speed = 1,
  className = '',
}) => {
  return (
    <div
      className={`loading-bars ${className}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '3px',
        height,
      }}
      role="status"
      aria-label="Loading"
    >
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          style={{
            width,
            height: '100%',
            backgroundColor: color,
            animation: `stretch ${speed}s ease-in-out infinite`,
            animationDelay: `${index * 0.1}s`,
            borderRadius: '2px',
          }}
        />
      ))}
      <style>{`
        @keyframes stretch {
          0%, 40%, 100% { transform: scaleY(0.4); }
          20% { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
};

/**
 * Ring loading indicator
 */
export const LoadingRing: React.FC<{
  size?: number;
  color?: string;
  ringWidth?: number;
  speed?: number;
  className?: string;
}> = ({
  size = 50,
  color = '#3b82f6',
  ringWidth = 5,
  speed = 1.2,
  className = '',
}) => {
  return (
    <div
      className={`loading-ring ${className}`}
      style={{
        position: 'relative',
        width: size,
        height: size,
      }}
      role="status"
      aria-label="Loading"
    >
      <div
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          border: `${ringWidth}px solid ${color}20`,
          borderRadius: '50%',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          border: `${ringWidth}px solid transparent`,
          borderTopColor: color,
          borderRadius: '50%',
          animation: `spin ${speed}s linear infinite`,
        }}
      />
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

/**
 * Dual ring loading indicator
 */
export const LoadingDualRing: React.FC<{
  size?: number;
  primaryColor?: string;
  secondaryColor?: string;
  speed?: number;
  className?: string;
}> = ({
  size = 50,
  primaryColor = '#3b82f6',
  secondaryColor = '#8b5cf6',
  speed = 1,
  className = '',
}) => {
  return (
    <div
      className={`loading-dual-ring ${className}`}
      style={{
        display: 'inline-block',
        width: size,
        height: size,
      }}
      role="status"
      aria-label="Loading"
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            border: `${size / 8}px solid primaryColor}`,
            borderRadius: '50%',
            opacity: 0.3,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            border: `${size / 8}px solid transparent`,
            borderTopColor: primaryColor,
            borderRadius: '50%',
            animation: `spin ${speed}s linear infinite`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: '12.5%',
            left: '12.5%',
            width: '75%',
            height: '75%',
            border: `${size / 8}px solid transparent`,
            borderBottomColor: secondaryColor,
            borderRadius: '50%',
            animation: `spin ${speed}s linear infinite reverse`,
          }}
        />
      </div>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

/**
 * Circular progress with percentage
 */
export const LoadingCircularProgress: React.FC<{
  size?: number;
  progress?: number;
  strokeWidth?: number;
  color?: string;
  backgroundColor?: string;
  showPercentage?: boolean;
  className?: string;
}> = ({
  size = 100,
  progress = 0,
  strokeWidth = 8,
  color = '#3b82f6',
  backgroundColor = '#e5e7eb',
  showPercentage = true,
  className = '',
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div
      className={`loading-circular-progress ${className}`}
      style={{
        position: 'relative',
        width: size,
        height: size,
      }}
      role="progressbar"
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Loading ${progress}%`}
    >
      <svg
        width={size}
        height={size}
        style={{ transform: 'rotate(-90deg)' }}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={backgroundColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{
            transition: 'stroke-dashoffset 0.3s ease',
          }}
        />
      </svg>
      {showPercentage && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: `${size / 4}px`,
            fontWeight: '600',
            color: '#374151',
          }}
        >
          {Math.round(progress)}%
        </div>
      )}
    </div>
  );
};

/**
 * Full page loading overlay
 */
export const LoadingOverlay: React.FC<{
  message?: string;
  progress?: number;
  showProgress?: boolean;
}> = ({
  message = 'Loading...',
  progress,
  showProgress = false,
}) => {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        zIndex: 9999,
        gap: '16px',
      }}
    >
      <LoadingSpinner size={48} color="#3b82f6" />
      {message && (
        <span style={{ color: '#6b7280', fontSize: '0.875rem' }}>
          {message}
        </span>
      )}
      {showProgress && progress !== undefined && (
        <div style={{ width: '200px' }}>
          <div
            style={{
              height: '4px',
              backgroundColor: '#e5e7eb',
              borderRadius: '2px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${progress}%`,
                backgroundColor: '#3b82f6',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
          <span
            style={{
              display: 'block',
              textAlign: 'center',
              marginTop: '4px',
              fontSize: '0.75rem',
              color: '#9ca3af',
            }}
          >
            {Math.round(progress)}%
          </span>
        </div>
      )}
    </div>
  );
};

/**
 * Processing indicator with text
 */
export const ProcessingIndicator: React.FC<{
  message?: string;
  subMessage?: string;
}> = ({
  message = 'Processing...',
  subMessage,
}) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px',
      }}
    >
      <LoadingRing size={40} speed={0.8} />
      <div style={{ textAlign: 'center' }}>
        <div style={{ color: '#374151', fontWeight: '500' }}>{message}</div>
        {subMessage && (
          <div style={{ color: '#9ca3af', fontSize: '0.875rem', marginTop: '4px' }}>
            {subMessage}
          </div>
        )}
      </div>
    </div>
  );
};

export default LoadingSpinner;

