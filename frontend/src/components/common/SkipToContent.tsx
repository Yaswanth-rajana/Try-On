import React from 'react';

const SkipToContent = () => {
    return (
        <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-50 px-4 py-2 bg-white text-blue-600 font-medium rounded-lg shadow-lg border border-blue-100 transition-transform"
        >
            Skip to content
        </a>
    );
};

export default SkipToContent;
