import React, { useState, useRef, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import * as tf from '@tensorflow/tfjs';
import * as bodyPix from '@tensorflow-models/body-pix';
import {
  Link as LinkIcon,
  FlipHorizontal as Mirror,
  Camera,
  X,
  Heart,
  RotateCcw,
  Sliders,
  Upload,
  Eye,
  Image as ImageIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ClothingItem, ClothingPosition } from '../../types';

// State management
const VirtualTryOn = () => {
  const [inputMethod, setInputMethod] = useState<'photo' | 'webcam' | null>(null);
  const [userImage, setUserImage] = useState<string | null>(null);
  const [selectedClothing, setSelectedClothing] = useState<ClothingItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [bodySegmentation, setBodySegmentation] = useState<bodyPix.BodyPix | null>(null);
  const [clothingPosition, setClothingPosition] = useState<ClothingPosition>({ x: 0, y: 0, scale: 1 });
  const [mirrored, setMirrored] = useState(false);
  const [activeCategory, setActiveCategory] = useState('all');
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importedDresses, setImportedDresses] = useState<string[]>([]);
  const [favoriteItems, setFavoriteItems] = useState<ClothingItem[]>([]);
  const [showFavoriteNotification, setShowFavoriteNotification] = useState(false);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [showOriginal, setShowOriginal] = useState(false); // New: For Compare Mode

  // Refs and hooks
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sample clothing data (Same as before)
  const clothingItems: ClothingItem[] = [
    { id: 1, name: "Polo T-Shirt", category: "tops", image: "/images/polo.webp" },
    { id: 2, name: "Casual Shirt", category: "tops", image: "/images/shirt.jpg" },
    { id: 3, name: "Track Pant", category: "bottoms", image: "/images/trackPant.jpg" },
    { id: 4, name: "Jeans", category: "bottoms", image: "/images/jeans.jpg" },
    { id: 5, name: "Dress", category: "dresses", image: "/images/dress.jpg" },
    { id: 6, name: "Dress", category: "dresses", image: "/images/dress1.jpg" },
    { id: 7, name: "Sweat Shirt", category: "tops", image: "/images/sweatShirt.jpg" },
    { id: 8, name: "Casual T-Shirt", category: "tops", image: "/images/tshirt.avif" },
    { id: 9, name: "Kurti", category: "tops", image: "/images/kurti.jpg" },
    { id: 10, name: "Salwar", category: "dresses", image: "/images/salwar.jpg" },
    ...importedDresses.map((url, index) => ({
      id: 1000 + index,
      name: `Imported Dress ${index + 1}`,
      category: "dresses",
      image: url
    }))
  ];

  // Load BodyPix model
  useEffect(() => {
    let net: bodyPix.BodyPix | null = null;
    const loadModel = async () => {
      setLoading(true);
      try {
        await tf.ready();
        net = await bodyPix.load({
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
      if (net) {
        net.dispose();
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
          setSelectedClothing(null);
          setClothingPosition({ x: 0, y: 0, scale: 1 });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Process image
  const processImage = useCallback(async () => {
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
            if (showOriginal) {
              ctx.filter = 'grayscale(100%) blur(5px)'; // Visual indicator for "Before" mode if executed here, but we usually hide canvas for "Before"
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

      if (!showOriginal) {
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
              centerX - scaledWidth / 2,
              centerY - scaledHeight / 2,
              scaledWidth,
              scaledHeight
            );

            ctx.restore();

            // Save the processed image for preview
            setProcessedImage(canvas.toDataURL('image/png'));
            resolve();
          };
        });
      }
    } catch (error) {
      console.error("Error processing image:", error);
    }

    setLoading(false);
  }, [bodySegmentation, selectedClothing, inputMethod, userImage, mirrored, showOriginal, clothingPosition]);

  // Re-process when dependencies change
  useEffect(() => {
    if (selectedClothing && inputMethod) {
      // Debounce could be applied here if needed, but for now direct call on state change
      // Use a timeout to prevent rapid-fire bodypix calls during slider drag? 
      // For now, let's just run it. If performance issues, we add debounce.
      const timer = setTimeout(() => {
        processImage();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [selectedClothing, inputMethod, processImage]);


  // Handle clothing selection
  const handleSelectClothing = (item: ClothingItem) => {
    if (selectedClothing?.id === item.id) {
      setSelectedClothing(null);
      setProcessedImage(null);
    } else {
      setSelectedClothing(item);
    }
  };

  const adjustClothing = (axis: keyof ClothingPosition, value: number) => {
    setClothingPosition(prev => ({ ...prev, [axis]: value }));
  };

  const resetAdjustment = () => {
    setClothingPosition({ x: 0, y: 0, scale: 1 });
  };

  const saveSnapshot = () => {
    if (!processedImage) return;
    const link = document.createElement('a');
    link.download = 'virtual-try-on-snapshot.png';
    link.href = processedImage;
    link.click();
  };

  // Add to favorites
  const addToFavorites = () => {
    if (!selectedClothing) return;

    if (!favoriteItems.some(item => item.id === selectedClothing.id)) {
      setFavoriteItems([...favoriteItems, selectedClothing]);
      setShowFavoriteNotification(true);
      setTimeout(() => setShowFavoriteNotification(false), 3000);
    }
  };


  // --- Subcomponents ---

  const DressImportModal = ({ isOpen, onClose, onImport }: { isOpen: boolean; onClose: () => void; onImport: (url: string) => void }) => {
    const [url, setUrl] = useState('');
    if (!isOpen) return null;
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800">Import Dress</h2>
            <button onClick={onClose}><X className="text-gray-400 hover:text-gray-600" /></button>
          </div>
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Image URL..."
            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl mb-6 focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="px-5 py-2.5 rounded-xl text-gray-500 hover:bg-gray-100 transition">Cancel</button>
            <button onClick={() => { if (url) { onImport(url); setUrl(''); onClose(); } }} className="px-5 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition shadow-lg shadow-blue-200">Import</button>
          </div>
        </motion.div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] overflow-x-hidden font-sans">
      {/* Dynamic Background */}
      <div className="fixed inset-0 z-0 opacity-40 pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-purple-300 blur-[80px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] rounded-full bg-blue-300 blur-[80px] animate-pulse delay-1000" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 max-w-[1600px] mx-auto p-4 lg:p-6 h-[calc(100vh-80px)] flex flex-col items-center">

        {/* Header - Compact */}
        <header className="w-fullflex flex-col items-center text-center mb-6">
          <h1 className="text-3xl lg:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600">
            Virtual Fitting Room
          </h1>
        </header>

        <div className="flex flex-col lg:flex-row gap-6 w-full h-full max-h-[900px]">

          {/* LEFT: Preview Area */}
          <motion.div
            className="flex-1 bg-white/40 backdrop-blur-xl border border-white/50 rounded-3xl shadow-2xl relative overflow-hidden flex flex-col"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            {/* Toolbar - Top */}
            <div className="absolute top-4 left-4 right-4 z-20 flex justify-between items-start pointer-events-none">
              <div className="flex gap-2 pointer-events-auto">
                {inputMethod && (
                  <>
                    <button onClick={() => setMirrored(!mirrored)} className={`p-3 rounded-full backdrop-blur-md transition-all shadow-lg border border-white/40 ${mirrored ? 'bg-blue-500 text-white' : 'bg-white/80 text-gray-700 hover:bg-white'}`}>
                      <Mirror size={20} />
                    </button>
                    <button
                      onMouseDown={() => setShowOriginal(true)}
                      onMouseUp={() => setShowOriginal(false)}
                      onMouseLeave={() => setShowOriginal(false)}
                      className="p-3 bg-white/80 text-gray-700 rounded-full backdrop-blur-md hover:bg-white transition-all shadow-lg border border-white/40 active:scale-95"
                      title="Hold to compare"
                    >
                      <Eye size={20} />
                    </button>
                  </>
                )}
              </div>

              <div className="flex gap-2 pointer-events-auto">
                {inputMethod && (
                  <button onClick={saveSnapshot} disabled={!processedImage} className="p-3 bg-white/80 text-gray-700 rounded-full backdrop-blur-md hover:bg-white transition-all shadow-lg border border-white/40 disabled:opacity-50">
                    <Camera size={20} />
                  </button>
                )}
                <button onClick={() => {
                  setUserImage(null); setInputMethod(null); setProcessedImage(null); setSelectedClothing(null);
                }} className="p-3 bg-white/80 text-red-500 rounded-full backdrop-blur-md hover:bg-white transition-all shadow-lg border border-white/40">
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Main Canvas / Image Area */}
            <div className="flex-1 relative flex items-center justify-center bg-gray-50/50">
              {loading && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/60 backdrop-blur-sm">
                  <div className="flex flex-col items-center">
                    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-2" />
                    <p className="text-sm font-medium text-gray-600">Processing AI...</p>
                  </div>
                </div>
              )}

              {/* Empty State */}
              {!inputMethod && (
                <div className="text-center p-10">
                  <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-500">
                    <ImageIcon size={40} />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">Start your styling session</h2>
                  <p className="text-gray-500 mb-8 max-w-sm mx-auto">Upload a photo to see how our collection looks on you instantly.</p>

                  <div className="flex gap-4 justify-center">
                    <button onClick={() => fileInputRef.current?.click()} className="px-8 py-4 bg-gray-900 text-white rounded-2xl font-medium hover:scale-105 transition-transform shadow-xl flex items-center gap-3">
                      <Upload size={20} />
                      Upload Photo
                    </button>
                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </div>
                </div>
              )}

              {/* Content */}
              {inputMethod && (
                <div className="relative w-full h-full flex items-center justify-center p-4">
                  {/* Base Layer (Webcam or Image) */}
                  <div className={`relative max-h-full max-w-full rounded-2xl overflow-hidden shadow-sm transition-all duration-300 ${mirrored ? '-scale-x-100' : ''}`}>
                    {inputMethod === 'photo' && userImage && (
                      <img src={userImage} alt="Base" className="max-h-[70vh] object-contain" />
                    )}
                    {/* Canvas Layer (The Trial Result) */}
                    <canvas
                      ref={canvasRef}
                      className={`absolute inset-0 w-full h-full object-contain pointer-events-none transition-opacity duration-200 ${showOriginal ? 'opacity-0' : 'opacity-100'}`}
                    />
                    {/* Separate Image tag for processed result if we want better clarity or don't want to rely solely on canvas redraws */}
                    {processedImage && !showOriginal && (
                      <img src={processedImage} alt="TryOn" className="absolute inset-0 w-full h-full object-contain pointer-events-none" />
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Adjustments Panel (Floating Bottom) */}
            {selectedClothing && inputMethod && (
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-md bg-white/90 backdrop-blur-xl rounded-2xl border border-white/50 shadow-2xl p-4 z-30 transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-700 flex items-center gap-2">
                    <Sliders size={18} /> Adjust Fit
                  </h3>
                  <div className="flex gap-2">
                    <button onClick={resetAdjustment} className="p-2 text-gray-500 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition" title="Reset">
                      <RotateCcw size={16} />
                    </button>
                    <button onClick={addToFavorites} className={`p-2 rounded-lg transition ${favoriteItems.some(i => i.id === selectedClothing.id) ? 'text-pink-500 bg-pink-50' : 'text-gray-400 hover:bg-gray-100'}`}>
                      <Heart size={18} fill={favoriteItems.some(i => i.id === selectedClothing.id) ? "currentColor" : "none"} />
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* X Position */}
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-gray-400 w-8">Pos X</span>
                    <input
                      type="range" min="-100" max="100" value={clothingPosition.x}
                      onChange={(e) => adjustClothing('x', parseInt(e.target.value))}
                      className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>
                  {/* Y Position */}
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-gray-400 w-8">Pos Y</span>
                    <input
                      type="range" min="-100" max="100" value={clothingPosition.y}
                      onChange={(e) => adjustClothing('y', parseInt(e.target.value))}
                      className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>
                  {/* Scale */}
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-gray-400 w-8">Size</span>
                    <input
                      type="range" min="0.5" max="1.5" step="0.05" value={clothingPosition.scale}
                      onChange={(e) => adjustClothing('scale', parseFloat(e.target.value))}
                      className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>
                </div>
              </div>
            )}
          </motion.div>

          {/* RIGHT: Wardrobe Area */}
          <motion.div
            className="w-full lg:w-[400px] flex flex-col gap-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            {/* Wardrobe Header */}
            <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-4 shadow-lg border border-white/50 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <span className="bg-blue-100 text-blue-600 p-2 rounded-lg"><ImageIcon size={20} /></span>
                <div>
                  <h3 className="font-bold text-gray-800">Your Wardrobe</h3>
                  <p className="text-xs text-gray-500">{activeCategory === 'all' ? 'All Items' : activeCategory}</p>
                </div>
              </div>
              <button onClick={() => setImportModalOpen(true)} className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl transition">
                <LinkIcon size={20} />
              </button>
            </div>

            {/* Categories (Optional, could be tabs) */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
              {['all', 'tops', 'bottoms', 'dresses'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${activeCategory === cat
                    ? 'bg-gray-800 text-white shadow-md'
                    : 'bg-white/50 text-gray-600 hover:bg-white'
                    }`}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>

            {/* Clothing Grid */}
            <div className="flex-1 bg-white/60 backdrop-blur-xl rounded-2xl p-4 shadow-lg border border-white/50 overflow-y-auto min-h-[400px]">
              <div className="grid grid-cols-2 gap-3">
                {clothingItems.filter(i => activeCategory === 'all' || i.category === activeCategory).map(item => (
                  <div
                    key={item.id}
                    onClick={() => handleSelectClothing(item)}
                    className={`group relative aspect-[3/4] rounded-xl overflow-hidden cursor-pointer transition-all duration-300 border-2 ${selectedClothing?.id === item.id
                      ? 'border-blue-500 shadow-blue-200 shadow-xl scale-[1.02]'
                      : 'border-transparent hover:border-gray-200 hover:shadow-lg'
                      }`}
                  >
                    <div className="absolute inset-0 bg-gray-100">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>

                    {/* Overlay Info */}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-8 opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-white text-sm font-medium truncate">{item.name}</p>
                    </div>

                    {/* Selected Indicator */}
                    {selectedClothing?.id === item.id && (
                      <div className="absolute top-2 right-2 bg-blue-500 w-3 h-3 rounded-full shadow-lg ring-2 ring-white" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

        </div>

        {/* Floating Notifications */}
        <AnimatePresence>
          {showFavoriteNotification && (
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="fixed bottom-8 bg-gray-900 text-white px-6 py-3 rounded-full shadow-2xl z-50 flex items-center gap-3"
            >
              <Heart size={18} className="text-pink-500 fill-pink-500" />
              <span className="font-medium">Added to favorites</span>
            </motion.div>
          )}
        </AnimatePresence>

        <DressImportModal isOpen={importModalOpen} onClose={() => setImportModalOpen(false)} onImport={(url) => setImportedDresses([...importedDresses, url])} />

      </div>
    </div>
  );
};

export default VirtualTryOn;