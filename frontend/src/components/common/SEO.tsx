import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title: string;
    description?: string;
    keywords?: string;
}

const SEO: React.FC<SEOProps> = ({
    title,
    description = "Experience virtual try-on technology with our cutting-edge AI solution.",
    keywords = "virtual try on, AI fashion, clothes fitting, online shopping"
}) => {
    return (
        <Helmet>
            <title>{title} | Virtual Try-On</title>
            <meta name="description" content={description} />
            <meta name="keywords" content={keywords} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:type" content="website" />
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
        </Helmet>
    );
};

export default SEO;
