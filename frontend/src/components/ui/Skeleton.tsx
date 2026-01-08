import React from 'react';

/**
 * Skeleton loader props
 */
export interface SkeletonProps {
  /** The variant of the skeleton */
  variant?: 'text' | 'circular' | 'rectangular' | 'avatar';
  /** The width of the skeleton */
  width?: number | string;
  /** The height of the skeleton */
  height?: number | string;
  /** Border radius for rectangular/circular variants */
  radius?: number | string;
  /** Number of lines for text variant */
  lines?: number;
  /** Additional CSS classes */
  className?: string;
  /** Animation speed in seconds */
  animationSpeed?: number;
  /** Custom style overrides */
  style?: React.CSSProperties;
}

/**
 * Text skeleton component
 */
export const SkeletonText: React.FC<{
  lines?: number;
  width?: string | number;
  className?: string;
  animationSpeed?: number;
}> = ({
  lines = 3,
  width = '100%',
  className = '',
  animationSpeed = 1.5,
}) => {
  const skeletonClass = `skeleton skeleton-text ${className}`;

  return (
    <div className={skeletonClass} style={{ width }}>
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className="skeleton-line"
          style={{
            height: '0.875rem',
            marginBottom: index < lines - 1 ? '0.5rem' : 0,
            width:
              index === lines - 1 ? '60%' : '100%',
            animationDelay: `${index * 0.1}s`,
          }}
        />
      ))}
      <style>{`
        .skeleton-text {
          animation: shimmer ${animationSpeed}s infinite linear;
          background: linear-gradient(
            90deg,
            #f0f0f0 0%,
            #e0e0e0 50%,
            #f0f0f0 100%
          );
          background-size: 200% 100%;
        }
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
};

/**
 * Circular skeleton component
 */
export const SkeletonCircular: React.FC<{
  size?: number;
  className?: string;
  animationSpeed?: number;
}> = ({
  size = 40,
  className = '',
  animationSpeed = 1.5,
}) => {
  return (
    <div
      className={`skeleton skeleton-circular ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        animation: `shimmer ${animationSpeed}s infinite linear`,
        background: 'linear-gradient(90deg, #f0f0f0 0%, #e0e0e0 50%, #f0f0f0 100%)',
        backgroundSize: '200% 100%',
      }}
    />
  );
};

/**
 * Rectangular skeleton component
 */
export const SkeletonRectangular: React.FC<{
  width?: number | string;
  height?: number | string;
  radius?: number | string;
  className?: string;
  animationSpeed?: number;
}> = ({
  width = '100%',
  height = 100,
  radius = 8,
  className = '',
  animationSpeed = 1.5,
}) => {
  return (
    <div
      className={`skeleton skeleton-rectangular ${className}`}
      style={{
        width,
        height,
        borderRadius: radius,
        animation: `shimmer ${animationSpeed}s infinite linear`,
        background: 'linear-gradient(90deg, #f0f0f0 0%, #e0e0e0 50%, #f0f0f0 100%)',
        backgroundSize: '200% 100%',
      }}
    />
  );
};

/**
 * Avatar skeleton component
 */
export const SkeletonAvatar: React.FC<{
  size?: number;
  className?: string;
  animationSpeed?: number;
}> = ({
  size = 48,
  className = '',
  animationSpeed = 1.5,
}) => {
  return (
    <div
      className={`skeleton skeleton-avatar ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        animation: `shimmer ${animationSpeed}s infinite linear`,
        background: 'linear-gradient(90deg, #f0f0f0 0%, #e0e0e0 50%, #f0f0f0 100%)',
        backgroundSize: '200% 100%',
      }}
    />
  );
};

/**
 * Card skeleton for product/clothing items
 */
export const SkeletonCard: React.FC<{
  className?: string;
  animationSpeed?: number;
}> = ({
  className = '',
  animationSpeed = 1.5,
}) => {
  return (
    <div
      className={`skeleton skeleton-card ${className}`}
      style={{
        borderRadius: '12px',
        overflow: 'hidden',
        animation: `shimmer ${animationSpeed}s infinite linear`,
        background: 'linear-gradient(90deg, #f0f0f0 0%, #e0e0e0 50%, #f0f0f0 100%)',
        backgroundSize: '200% 100%',
      }}
    >
      <div
        style={{
          aspectRatio: '1',
          width: '100%',
        }}
      />
      <div style={{ padding: '12px' }}>
        <div
          style={{
            height: '16px',
            width: '70%',
            marginBottom: '8px',
            borderRadius: '4px',
            backgroundColor: 'rgba(0,0,0,0.05)',
          }}
        />
        <div
          style={{
            height: '12px',
            width: '40%',
            borderRadius: '4px',
            backgroundColor: 'rgba(0,0,0,0.05)',
          }}
        />
      </div>
    </div>
  );
};

/**
 * Image skeleton for upload/preview areas
 */
export const SkeletonImage: React.FC<{
  width?: string | number;
  height?: number | string;
  className?: string;
  animationSpeed?: number;
}> = ({
  width = '100%',
  height = 300,
  className = '',
  animationSpeed = 1.5,
}) => {
  return (
    <div
      className={`skeleton skeleton-image ${className}`}
      style={{
        width,
        height,
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        animation: `shimmer ${animationSpeed}s infinite linear`,
        background: 'linear-gradient(90deg, #f0f0f0 0%, #e0e0e0 50%, #f0f0f0 100%)',
        backgroundSize: '200% 100%',
      }}
    >
      <svg
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#9ca3af"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ opacity: 0.5 }}
      >
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
      </svg>
    </div>
  );
};

/**
 * Button skeleton
 */
export const SkeletonButton: React.FC<{
  width?: number | string;
  height?: number;
  className?: string;
  animationSpeed?: number;
}> = ({
  width = 120,
  height = 40,
  className = '',
  animationSpeed = 1.5,
}) => {
  return (
    <div
      className={`skeleton skeleton-button ${className}`}
      style={{
        width,
        height,
        borderRadius: '8px',
        animation: `shimmer ${animationSpeed}s infinite linear`,
        background: 'linear-gradient(90deg, #f0f0f0 0%, #e0e0e0 50%, #f0f0f0 100%)',
        backgroundSize: '200% 100%',
      }}
    />
  );
};

/**
 * Main Skeleton component with all variants
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'text',
  width,
  height,
  radius,
  lines,
  className = '',
  animationSpeed = 1.5,
  style,
}) => {
  const commonProps = {
    className,
    animationSpeed,
  };

  switch (variant) {
    case 'circular':
      return (
        <SkeletonCircular
          size={typeof height === 'number' ? height : 40}
          {...commonProps}
        />
      );
    case 'rectangular':
      return (
        <SkeletonRectangular
          width={width}
          height={height}
          radius={radius}
          {...commonProps}
        />
      );
    case 'avatar':
      return (
        <SkeletonAvatar
          size={typeof height === 'number' ? height : 48}
          {...commonProps}
        />
      );
    case 'text':
      return (
        <SkeletonText
          lines={lines}
          width={width}
          {...commonProps}
        />
      );
    default:
      return <SkeletonText lines={lines} width={width} {...commonProps} />;
  }
};

/**
 * Grid of skeleton cards for loading states
 */
export const SkeletonGrid: React.FC<{
  count?: number;
  columns?: number;
  className?: string;
  animationSpeed?: number;
}> = ({
  count = 6,
  columns = 3,
  className = '',
  animationSpeed = 1.5,
}) => {
  return (
    <div
      className={`skeleton-grid ${className}`}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, 1fr)`,
        gap: '16px',
      }}
    >
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard
          key={index}
          animationSpeed={animationSpeed}
        />
      ))}
    </div>
  );
};

export default Skeleton;

