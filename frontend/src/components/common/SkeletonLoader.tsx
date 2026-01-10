import React from 'react';

interface SkeletonProps {
    width?: string | number;
    height?: string | number;
    borderRadius?: string | number;
    className?: string;
}

const Skeleton: React.FC<SkeletonProps> = ({
    width = '100%',
    height = '1rem',
    borderRadius = '0.25rem',
    className = ''
}) => {
    return (
        <div
            className={`bg-gray-200 animate-pulse ${className}`}
            style={{
                width,
                height,
                borderRadius
            }}
        />
    );
};

export default Skeleton;
