import React, { useRef, useState, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import * as bodyPix from '@tensorflow-models/body-pix';
import '@tensorflow/tfjs';
import { Camera, Upload, RotateCcw, Download, X, Layers, User, Sparkles, Sliders, Share2, Heart, Clock, ImageIcon, Link as LinkIcon, FlipHorizontal, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { toast } from 'sonner';

import { getClothingItems } from '../../services/clothingService';
import { userService } from '../../services/userService';
import { ClothingItem } from '../../types';

// Types
interface Point {
  x: number;
  y: number;
}

interface ClothingPosition {
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

const VirtualTryOn: React.FC = () => {
  const location = useLocation();
  const preSelected = location.state?.selectedItem as ClothingItem | undefined;

  // State
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [model, setModel] = useState<bodyPix.BodyPix | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [inputMethod, setInputMethod] = useState<'camera' | 'upload' | null>(null);
  const [userImage, setUserImage] = useState<string | null>(null);
  const [processedImage, setProcessedImage] = useState<string | null>(null);

  const [allClothingItems, setAllClothingItems] = useState<ClothingItem[]>([]);
  const [selectedClothing, setSelectedClothing] = useState<ClothingItem | null>(preSelected || null);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [loadingClothing, setLoadingClothing] = useState(true);

  const [clothingPosition, setClothingPosition] = useState<ClothingPosition>({ x: 0, y: 0, scale: 1, rotation: 0 });
  const [mirrored, setMirrored] = useState(true);
  const [showOriginal, setShowOriginal] = useState(false);

  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [showFavoriteNotification, setShowFavoriteNotification] = useState(false);

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importedDresses, setImportedDresses] = useState<string[]>([]);


  // Load BodyPix Model
  useEffect(() => {
    const loadModel = async () => {
      try {
        const net = await bodyPix.load({
          architecture: 'MobileNetV1',
          outputStride: 16,
          multiplier: 0.75,
          quantBytes: 2
        });
        setModel(net);
        setIsLoading(false);
      } catch (err) {
        console.error("Failed to load BodyPix model", err);
        toast.error("Failed to load AI model");
        setIsLoading(false);
      }
    };
    loadModel();
  }, []);

  // Fetch Clothing Items
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const items = await getClothingItems();
        setAllClothingItems(items);
      } catch (error) {
        console.error("Error fetching clothing", error);
        toast.error("Failed to load clothing items");
      } finally {
        setLoadingClothing(false);
      }
    };
    fetchItems();
  }, []);

  // Fetch User Favorites
  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        const favIds = await userService.getFavorites();
        setFavoriteIds(favIds);
      } catch (error) {
        console.error("Error fetching favorites", error);
      }
    };
    fetchFavorites();
  }, []);

  // Handle Input Method Selection
  const handleCameraCapture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setUserImage(imageSrc);
      setInputMethod('camera');
    }
  }, [webcamRef]);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserImage(reader.result as string);
        setInputMethod('upload');
        setMirrored(false); // Usually uploads are not mirrored
      };
      reader.readAsDataURL(file);
    }
  };

  // Image Processing Logic
  const processImage = useCallback(async () => {
    if (!model || !userImage || !canvasRef.current) return;

    const img = new Image();
    img.src = userImage;
    img.crossOrigin = 'anonymous';

    img.onload = async () => {
      canvasRef.current!.width = img.width;
      canvasRef.current!.height = img.height;
      const ctx = canvasRef.current!.getContext('2d');
      if (!ctx) return;

      // Draw original image
      if (mirrored) {
        ctx.translate(img.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(img, 0, 0);
      if (mirrored) {
        ctx.setTransform(1, 0, 0, 1, 0, 0); // Reset transform
      }

      if (selectedClothing) {
        // Simple overlay logic for now
        // In a real app, this would use body segmentation to place it correctly
        const clothingImg = new Image();
        clothingImg.src = selectedClothing.image;
        clothingImg.crossOrigin = 'anonymous';

        await new Promise<void>((resolve) => {
          clothingImg.onload = () => resolve();
        });

        // Calculate aspect ratio to fit on torso (simplified)
        // Defaults
        let targetWidth = img.width * 0.5 * clothingPosition.scale;
        let targetHeight = (clothingImg.height / clothingImg.width) * targetWidth;

        let targetX = (img.width - targetWidth) / 2 + (clothingPosition.x / 100 * img.width);
        let targetY = (img.height * 0.3) + (clothingPosition.y / 100 * img.height); // Roughly chest area

        ctx.drawImage(clothingImg, targetX, targetY, targetWidth, targetHeight);
      }

      setProcessedImage(canvasRef.current!.toDataURL('image/png'));
    };
  }, [model, userImage, selectedClothing, clothingPosition, mirrored]);

  useEffect(() => {
    if (userImage) {
      processImage();
    }
  }, [userImage, selectedClothing, clothingPosition, processImage]);


  // Actions
  const handleSelectClothing = (item: ClothingItem) => {
    if (selectedClothing?.id === item.id) {
      setSelectedClothing(null);
    } else {
      setSelectedClothing(item);
      setClothingPosition({ x: 0, y: 0, scale: 1, rotation: 0 }); // Reset position on new item
    }
  };

  const adjustClothing = (type: keyof ClothingPosition, value: number) => {
    setClothingPosition(prev => ({ ...prev, [type]: value }));
  };

  const resetAdjustment = () => {
    setClothingPosition({ x: 0, y: 0, scale: 1, rotation: 0 });
  };

  const saveSnapshot = () => {
    if (processedImage) {
      const link = document.createElement('a');
      link.href = processedImage;
      link.download = `try-on-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Snapshot saved!");
    }
  };

  const saveToHistory = async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      toast.error("Please login to save history");
      return;
    }
    if (!processedImage || !selectedClothing) return;

    try {
      await userService.addToHistory(processedImage, selectedClothing.id.toString());
      toast.success("Saved to Try-On History");
    } catch (error) {
      console.error("Error saving history", error);
      toast.error("Failed to save history");
    }
  };

  const toggleFavorite = async (item: ClothingItem) => {
    if (!item || !item.id) {
      console.error("Invalid item or ID:", item);
      return;
    }

    try {
      const idString = item.id.toString();
      // Optimistic update (optional, but good for UI responsiveness)
      // For now, we'll wait for server response to be sure

      console.log(`[VirtualTryOn] Toggling favorite for: ${idString}`);
      const updatedFavorites = await userService.toggleFavorite(idString);

      if (Array.isArray(updatedFavorites)) {
        setFavoriteIds(updatedFavorites);

        const isNowFav = updatedFavorites.includes(idString);
        if (isNowFav) {
          setShowFavoriteNotification(true);
          setTimeout(() => setShowFavoriteNotification(false), 3000);
        } else {
          toast.success("Removed from favorites");
        }
      } else {
        console.error("Unexpected response format from toggleFavorite:", updatedFavorites);
      }
    } catch (error: any) {
      console.error("Error toggling favorite", error);
      if (error.message === "No authentication token found") {
        toast.error("Please login to save favorites");
      } else {
        toast.error("Failed to update favorite");
      }
    }
  };

  // Import Modal Component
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
                      <FlipHorizontal size={20} />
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
                  <>
                    <button onClick={saveToHistory} disabled={!processedImage} className="p-3 bg-white/80 text-gray-700 rounded-full backdrop-blur-md hover:bg-white transition-all shadow-lg border border-white/40 disabled:opacity-50" title="Save to History">
                      <Clock size={20} />
                    </button>
                    <button onClick={saveSnapshot} disabled={!processedImage} className="p-3 bg-white/80 text-gray-700 rounded-full backdrop-blur-md hover:bg-white transition-all shadow-lg border border-white/40 disabled:opacity-50" title="Download Snapshot">
                      <Camera size={20} />
                    </button>
                  </>
                )}
                {inputMethod && (
                  <button onClick={() => {
                    setUserImage(null); setInputMethod(null); setProcessedImage(null); setSelectedClothing(null);
                  }} className="p-3 bg-white/80 text-red-500 rounded-full backdrop-blur-md hover:bg-white transition-all shadow-lg border border-white/40">
                    <X size={20} />
                  </button>
                )}
              </div>
            </div>

            {/* Canvas / Camera Area */}
            <div className="flex-1 relative bg-gray-50 flex items-center justify-center overflow-hidden">
              {isLoading ? (
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
                  <p className="text-gray-500 animate-pulse">Loading AI Model...</p>
                </div>
              ) : !inputMethod ? (
                <div className="text-center space-y-6 max-w-md px-6">
                  <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Sparkles className="w-10 h-10 text-blue-500" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">Ready to Try On?</h2>
                  <p className="text-gray-500">Choose how you want to start your virtual fitting session.</p>

                  <div className="grid grid-cols-2 gap-4 mt-8">
                    <button onClick={() => setInputMethod('camera')} className="flex flex-col items-center gap-3 p-6 bg-white rounded-2xl border border-gray-100 shadow-xl hover:shadow-2xl hover:border-blue-500 hover:scale-105 transition-all group">
                      <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-blue-600 transition-colors">
                        <Camera className="w-6 h-6 text-blue-600 group-hover:text-white" />
                      </div>
                      <span className="font-semibold text-gray-700">Live Camera</span>
                    </button>
                    <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center gap-3 p-6 bg-white rounded-2xl border border-gray-100 shadow-xl hover:shadow-2xl hover:border-purple-500 hover:scale-105 transition-all group">
                      <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center group-hover:bg-purple-600 transition-colors">
                        <Upload className="w-6 h-6 text-purple-600 group-hover:text-white" />
                      </div>
                      <span className="font-semibold text-gray-700">Upload Photo</span>
                    </button>
                    <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
                  </div>
                </div>
              ) : (
                <div className="relative w-full h-full flex items-center justify-center bg-black">
                  {/* Hidden Camera used for capture */}
                  {inputMethod === 'camera' && !userImage && (
                    <Webcam
                      ref={webcamRef}
                      audio={false}
                      screenshotFormat="image/jpeg"
                      className="absolute inset-0 w-full h-full object-cover"
                      onUserMedia={() => setTimeout(handleCameraCapture, 1000)} // Auto capture after 1s for demo simplicity or use button
                    />
                  )}
                  {/* If we have an image, we show the canvas */}
                  {(userImage || processedImage) && (
                    <>
                      <img
                        src={showOriginal ? userImage! : (processedImage || userImage!)}
                        alt="Try On"
                        className={`max-w-full max-h-full object-contain transition-all duration-300 ${mirrored && !processedImage ? 'scale-x-[-1]' : ''}`}
                      />
                      {/* Hidden canvas for processing */}
                      <canvas ref={canvasRef} className="hidden" />
                    </>
                  )}

                  {/* Capture button for camera mode if not auto */}
                  {inputMethod === 'camera' && !userImage && (
                    <button onClick={handleCameraCapture} className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-white rounded-full p-4 shadow-xl z-30 hover:scale-110 transition">
                      <div className="w-16 h-16 border-4 border-blue-500 rounded-full" />
                    </button>
                  )}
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
                    <button onClick={() => toggleFavorite(selectedClothing)} className={`p-2 rounded-lg transition ${favoriteIds.includes(selectedClothing.id.toString()) ? 'text-pink-500 bg-pink-50' : 'text-gray-400 hover:bg-gray-100'}`}>
                      <Heart size={18} fill={favoriteIds.includes(selectedClothing.id.toString()) ? "currentColor" : "none"} />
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

            {/* Categories */}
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

            <div className="flex-1 bg-white/60 backdrop-blur-xl rounded-2xl p-4 shadow-lg border border-white/50 overflow-y-auto min-h-[400px]">
              {loadingClothing ? (
                <div className="flex items-center justify-center h-full">
                  <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {allClothingItems.filter(i => activeCategory === 'all' || i.category === activeCategory).map(item => (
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

                      {/* Heart Icon for Favourites */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(item);
                        }}
                        className={`absolute top-2 right-2 p-1.5 rounded-full backdrop-blur-md shadow-sm transition-all z-10 ${favoriteIds.includes(item.id.toString())
                          ? 'bg-white/90 text-pink-500 opacity-100'
                          : 'bg-white/60 text-gray-500 opacity-0 group-hover:opacity-100 hover:bg-white hover:text-pink-500'
                          }`}
                        title={favoriteIds.includes(item.id.toString()) ? "Remove from favorites" : "Add to favorites"}
                      >
                        <Heart size={16} fill={favoriteIds.includes(item.id.toString()) ? "currentColor" : "none"} />
                      </button>

                      {/* Selected Indicator */}
                      {selectedClothing?.id === item.id && (
                        <div className="absolute top-2 left-2 bg-blue-500 w-3 h-3 rounded-full shadow-lg ring-2 ring-white" />
                      )}
                    </div>
                  ))}
                  {importedDresses.map((url, idx) => (
                    <div key={`imported-${idx}`} className="group relative aspect-[3/4] rounded-xl overflow-hidden cursor-pointer border-2 border-dashed border-gray-300">
                      <img src={url} alt="Imported" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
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