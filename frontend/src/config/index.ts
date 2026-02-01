const getBaseUrl = () => {
    const url = process.env.REACT_APP_API_BASE_URL ||
        (process.env.NODE_ENV === 'production'
            ? 'https://api.yourdomain.com'
            : 'http://localhost:5001');

    // Remove trailing slash and /api suffix to prevent double concatenation
    return url.replace(/\/$/, '').replace(/\/api$/, '');
};

export const API_BASE_URL = getBaseUrl();

export const IS_PRODUCTION = process.env.NODE_ENV === 'production';
