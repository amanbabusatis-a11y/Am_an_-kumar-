/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Heart,
  Search,
  Sparkles,
  UploadCloud,
  Layers,
  ChevronLeft,
  ChevronRight,
  Eye,
  Info,
  Clock,
  AlertCircle,
  HelpCircle,
  FolderHeart
} from 'lucide-react';
import { ImageItem, FilterType } from './types';
import { INITIAL_IMAGES } from './data';
import { ImageCard } from './components/ImageCard';
import { UploadZone } from './components/UploadZone';
import { LightboxModal } from './components/LightboxModal';

export default function App() {
  // Simple core states
  const [images, setImages] = useState<ImageItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('All');

  // Unified popup triggers
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<ImageItem | null>(null);

  // AI Connection configuration
  const [aiConfigured, setAiConfigured] = useState(false);

  // Greeting logic using current local hours
  const greeting = useMemo(() => {
    const hours = new Date().getHours();
    if (hours < 12) return 'नमस्ते और शुभ प्रभात! Good Morning ☀️';
    if (hours < 17) return 'नमस्ते! Shubh Afternoon 🌤️';
    return 'नमस्ते और शुभ संध्या! Good Evening 🌙';
  }, []);

  // API connection handshake
  useEffect(() => {
    const checkApiStatus = async () => {
      try {
        const res = await fetch('/api/health');
        if (res.ok) {
          const data = await res.json();
          setAiConfigured(data.aiConfigured);
        }
      } catch (err) {
        setAiConfigured(false);
      }
    };
    checkApiStatus();
  }, []);

  // Local storage mapping on mount
  useEffect(() => {
    const localStoreImages = localStorage.getItem('aura_gallery_images');
    const localStoreFavorites = localStorage.getItem('aura_gallery_favorites');

    let loadedImages: ImageItem[] = [];

    if (localStoreImages) {
      try {
        loadedImages = JSON.parse(localStoreImages);
      } catch (e) {
        loadedImages = [...INITIAL_IMAGES];
      }
    } else {
      loadedImages = [...INITIAL_IMAGES];
    }

    if (localStoreFavorites) {
      try {
        const favIds: string[] = JSON.parse(localStoreFavorites);
        loadedImages = loadedImages.map((img) => ({
          ...img,
          isFavorite: favIds.includes(img.id)
        }));
      } catch (e) {
        console.error('Failed to restore favorites mapping:', e);
      }
    }

    setImages(loadedImages);
  }, []);

  // Securely persist updated list state
  const saveImagesState = (updatedList: ImageItem[]) => {
    setImages(updatedList);
    localStorage.setItem('aura_gallery_images', JSON.stringify(updatedList));

    const favIds = updatedList.filter((img) => img.isFavorite).map((img) => img.id);
    localStorage.setItem('aura_gallery_favorites', JSON.stringify(favIds));
  };

  const handleToggleFavorite = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = images.map((img) => {
      if (img.id === id) {
        return { ...img, isFavorite: !img.isFavorite };
      }
      return img;
    });
    saveImagesState(updated);
  };

  const handleAddImage = (newImage: ImageItem) => {
    const updated = [newImage, ...images];
    saveImagesState(updated);
  };

  const handleDeleteImage = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const filtered = images.filter((img) => img.id !== id);
    saveImagesState(filtered);
    if (selectedImage?.id === id) {
      setSelectedImage(null);
    }
  };

  // Quick stats computed seamlessly
  const totalItemsCount = images.length;
  const favoritesCount = images.filter((img) => img.isFavorite).length;

  const filteredImages = useMemo(() => {
    return images.filter((img) => {
      // Filter by selection category
      if (activeFilter === 'Favorites') {
        if (!img.isFavorite) return false;
      } else if (activeFilter === 'Uploads') {
        if (!img.isUserUploaded) return false;
      } else if (activeFilter !== 'All') {
        if (img.category !== activeFilter) return false;
      }

      // Filter by clean textual matching query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesTitle = img.title.toLowerCase().includes(query);
        const matchesDesc = img.description.toLowerCase().includes(query);
        const matchesLocation = img.location?.toLowerCase().includes(query) || false;
        const matchesTags = img.tags.some((tag) => tag.toLowerCase().includes(query));
        const matchesCategory = img.category.toLowerCase().includes(query);

        return matchesTitle || matchesDesc || matchesTags || matchesCategory || matchesLocation;
      }

      return true;
    });
  }, [images, activeFilter, searchQuery]);

  // Navigate lightbox slides easily
  const findIndex = (currentId: string) => {
    return filteredImages.findIndex((i) => i.id === currentId);
  };

  const handlePrevImage = () => {
    if (!selectedImage || filteredImages.length <= 1) return;
    const currentIndex = findIndex(selectedImage.id);
    const prevIndex = (currentIndex - 1 + filteredImages.length) % filteredImages.length;
    setSelectedImage(filteredImages[prevIndex]);
  };

  const handleNextImage = () => {
    if (!selectedImage || filteredImages.length <= 1) return;
    const currentIndex = findIndex(selectedImage.id);
    const nextIndex = (currentIndex + 1) % filteredImages.length;
    setSelectedImage(filteredImages[nextIndex]);
  };

  return (
    <div className="min-h-screen bg-[#060608] text-neutral-200 selection:bg-amber-500/25 selection:text-amber-300">
      
      {/* Visual background lights for cinematic aesthetic */}
      <div className="fixed top-[-20%] left-[-10%] w-[60%] h-[50%] rounded-full bg-violet-950/15 blur-[150px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-amber-950/5 blur-[150px] pointer-events-none" />

      {/* CORE HEADER: Sleek, human-friendly, clean bar */}
      <header className="sticky top-0 z-40 bg-[#060608]/85 backdrop-blur-md border-b border-neutral-900 px-4 py-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-500 p-[1px] shadow-[0_4px_10px_rgba(245,158,11,0.15)] flex items-center justify-center">
              <div className="h-full w-full rounded-xl bg-neutral-950 flex items-center justify-center">
                <Sparkles className="h-4.5 w-4.5 text-amber-450 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-white tracking-tight">
                  सुंदर फोटो गैलरी <span className="text-amber-450 text-xs font-mono font-medium">(AI Photo Space)</span>
                </h1>
                
                {/* Clean inline AI badge instead of complex boxes */}
                <div
                  title={aiConfigured ? 'Gemini Art Review Mode Connected' : 'Gemini Offline Mode'}
                  className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-neutral-900 border border-neutral-801 text-[9px] font-mono cursor-pointer"
                >
                  <span className={`h-1 w-1 rounded-full ${aiConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-neutral-500'}`} />
                  <span className={aiConfigured ? 'text-emerald-400' : 'text-neutral-500'}>
                    {aiConfigured ? 'Gemini AI Live' : 'Local'}
                  </span>
                </div>
              </div>
              <p className="text-[11px] text-neutral-400 font-medium">
                {greeting}
              </p>
            </div>
          </div>

          {/* Quick inline search + Upload block */}
          <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full md:w-auto">
            {/* Search Input */}
            <div className="relative w-full sm:w-60">
              <input
                type="text"
                placeholder="यहाँ शब्द से फोटो खोजें... (जैसे: sunset, forest)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8.5 pr-3 py-1.5 text-xs rounded-lg bg-neutral-950 border border-neutral-900 text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-neutral-800 focus:ring-0"
              />
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-neutral-500" />
            </div>

            {/* Quick Upload Button */}
            <button
              onClick={() => setShowAddModal(true)}
              className="w-full sm:w-auto px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold flex items-center justify-center gap-2 transition-all shadow shadow-amber-500/10 hover:shadow-amber-500/20 active:scale-98 cursor-pointer"
            >
              <UploadCloud className="h-3.5 w-3.5" />
              <span>+ फोटो जोड़ें</span>
            </button>
          </div>

        </div>
      </header>

      {/* FRIENDLY STATUS PANEL: A short human description of content instead of intimidating tables/charts */}
      <section className="px-4 pt-6 sm:px-8 max-w-7xl mx-auto">
        <div className="p-4 rounded-xl bg-neutral-900/10 border border-neutral-900 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="text-xs text-neutral-400">
            गैलरी को एकदम <strong className="text-neutral-200">सरल और सुंदर</strong> बनाया गया है। आप ऊपर केटेगरी के बटन दबाकर तस्वीरें छांट सकते हैं, या किसी भी फोटो को क्लिक कर उसकी पूरी जानकारी और <strong className="text-amber-450 font-medium">Gemini AI से बातचीत</strong> का आनंद ले सकते हैं।
          </div>
          <div className="flex gap-4 text-xs font-mono shrink-0">
            <div className="flex items-center gap-1.5 bg-neutral-950 border border-neutral-900 px-2.5 py-1 rounded-md">
              <span className="text-neutral-500">कुल तस्वीरें (Photos):</span>
              <span className="text-white font-bold">{totalItemsCount}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-rose-500/5 border border-rose-500/10 px-2.5 py-1 rounded-md">
              <Heart className="h-3 w-3 text-rose-400 fill-rose-500/10" />
              <span className="text-rose-450 font-bold">{favoritesCount}</span>
            </div>
          </div>
        </div>
      </section>

      {/* PILLS CATEGORY SELECTOR COLUMN */}
      <section className="px-4 pt-6 pb-2 sm:px-8 max-w-7xl mx-auto">
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 max-w-3xl scrollbar-none">
          {(['All', 'Favorites', 'Nature', 'Urban', 'Architecture', 'Abstract', 'AI Creations', 'Uploads'] as FilterType[]).map((pill) => {
            const isActive = activeFilter === pill;
            const labelMap: { [key: string]: string } = {
              All: 'सभी तस्वीरें (All)',
              Favorites: 'पसंदीदा (Favorites)',
              Nature: 'प्रकृति (Nature)',
              Urban: 'शहरी (Urban)',
              Architecture: 'वास्तुकला (Architecture)',
              Abstract: 'अमूर्त कला (Abstract)',
              'AI Creations': 'AI क्रिएशन्स',
              Uploads: 'मेरे अपलोड्स'
            };
            
            return (
              <button
                key={pill}
                onClick={() => setActiveFilter(pill)}
                className={`px-3 py-1 bg-clip-border rounded-xl text-xs font-medium select-none cursor-pointer transition-all border duration-200 shrink-0 ${
                  isActive
                    ? 'bg-neutral-100 text-[#07070a] border-neutral-105 shadow-sm'
                    : 'bg-neutral-900/30 border-neutral-900/80 hover:border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                {labelMap[pill] || pill}
              </button>
            );
          })}
        </div>
      </section>

      {/* CORE SYMMETRICAL RESPONSIVE DISPLAY GRID layout */}
      <main className="px-4 py-6 sm:px-8 max-w-7xl mx-auto pb-24">
        <AnimatePresence mode="wait">
          
          {filteredImages.length > 0 ? (
            <motion.div
              layout
              key="symmetrical-gallery-grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {filteredImages.map((image) => (
                <div key={image.id} className="w-full">
                  <ImageCard
                    image={image}
                    onView={(img) => setSelectedImage(img)}
                    onToggleFavorite={(id, e) => handleToggleFavorite(id, e)}
                    onDelete={(id, e) => handleDeleteImage(id, e)}
                  />
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="empty-gallery-state"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-20 px-4 bg-neutral-950/20 border border-neutral-900 rounded-2xl max-w-2xl mx-auto"
            >
              <AlertCircle className="h-8 w-8 text-neutral-500 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-neutral-200">
                कोई फोटो नहीं मिली (No matches found)
              </h3>
              <p className="text-xs text-neutral-500 mt-1.5 max-w-xs mx-auto leading-relaxed">
                आपके द्वारा खोजे गए शब्द या केटेगरी <strong>"{searchQuery || activeFilter}"</strong> में कोई तस्वीर मौजूद नहीं है।
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setActiveFilter('All');
                }}
                className="mt-4 px-3 py-1 rounded bg-neutral-900 border border-neutral-800 text-xs font-mono text-neutral-300 hover:text-white hover:border-neutral-700 transition"
              >
                फ़िल्टर साफ करें (Clear)
              </button>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* CLEAN COMPACT FOOTER SYSTEM DETAILS */}
      <footer className="py-6 border-t border-neutral-950 text-[10px] font-mono text-neutral-600 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between px-4 sm:px-8">
        <div>
          <span>Aura Elegant Gallery Space</span>
        </div>
        <div className="flex items-center gap-1 mt-1 sm:mt-0 text-neutral-650">
          <Clock className="h-3 w-3" />
          <span>Real-Time Active Node</span>
        </div>
      </footer>

      {/* CENTERED POP-UP DIALOG MODAL FOR PHOTO UPLOADS */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Dark background backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddModal(false)}
              className="absolute inset-0 bg-black/75 backdrop-blur-md"
            />
            
            {/* Center Dialog Box */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="w-full max-w-lg bg-[#0c0c0f] border border-neutral-850 rounded-2xl p-6 shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto"
            >
              <UploadZone
                aiConfigured={aiConfigured}
                onAddImage={handleAddImage}
                onClose={() => setShowAddModal(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* IMMERSIVE EXPERIMENTAL LIGHTBOX VIEWER */}
      <AnimatePresence>
        {selectedImage && (
          <LightboxModal
            image={selectedImage}
            onClose={() => setSelectedImage(null)}
            onPrev={handlePrevImage}
            onNext={handleNextImage}
            onToggleFavorite={(id) => handleToggleFavorite(id)}
            onDelete={(id) => handleDeleteImage(id)}
            aiConfigured={aiConfigured}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
