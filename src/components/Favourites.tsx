import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

// Define types for our data
type Product = {
  id: number;
  name: string;
  image: string;
  category: string;
};

type HeartIconProps = {
  isFavourite: boolean;
  onClick: () => void;
};

// Mock data for products
const mockProducts: Product[] = [
  {
    id: 1,
    name: 'Red Summer Dress',
    image: 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    category: 'Dresses'
  },
  {
    id: 2,
    name: 'Elegant Blue Dress',
    image: 'dress1.jpg',
    category: 'Dresses'
  },
  {
    id: 3,
    name: 'Casual Blue Shirt',
    image: 'shirt.jpg',
    category: 'Dresses'
  },
  {
    id: 4,
    name: 'Classic White Shirt',
    image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    category: 'Tops'
  },
  {
    id: 5,
    name: 'Slim Fit Jeans',
    image: 'jeans.jpg',
    category: 'Bottoms'
  },
  {
    id: 6,
    name: 'Western Dress',
    image: 'dress.jpg',
    category: 'Top'
  },
  {
    id: 7,
    name: 'Salwar',
    image: 'salwar.jpg',
    category: 'Outerwear'
  },
  {
    id: 8,
    name: 'Classic Polo T-Shirt',
    image: 'polo.webp',
    category: 'Footwear'
  },
];

// Heart icon component with animation
const HeartIcon: React.FC<HeartIconProps> = ({ isFavourite, onClick }) => {
  return (
    <motion.button 
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick();
      }}
      initial={false}
      animate={{ scale: isFavourite ? [1, 1.2, 1] : 1 }}
      transition={{ duration: 0.3 }}
      style={{
        cursor: 'pointer',
        fontSize: '24px',
        color: isFavourite ? '#FF3B30' : 'rgba(255,255,255,0.7)',
        position: 'absolute',
        top: '16px',
        right: '16px',
        background: 'rgba(0,0,0,0.2)',
        border: 'none',
        borderRadius: '50%',
        width: '40px',
        height: '40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2,
        backdropFilter: 'blur(4px)'
      }}
      aria-label={isFavourite ? 'Remove from Favourites' : 'Save to Favourites'}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
    >
      {isFavourite ? '♥' : '♡'}
    </motion.button>
  );
};

// Favourites Page component
const Favourites: React.FC = () => {
  const navigate = useNavigate();
  const [favourites, setFavourites] = useState<number[]>([1, 2, 3, 4, 5, 6, 7, 8]);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const toggleFavourite = (productId: number) => {
    const isFavourite = favourites.includes(productId);
    let updatedFavourites: number[];
    
    if (isFavourite) {
      updatedFavourites = favourites.filter(id => id !== productId);
      setToastMessage('Removed from Favourites');
    } else {
      updatedFavourites = [...favourites, productId];
      setToastMessage('Added to Favourites');
    }
    
    setFavourites(updatedFavourites);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
  };

  const handleTryNow = (productId: number) => {
    navigate(`/virtual-try-on`);
  };

  const favouriteProducts = mockProducts.filter(product => favourites.includes(product.id));

  return (
    <div style={{
      maxWidth: '1440px',
      margin: '0 auto',
      padding: '40px 24px',
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 100%)',
      fontFamily: "'Helvetica Neue', Arial, sans-serif",
    }}>
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{
          marginBottom: '48px',
          textAlign: 'center',
        }}
      >
        <h1 style={{ 
          fontSize: '32px',
          fontWeight: 500,
          color: '#333',
          marginBottom: '8px',
          letterSpacing: '0.5px'
        }}>Your Favourites</h1>
        <p style={{
          color: '#666',
          fontSize: '16px',
          margin: 0
        }}>
          {favouriteProducts.length} {favouriteProducts.length === 1 ? 'item' : 'items'} saved
        </p>
      </motion.header>
      
      {favouriteProducts.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: '50vh',
            textAlign: 'center',
          }}
        >
          <motion.div
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 5, -5, 0]
            }}
            transition={{ 
              repeat: Infinity, 
              repeatDelay: 3,
              duration: 2 
            }}
            style={{
              fontSize: '80px',
              marginBottom: '20px',
              color: '#d0d0d0',
            }}
          >
            ♡
          </motion.div>
          <h2 style={{ 
            color: '#555',
            fontSize: '24px',
            fontWeight: 400,
            marginBottom: '8px'
          }}>No favourites yet</h2>
          <p style={{ 
            color: '#888',
            fontSize: '16px',
            maxWidth: '400px',
            lineHeight: '1.5'
          }}>
            Items you save will appear here. Start browsing to discover pieces you love.
          </p>
        </motion.div>
      ) : (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '32px',
          }}
        >
          <AnimatePresence>
            {favouriteProducts.map(product => (
              <motion.article 
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
                  overflow: 'hidden',
                  position: 'relative',
                }}
                whileHover={{ 
                  y: -5,
                  boxShadow: '0 8px 25px rgba(0, 0, 0, 0.12)'
                }}
              >
                <div style={{
                  position: 'relative',
                  paddingTop: '125%',
                  overflow: 'hidden'
                }}>
                  <motion.img 
                    src={product.image} 
                    alt={product.name}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.3 }}
                  />
                  <HeartIcon 
                    isFavourite={favourites.includes(product.id)} 
                    onClick={() => toggleFavourite(product.id)} 
                  />
                  <motion.span 
                    initial={{ opacity: 0.8 }}
                    whileHover={{ opacity: 1 }}
                    style={{
                      position: 'absolute',
                      bottom: '12px',
                      left: '12px',
                      backgroundColor: 'rgba(0, 0, 0, 0.7)',
                      color: 'white',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 500
                    }}
                  >
                    {product.category}
                  </motion.span>
                </div>
                <div style={{ 
                  padding: '20px',
                  borderTop: '1px solid #f0f0f0',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center'
                }}>
                  <h3 style={{ 
                    margin: 0,
                    fontSize: '16px',
                    fontWeight: 500,
                    color: '#333',
                    lineHeight: '1.4',
                    marginBottom: '16px'
                  }}>
                    {product.name}
                  </h3>
                  <motion.button 
                    onClick={() => handleTryNow(product.id)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      backgroundColor: '#333',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 500,
                      letterSpacing: '0.5px',
                    }}
                    whileHover={{ backgroundColor: '#555' }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Try Now
                  </motion.button>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
      
      {/* Toast notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
            style={{
              position: 'fixed',
              bottom: '32px',
              left: '50%',
              transform: 'translateX(-50%)',
              backgroundColor: 'rgba(0, 0, 0, 0.85)',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '30px',
              fontSize: '14px',
              fontWeight: 500,
              zIndex: 1000,
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
            }}
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Favourites;