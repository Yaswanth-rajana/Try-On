import React from 'react';
import { Toaster } from 'sonner';

const ToastProvider = () => {
    return (
        <Toaster
            position="top-center"
            richColors
            closeButton
            theme="light"
            toastOptions={{
                style: {
                    background: 'white',
                    border: '1px solid #E5E7EB',
                    color: '#1F2937',
                    borderRadius: '0.75rem',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                },
                className: 'font-inter',
            }}
        />
    );
};

export default ToastProvider;
