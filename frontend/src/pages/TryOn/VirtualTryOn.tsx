import React, { useRef, useState, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import * as bodyPix from '@tensorflow-models/body-pix';
import '@tensorflow/tfjs';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { toast } from 'sonner';

import { getClothingItems } from '../../services/clothingService';
import { userService } from '../../services/userService';
import { fetchProxyImage } from '../../services/imageService';
import { ClothingItem } from '../../types';

// Components
import TryOnCanvas from '../../components/try-on/TryOnCanvas';
import WardrobePanel from '../../components/try-on/WardrobePanel';
import ImportModal from '../../components/try-on/ImportModal';

// Types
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
  const [importedDresses, setImportedDresses] = useState<ClothingItem[]>([]);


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

  // Fetch User Wardrobe (Imported Items)
  useEffect(() => {
    const fetchWardrobe = async () => {
      try {
        const wardrobe = await userService.getWardrobe();
        // Map backend objects to ClothingItem format
        const formattedWardrobe: ClothingItem[] = wardrobe.map((item: any) => ({
          id: item._id, // Use backend _id
          name: item.name || 'Imported Item',
          category: item.category || 'imported',
          image: item.image, // Default display image (transparent)
          transparentImageUrl: item.transparentImageUrl,
          originalImageUrl: item.originalImageUrl,
          publicId: item.publicId,
          imageHash: item.imageHash,
          price: '0'
        }));
        setImportedDresses(formattedWardrobe);
      } catch (error) {
        console.error("Error fetching wardrobe", error);
      }
    };
    fetchWardrobe();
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
        const clothingImg = new Image();
        clothingImg.crossOrigin = 'anonymous';

        await new Promise<void>((resolve, reject) => {
          clothingImg.onload = () => resolve();
          clothingImg.onerror = () => {
            // Fallback logic
            if (selectedClothing.originalImageUrl && clothingImg.src !== selectedClothing.originalImageUrl) {
              console.warn("Canvas: Failed to load transparent image, trying original...");
              clothingImg.src = selectedClothing.originalImageUrl;
              // We don't resolve/reject here, we let the new load trigger onload/onerror
            } else {
              console.error("Canvas: Failed to load clothing image.");
              resolve(); // Resolve anyway to avoid hanging, just won't draw
            }
          };
          // Start loading
          clothingImg.src = selectedClothing.image;
        });

        // Calculate aspect ratio to fit on torso (simplified)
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


  const handleImport = async (url: string, name: string, category: string) => {
    try {
      // 1. Use the service to validate and get proxy URL
      const imageData = await fetchProxyImage(url);

      // 2. Persist to backend
      const updatedWardrobe = await userService.addToWardrobe(
        imageData.imageUrl,
        imageData.originalUrl || url,
        name,
        category,
        imageData.publicId,
        imageData.imageHash
      );

      // 3. Update local state
      const newItemFromBackend = updatedWardrobe[0];

      const newItem: ClothingItem = {
        id: newItemFromBackend._id,
        name: newItemFromBackend.name || name,
        category: newItemFromBackend.category || category,
        image: newItemFromBackend.image,
        transparentImageUrl: newItemFromBackend.transparentImageUrl,
        originalImageUrl: newItemFromBackend.originalImageUrl,
        publicId: newItemFromBackend.publicId,
        imageHash: newItemFromBackend.imageHash,
        price: '0'
      };

      setImportedDresses(prev => [newItem, ...prev]);
      toast.success("Dress imported & saved!");
    } catch (error: any) {
      console.error("Import failed:", error);
      if (error.response?.status === 401) {
        toast.error("Please login to import items permanently.");
      }
      throw error;
    }
  };

  const removeImportedItem = async (id: string | number) => {
    try {
      setImportedDresses(prev => prev.filter(item => item.id !== id));
      if (selectedClothing?.id === id) {
        setSelectedClothing(null);
      }
      await userService.removeFromWardrobe(id.toString());
      toast.success("Item removed");
    } catch (error) {
      console.error("Failed to remove item", error);
      toast.error("Failed to delete item");
    }
  };

  // Helper for toggling original/transparent in Adjustment Controls
  const handleToggleImageMode = () => {
    if (!selectedClothing) return;
    const isShowingOriginal = selectedClothing.image === selectedClothing.originalImageUrl;
    const newImage = isShowingOriginal ? selectedClothing.transparentImageUrl : selectedClothing.originalImageUrl;
    if (newImage) {
      // Create new object to trigger updates
      setSelectedClothing({ ...selectedClothing, image: newImage });
    }
  };

  const handleReset = () => {
    setUserImage(null);
    setInputMethod(null);
    setProcessedImage(null);
    setSelectedClothing(null);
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
        <header className="w-full flex flex-col items-center text-center mb-6">
          <h1 className="text-3xl lg:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600">
            Virtual Fitting Room
          </h1>
        </header>

        <div className="flex flex-col lg:flex-row gap-6 w-full h-full max-h-[900px]">

          {/* LEFT: Preview Area */}
          <TryOnCanvas
            userImage={userImage}
            processedImage={processedImage}
            inputMethod={inputMethod}
            isLoading={isLoading}
            mirrored={mirrored}
            showOriginal={showOriginal}

            webcamRef={webcamRef}
            canvasRef={canvasRef}
            fileInputRef={fileInputRef}

            onCameraCapture={handleCameraCapture}
            onFileUpload={handleFileUpload}
            onSetInputMethod={setInputMethod}
            onSetMirrored={setMirrored}
            onSetShowOriginal={setShowOriginal}
            onSaveToHistory={saveToHistory}
            onSaveSnapshot={saveSnapshot}
            onReset={handleReset}

            selectedClothing={selectedClothing}
            clothingPosition={clothingPosition}
            adjustClothing={adjustClothing}
            resetAdjustment={resetAdjustment}
            toggleFavorite={toggleFavorite}
            favoriteIds={favoriteIds}
            onToggleImageMode={handleToggleImageMode}
          />

          {/* RIGHT: Wardrobe Area */}
          <WardrobePanel
            importedDresses={importedDresses}
            selectedClothing={selectedClothing}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
            loadingClothing={loadingClothing}
            favoriteIds={favoriteIds}
            onSelect={handleSelectClothing}
            onRemove={removeImportedItem}
            onToggleFavorite={toggleFavorite}
            onOpenImport={() => setImportModalOpen(true)}
          />

        </div>

        {/* Floating Notifications */}
        <AnimatePresence>
          {showFavoriteNotification && (
            <motion.div
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-6 py-3 rounded-full shadow-2xl z-50 flex items-center gap-3 backdrop-blur-md"
            >
              <div className="bg-pink-500 p-1 rounded-full">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="white" stroke="white" strokeWidth="2">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </div>
              <span className="font-medium">Added to Favorites</span>
            </motion.div>
          )}
        </AnimatePresence>

        <ImportModal
          isOpen={importModalOpen}
          onClose={() => setImportModalOpen(false)}
          onImport={handleImport}
        />
      </div>
    </div>
  );
};

export default VirtualTryOn;