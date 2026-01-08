import React, { useState, useRef, useCallback, useEffect } from 'react';

/**
 * Image comparison slider props
 */
export interface ImageComparisonSliderProps {
  /** The before/original image */
  beforeImage: string;
  /** The after/processed image */
  afterImage: string;
  /** Alt text for before image */
  beforeAlt?: string;
  /** Alt text for after image */
  afterAlt?: string;
  /** Initial slider position (0-100) */
  initialPosition?: number;
  /** Whether to show labels */
  showLabels?: boolean;
  /** Label for before image */
  beforeLabel?: string;
  /** Label for after image */
  afterLabel?: string;
  /** Whether to show handle */
  showHandle?: boolean;
  /** Handle size */
  handleSize?: number;
  /** Whether to allow keyboard control */
  keyboardControl?: boolean;
  /** Additional CSS classes */
  className?: string;
  /** Custom style overrides */
  style?: React.CSSProperties;
  /** Callback when position changes */
  onPositionChange?: (position: number) => void;
}

/**
 * Image comparison slider component
 * Allows users to compare before/after images with a draggable slider
 */
export const ImageComparisonSlider: React.FC<ImageComparisonSliderProps> = ({
  beforeImage,
  afterImage,
  beforeAlt = 'Before',
  afterAlt = 'After',
  initialPosition = 50,
  showLabels = true,
  beforeLabel = 'Before',
  afterLabel = 'After',
  showHandle = true,
  handleSize = 40,
  keyboardControl = true,
  className = '',
  style,
  onPositionChange,
}) => {
  const [position, setPosition] = useState(initialPosition);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const isTouchDevice = typeof window !== 'undefined' && 'ontouchstart' in window;

  // Handle position change
  const handlePositionChange = useCallback(
    (newPosition: number) => {
      const clampedPosition = Math.min(Math.max(newPosition, 0), 100);
      setPosition(clampedPosition);
      onPositionChange?.(clampedPosition);
    },
    [onPositionChange]
  );

  // Calculate position from mouse/touch event
  const getPositionFromEvent = useCallback(
    (clientX: number) => {
      if (!containerRef.current) return position;
      const rect = containerRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const percentage = (x / rect.width) * 100;
      return Math.min(Math.max(percentage, 0), 100);
    },
    [position]
  );

  // Mouse event handlers
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      setIsDragging(true);
    },
    []
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return;
      const newPosition = getPositionFromEvent(e.clientX);
      handlePositionChange(newPosition);
    },
    [isDragging, getPositionFromEvent, handlePositionChange]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Touch event handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    setIsDragging(true);
  }, []);

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (!isDragging) return;
      const touch = e.touches[0];
      const newPosition = getPositionFromEvent(touch.clientX);
      handlePositionChange(newPosition);
    },
    [isDragging, getPositionFromEvent, handlePositionChange]
  );

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Keyboard event handlers
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!keyboardControl) return;

      const step = 5;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePositionChange(position - step);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handlePositionChange(position + step);
      }
    },
    [keyboardControl, position, handlePositionChange]
  );

  // Add event listeners
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.addEventListener('touchmove', handleTouchMove);
      document.addEventListener('touchend', handleTouchEnd);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  useEffect(() => {
    if (keyboardControl) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [keyboardControl, handleKeyDown]);

  // Handle click on container to jump to position
  const handleContainerClick = useCallback(
    (e: React.MouseEvent) => {
      if (isTouchDevice && !isDragging) {
        const newPosition = getPositionFromEvent(e.clientX);
        handlePositionChange(newPosition);
      }
    },
    [isDragging, isTouchDevice, getPositionFromEvent, handlePositionChange]
  );

  return (
    <div
      ref={containerRef}
      className={`image-comparison-slider ${className}`}
      style={{
        position: 'relative',
        width: '100%',
        overflow: 'hidden',
        borderRadius: '12px',
        cursor: isDragging ? 'grabbing' : 'grab',
        userSelect: 'none',
        ...style,
      }}
      onClick={handleContainerClick}
      role="slider"
      aria-valuenow={position}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Image comparison slider"
      tabIndex={0}
    >
      {/* After image (background) */}
      <img
        src={afterImage}
        alt={afterAlt}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />

      {/* Before image (clipped) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: `${position}%`,
          height: '100%',
          overflow: 'hidden',
          borderRight: showHandle ? 'none' : '2px solid white',
        }}
      >
        <img
          src={beforeImage}
          alt={beforeAlt}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            height: '100%',
            maxWidth: 'none',
            width: containerRef.current?.offsetWidth || '100%',
            objectFit: 'cover',
          }}
        />
      </div>

      {/* Labels */}
      {showLabels && (
        <>
          <div
            style={{
              position: 'absolute',
              top: '12px',
              left: '12px',
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              color: 'white',
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '0.75rem',
              fontWeight: '500',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              pointerEvents: 'none',
            }}
          >
            {beforeLabel}
          </div>
          <div
            style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              backgroundColor: 'rgba(0, 0, 0, 0.6)',
              color: 'white',
              padding: '4px 12px',
              borderRadius: '20px',
              fontSize: '0.75rem',
              fontWeight: '500',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              pointerEvents: 'none',
            }}
          >
            {afterLabel}
          </div>
        </>
      )}

      {/* Slider handle */}
      {showHandle && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: `${position}%`,
            width: '4px',
            height: '100%',
            backgroundColor: 'white',
            transform: 'translateX(-50%)',
            boxShadow: '0 0 10px rgba(0, 0, 0, 0.3)',
            cursor: isDragging ? 'grabbing' : 'grab',
            zIndex: 10,
          }}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: handleSize,
              height: handleSize,
              borderRadius: '50%',
              backgroundColor: 'white',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#374151',
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
              <polyline points="9 18 3 12 9 6" />
              <polyline points="15 6 9 12 15 18" />
              <polyline points="21 6 15 12 21 18" />
            </svg>
          </div>
        </div>
      )}

      {/* Position indicator */}
      <div
        style={{
          position: 'absolute',
          bottom: '12px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          color: 'white',
          padding: '4px 12px',
          borderRadius: '20px',
          fontSize: '0.75rem',
          fontWeight: '500',
          pointerEvents: 'none',
        }}
      >
        {Math.round(position)}%
      </div>
    </div>
  );
};

/**
 * Toggle button for before/after view
 */
export const BeforeAfterToggle: React.FC<{
  value: 'before' | 'after' | 'both';
  onChange: (value: 'before' | 'after' | 'both') => void;
  className?: string;
}> = ({
  value,
  onChange,
  className = '',
}) => {
  return (
    <div
      className={`before-after-toggle ${className}`}
      style={{
        display: 'flex',
        backgroundColor: '#f3f4f6',
        borderRadius: '8px',
        padding: '4px',
        gap: '4px',
      }}
      role="radiogroup"
      aria-label="View mode"
    >
      <button
        onClick={() => onChange('before')}
        style={{
          flex: 1,
          padding: '8px 16px',
          border: 'none',
          borderRadius: '6px',
          fontSize: '0.875rem',
          fontWeight: '500',
          cursor: 'pointer',
          transition: 'all 0.2s',
          backgroundColor: value === 'before' ? 'white' : 'transparent',
          color: value === 'before' ? '#374151' : '#6b7280',
          boxShadow: value === 'before' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
        }}
        role="radio"
        aria-checked={value === 'before'}
      >
        Before
      </button>
      <button
        onClick={() => onChange('both')}
        style={{
          flex: 1,
          padding: '8px 16px',
          border: 'none',
          borderRadius: '6px',
          fontSize: '0.875rem',
          fontWeight: '500',
          cursor: 'pointer',
          transition: 'all 0.2s',
          backgroundColor: value === 'both' ? 'white' : 'transparent',
          color: value === 'both' ? '#374151' : '#6b7280',
          boxShadow: value === 'both' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
        }}
        role="radio"
        aria-checked={value === 'both'}
      >
        Compare
      </button>
      <button
        onClick={() => onChange('after')}
        style={{
          flex: 1,
          padding: '8px 16px',
          border: 'none',
          borderRadius: '6px',
          fontSize: '0.875rem',
          fontWeight: '500',
          cursor: 'pointer',
          transition: 'all 0.2s',
          backgroundColor: value === 'after' ? 'white' : 'transparent',
          color: value === 'after' ? '#374151' : '#6b7280',
          boxShadow: value === 'after' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
        }}
        role="radio"
        aria-checked={value === 'after'}
      >
        After
      </button>
    </div>
  );
};

export default ImageComparisonSlider;

