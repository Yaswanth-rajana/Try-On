import React, { useState, useRef, useEffect } from 'react';
import Webcam from 'react-webcam';
import * as tf from '@tensorflow/tfjs';
import * as bodyPix from '@tensorflow-models/body-pix';
import { Link, FlipHorizontal as Mirror, Camera, Download, X, ShoppingCart, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

type ClothingItem = {
  id: number;
  name: string;
  category: string;
  image: string;
};

type ClothingPosition = {
  x: number;
  y: number;
  scale: number;
};

const VirtualTryOn = () => {
  // State management
  const [inputMethod, setInputMethod] = useState<'photo' | 'webcam' | null>(null);
  const [userImage, setUserImage] = useState<string | null>(null);
  const [selectedClothing, setSelectedClothing] = useState<ClothingItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [bodySegmentation, setBodySegmentation] = useState<bodyPix.BodyPix | null>(null);
  const [clothingPosition, setClothingPosition] = useState<ClothingPosition>({ x: 0, y: 0, scale: 1 });
  const [mirrored, setMirrored] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [cameraActive, setCameraActive] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importedDresses, setImportedDresses] = useState<string[]>([]);
  const [cartItems, setCartItems] = useState<ClothingItem[]>([]);
  const [showCartNotification, setShowCartNotification] = useState(false);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  
  // Refs and hooks
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  
  // Sample clothing data
  const clothingItems: ClothingItem[] = [
    { id: 1, name: "Classic White Tee", category: "tops", image: "https://m.media-amazon.com/images/I/61-8Lx0QxmL._AC_UY1100_.jpg" },
    { id: 2, name: "Denim Jacket", category: "tops", image: "https://m.media-amazon.com/images/I/71+Q4XQHk5L._AC_UY1100_.jpg" },
    { id: 3, name: "Summer Dress", category: "dresses", image: "https://m.media-amazon.com/images/I/61Qv8+1VJVL._AC_UY1100_.jpg" },
    { id: 4, name: "Black Jeans", category: "bottoms", image: "https://m.media-amazon.com/images/I/71n1Zc2yQLL._AC_UY1100_.jpg" },
    { id: 5, name: "Floral Blouse", category: "tops", image: "https://m.media-amazon.com/images/I/71+Q4XQHk5L._AC_UY1100_.jpg" },
    { id: 6, name: "Maxi Dress", category: "dresses", image: "https://m.media-amazon.com/images/I/71vJ1a+uSGL._AC_UY1100_.jpg" },
    { id: 7, name: "Leather Jacket", category: "tops", image: "https://m.media-amazon.com/images/I/71MUKCXxYkL._AC_UY1100_.jpg" },
    { id: 8, name: "Casual T-Shirt", category: "tops", image: "https://m.media-amazon.com/images/I/61-8Lx0QxmL._AC_UY1100_.jpg" },
    { id: 9, name: "Formal Shirt", category: "tops", image: "https://m.media-amazon.com/images/I/71+Q4XQHk5L._AC_UY1100_.jpg" },
    { id: 10, name: "Skirt", category: "bottoms", image: "https://m.media-amazon.com/images/I/71vJ1a+uSGL._AC_UY1100_.jpg" },
    ...importedDresses.map((url, index) => ({
      id: 1000 + index,
      name: `Imported Dress ${index + 1}`,
      category: "dresses",
      image: url
    }))
  ];

  // Handle dress import
  const handleDressImport = (url: string) => {
    setImportedDresses([...importedDresses, url]);
  };

  // Filter clothing by category
  const filteredClothing = activeCategory === 'all' 
    ? clothingItems 
    : clothingItems.filter(item => item.category === activeCategory);

  // Load BodyPix model
  useEffect(() => {
    const loadModel = async () => {
      setLoading(true);
      try {
        await tf.ready();
        const net = await bodyPix.load({
          architecture: 'MobileNetV1',
          outputStride: 16,
          multiplier: 0.75,
          quantBytes: 2
        });
        setBodySegmentation(net);
      } catch (error) {
        console.error("Failed to load BodyPix model:", error);
      }
      setLoading(false);
    };
    
    loadModel();
    
    return () => {
      if (bodySegmentation) {
        bodySegmentation.dispose();
      }
    };
  }, []);

  // Handle image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setUserImage(event.target.result as string);
          setInputMethod('photo');
          setProcessedImage(null);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Start webcam
  const startWebcam = () => {
    setCameraActive(true);
    setInputMethod('webcam');
    setProcessedImage(null);
  };

  // Stop webcam
  const stopWebcam = () => {
    setCameraActive(false);
    setInputMethod(null);
  };

  // Process image and apply clothing
  const processImage = async () => {
    if (!bodySegmentation || !selectedClothing || !canvasRef.current) return;

    setLoading(true);
    
    try {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw user image
      if (inputMethod === 'photo' && userImage) {
        const img = new Image();
        img.src = userImage;
        await new Promise<void>((resolve) => {
          img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.save();
            if (mirrored) {
              ctx.translate(canvas.width, 0);
              ctx.scale(-1, 1);
            }
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            ctx.restore();
            resolve();
          };
        });
      } else if (inputMethod === 'webcam' && webcamRef.current?.video) {
        const video = webcamRef.current.video;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.save();
        if (mirrored) {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      }
      
      // Perform body segmentation
      const segmentation = await bodySegmentation.segmentPerson(canvas, {
        flipHorizontal: false,
        internalResolution: 'medium',
        segmentationThreshold: 0.7
      });
      
      // Create mask from segmentation
      const mask = bodyPix.toMask(segmentation);
      
      // Draw clothing
      const clothingImg = new Image();
      clothingImg.crossOrigin = "anonymous";
      clothingImg.src = selectedClothing.image;
      await new Promise<void>((resolve) => {
        clothingImg.onload = () => {
          const centerX = canvas.width / 2 + clothingPosition.x;
          const centerY = canvas.height / 3 + clothingPosition.y;
          const scaledWidth = clothingImg.width * clothingPosition.scale;
          const scaledHeight = clothingImg.height * clothingPosition.scale;
          
          ctx.save();
          ctx.putImageData(mask, 0, 0);
          ctx.globalCompositeOperation = 'source-in';
          
          if (mirrored) {
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
          }
          ctx.drawImage(
            clothingImg,
            centerX - scaledWidth/2,
            centerY - scaledHeight/2,
            scaledWidth,
            scaledHeight
          );
          
          ctx.restore();
          
          // Save the processed image
          setProcessedImage(canvas.toDataURL('image/png'));
          resolve();
        };
      });
    } catch (error) {
      console.error("Error processing image:", error);
    }
    
    setLoading(false);
  };

  // Handle clothing selection
  const handleSelectClothing = (item: ClothingItem) => {
    setSelectedClothing(item);
    if (inputMethod) {
      processImage();
    }
  };

  // Save snapshot
  const saveSnapshot = () => {
    if (!canvasRef.current) return;
    
    // Create a temporary canvas to combine everything
    const tempCanvas = document.createElement('canvas');
    const tempCtx = tempCanvas.getContext('2d');
    if (!tempCtx || !canvasRef.current) return;
    
    // Set dimensions
    tempCanvas.width = canvasRef.current.width;
    tempCanvas.height = canvasRef.current.height;
    
    // Draw the original image (user image or webcam)
    if (inputMethod === 'photo' && userImage) {
      const img = new Image();
      img.src = userImage;
      tempCtx.save();
      if (mirrored) {
        tempCtx.translate(tempCanvas.width, 0);
        tempCtx.scale(-1, 1);
      }
      tempCtx.drawImage(img, 0, 0, tempCanvas.width, tempCanvas.height);
      tempCtx.restore();
    } else if (inputMethod === 'webcam' && webcamRef.current?.video) {
      const video = webcamRef.current.video;
      tempCtx.save();
      if (mirrored) {
        tempCtx.translate(tempCanvas.width, 0);
        tempCtx.scale(-1, 1);
      }
      tempCtx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height);
      tempCtx.restore();
    }
    
    // Draw the processed clothing on top
    if (processedImage) {
      const processedImg = new Image();
      processedImg.src = processedImage;
      tempCtx.drawImage(processedImg, 0, 0, tempCanvas.width, tempCanvas.height);
    }
    
    // Save the combined image
    const link = document.createElement('a');
    link.download = 'virtual-try-on.png';
    link.href = tempCanvas.toDataURL('image/png');
    link.click();
  };

  // Adjust clothing position and reprocess
  const adjustClothing = (axis: keyof ClothingPosition, value: number) => {
    setClothingPosition(prev => ({
      ...prev,
      [axis]: value
    }));
    if (selectedClothing && inputMethod) {
      processImage();
    }
  };

  // Toggle mirror effect
  const toggleMirror = () => {
    setMirrored(!mirrored);
    if (selectedClothing && inputMethod) {
      processImage();
    }
  };

  // Add to cart
  const addToCart = () => {
    if (!selectedClothing) return;
    
    setCartItems([...cartItems, selectedClothing]);
    setShowCartNotification(true);
    
    setTimeout(() => {
      setShowCartNotification(false);
    }, 3000);
  };

  // DressImportModal component
  const DressImportModal = ({ 
    isOpen, 
    onClose, 
    onImport 
  }: { 
    isOpen: boolean; 
    onClose: () => void; 
    onImport: (url: string) => void 
  }) => {
    const [url, setUrl] = useState('');
  
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (url) {
        onImport(url);
        setUrl('');
        onClose();
      }
    };
  
    if (!isOpen) return null;
  
    return (
      
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      >
        <motion.div 
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl"
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Import Dress from URL</h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X size={24} />
            </button>
          </div>
          <form onSubmit={handleSubmit}>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Enter image URL (e.g., https://example.com/dress.jpg)"
              className="w-full p-3 border border-gray-300 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
            <div className="flex justify-end gap-3">
              <motion.button
                type="button"
                onClick={onClose}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-5 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </motion.button>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-5 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-colors"
              >
                Import
              </motion.button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-50 to-purple-50 bg-fixed">
      {/* Cart Notification */}
      <AnimatePresence>
        {showCartNotification && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed bottom-5 right-5 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 flex items-center gap-2"
          >
            <ShoppingCart size={18} />
            Added to cart!
          </motion.div>
        )}
      </AnimatePresence>
      
      <div className="max-w-7xl mx-auto p-5 font-sans">
        {/* Header */}
        <motion.header 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-center mb-8"
        >
          <h1 className="text-5xl font-bold text-gray-800 mb-3 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
            Virtual Fitting Room
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            See how our clothes look on you before buying. Upload a photo or use your webcam to try items instantly.
          </p>
        </motion.header>
        
        {/* Main Content */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Preview Section */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex-1 bg-white rounded-2xl p-6 relative min-h-[500px] shadow-lg overflow-hidden"
          >
            {loading && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center text-white text-xl z-10 rounded-2xl">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  className="w-12 h-12 border-4 border-t-blue-500 border-r-transparent border-b-transparent border-l-transparent rounded-full"
                />
              </div>
            )}
            
            {!inputMethod ? (
              <div className="flex flex-col gap-5 justify-center items-center h-full">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-8 py-4 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-xl text-lg font-medium shadow-md hover:shadow-lg transition-all"
                >
                  Upload Photo
                </motion.button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />
                
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={startWebcam}
                  className="px-8 py-4 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-xl text-lg font-medium shadow-md hover:shadow-lg transition-all"
                >
                  Use Webcam
                </motion.button>
              </div>
            ) : (
              <div className="relative" ref={previewRef}>
                {inputMethod === 'webcam' && (
                  <Webcam
                    ref={webcamRef}
                    mirrored={mirrored}
                    screenshotFormat="image/jpeg"
                    className="w-full rounded-xl shadow-md"
                    videoConstraints={{ 
                      facingMode: 'user',
                      width: { ideal: 1280 },
                      height: { ideal: 720 }
                    }}
                  />
                )}
                
                {inputMethod === 'photo' && userImage && (
                  <img 
                    src={userImage} 
                    alt="User uploaded" 
                    className={`w-full rounded-xl shadow-md ${mirrored ? 'transform -scale-x-100' : ''}`}
                  />
                )}
                
                <canvas 
                  ref={canvasRef} 
                  className="absolute top-0 left-0 w-full h-full rounded-xl pointer-events-none" 
                  style={{ display: processedImage ? 'none' : 'block' }}
                />
                
                {processedImage && (
                  <img 
                    src={processedImage} 
                    alt="Processed result" 
                    className="absolute top-0 left-0 w-full h-full rounded-xl pointer-events-none"
                  />
                )}
                
                <div className="flex flex-wrap gap-3 mt-4">
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={toggleMirror} 
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 shadow-sm"
                  >
                    <Mirror className="w-5 h-5" />
                    {mirrored ? 'Unmirror' : 'Mirror'}
                  </motion.button>
                  
                  {inputMethod === 'webcam' && (
                    <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={stopWebcam} 
                      className="px-5 py-2.5 bg-red-500 text-white rounded-xl hover:bg-red-600 transition shadow-sm"
                    >
                      Stop Camera
                    </motion.button>
                  )}
                  
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={processImage} 
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 transition shadow-sm disabled:opacity-50"
                    disabled={!selectedClothing}
                  >
                    Apply Clothing
                  </motion.button>
                  
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={saveSnapshot} 
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 text-white hover:from-blue-600 hover:to-indigo-600 transition shadow-sm disabled:opacity-50"
                    disabled={!processedImage}
                  >
                    <Camera className="w-5 h-5" />
                    Save Snapshot
                  </motion.button>
                </div>
              </div>
            )}
          </motion.div>
          
          {/* Clothing Selector */}
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
        className="w-full lg:w-96 bg-white rounded-2xl shadow-lg p-6"
      >
        {/* Cart Preview */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-800">Wardrobe</h2>
          <div className="relative">
            <button 
              onClick={() => navigate('/cart', { state: { cartItems } })} 
              className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition"
            >
              <ShoppingCart className="text-gray-700" />
            </button>
            {cartItems.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {cartItems.length}
              </span>
            )}
          </div>
        </div>
            
            {/* Import Dresses Section */}
            <motion.div 
              whileHover={{ y: -2 }}
              className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-100 shadow-sm"
            >
              <h3 className="text-lg font-semibold flex items-center gap-2 mb-3">
                <Link className="text-blue-500" />
                Import Dresses
              </h3>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setImportModalOpen(true)}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 text-white py-2.5 rounded-lg hover:shadow-md transition-all shadow-sm"
              >
                Import from Web
              </motion.button>
              
              {importedDresses.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Imported Dresses</h4>
                  <div className="grid grid-cols-3 gap-2">
                    {importedDresses.map((dress, index) => (
                      <motion.button
                        key={index}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleSelectClothing({
                          id: 1000 + index,
                          name: `Imported Dress ${index + 1}`,
                          category: "dresses",
                          image: dress
                        })}
                        className="aspect-square overflow-hidden rounded-lg border border-gray-200 hover:border-blue-300 shadow-sm"
                      >
                        <img
                          src={dress}
                          alt={`Imported dress ${index}`}
                          className="w-full h-full object-cover hover:scale-105 transition-transform"
                        />
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>

            {/* Category Tabs */}
            <div className="flex border-b mb-4 overflow-x-auto">
              {['all', 'tops', 'dresses', 'bottoms'].map(category => (
                <motion.button 
                  key={category}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveCategory(category)}
                  className={`px-4 py-2 capitalize ${activeCategory === category ? 'border-b-2 border-blue-500 text-blue-600 font-medium' : 'text-gray-600'}`}
                >
                  {category}
                </motion.button>
              ))}
            </div>
            
            {/* Clothing Grid */}
            <div className="grid grid-cols-2 gap-3 mb-6 max-h-96 overflow-y-auto p-1">
              {filteredClothing.map(item => (
                <motion.div 
                  key={item.id}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className={`border rounded-xl p-2 cursor-pointer transition ${selectedClothing?.id === item.id ? 'ring-2 ring-blue-500 bg-blue-50 shadow-md' : 'hover:bg-gray-50 shadow-sm'}`}
                  onClick={() => handleSelectClothing(item)}
                >
                  <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-2">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-sm font-medium text-center text-gray-800">{item.name}</p>
                  <p className="text-xs text-center text-gray-500 capitalize">{item.category}</p>
                </motion.div>
              ))}
            </div>
            
            {/* Clothing Adjustments */}
            {selectedClothing && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="border-t pt-4 overflow-hidden"
              >
                <h3 className="text-lg font-semibold mb-3">Adjust Fit</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Horizontal Position</label>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      value={clothingPosition.x}
                      onChange={(e) => adjustClothing('x', parseInt(e.target.value))}
                      className="w-full accent-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Vertical Position</label>
                    <input
                      type="range"
                      min="-100"
                      max="100"
                      value={clothingPosition.y}
                      onChange={(e) => adjustClothing('y', parseInt(e.target.value))}
                      className="w-full accent-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Scale</label>
                    <input
                      type="range"
                      min="0.5"
                      max="1.5"
                      step="0.1"
                      value={clothingPosition.scale}
                      onChange={(e) => adjustClothing('scale', parseFloat(e.target.value))}
                      className="w-full accent-blue-500"
                    />
                  </div>
                  
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={addToCart}
                    className="w-full py-3 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-xl hover:shadow-md transition-all shadow-sm mt-4 flex items-center justify-center gap-2"
                  >
                    <ShoppingCart size={18} />
                    Add to Cart
                  </motion.button>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
        <div className="relative">
  {/* <button className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition">
    <ShoppingCart className="text-gray-700" />
  </button> */}
  {cartItems.length > 0 && (
    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
      {cartItems.length}
    </span>
  )}
</div>
        {/* Footer */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-sm text-gray-500 mt-8 mb-4"
        >
          <p>Note: This virtual try-on uses AI estimation and may not perfectly represent fit.</p>
          <p className="mt-1">© {new Date().getFullYear()} Virtual Fitting Room. All rights reserved.</p>
        </motion.div>

        {/* Dress Import Modal */}
        <DressImportModal
          isOpen={importModalOpen}
          onClose={() => setImportModalOpen(false)}
          onImport={handleDressImport}
        />
      </div>
    </div>
  );
};

export default VirtualTryOn;