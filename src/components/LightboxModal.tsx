/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  MapPin,
  Trash2,
  Download,
  Loader2,
  Send,
  Heart
} from 'lucide-react';
import { ImageItem } from '../types';

interface LightboxModalProps {
  image: ImageItem;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleFavorite: (id: string) => void;
  onDelete?: (id: string) => void;
  aiConfigured: boolean;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  image,
  onClose,
  onPrev,
  onNext,
  onToggleFavorite,
  onDelete,
  aiConfigured
}) => {
  const [question, setQuestion] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'gemini'; text: string }>>([]);

  // Clear chat logs when user slides to another photo
  useEffect(() => {
    setChatHistory([]);
  }, [image.id]);

  const handleAskQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    const userMsg = question.trim();
    setQuestion('');
    setChatHistory((prev) => [...prev, { sender: 'user', text: userMsg }]);
    setIsAsking(true);

    try {
      const response = await fetch('/api/ask-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl: image.url.startsWith('data:') ? null : image.url,
          base64Data: image.url.startsWith('data:') ? image.url : null,
          question: userMsg
        })
      });

      if (!response.ok) {
        throw new Error('Gemini model connection failed.');
      }

      const data = await response.json();
      setChatHistory((prev) => [...prev, { sender: 'gemini', text: data.answer }]);
    } catch (err: any) {
      setChatHistory((prev) => [
        ...prev,
        {
          sender: 'gemini',
          text: '⚠️ क्षमा करें, इस समय उत्तर देने में समस्या आ रही है। कृपया सुनिश्चित करें कि Gemini API चाबी उपलब्ध है।'
        }
      ]);
    } finally {
      setIsAsking(false);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = image.url;
    link.download = `${image.title.toLowerCase().replace(/\s+/g, '-')}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Keyboard controls for photo navigation
  useEffect(() => {
    const handleKeys = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeys);
    return () => window.removeEventListener('keydown', handleKeys);
  }, [onPrev, onNext, onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex flex-col lg:flex-row bg-[#08080c]/98 backdrop-blur-xl"
    >
      {/* 1. MASTER IMAGE CINEMA STAGE */}
      <div className="flex-1 relative flex items-center justify-center p-4 lg:p-6 min-h-0 select-none">
        
        {/* Top Header Row of the modal */}
        <div className="absolute top-4 inset-x-4 flex items-center justify-between z-10 pointer-events-none">
          <div className="px-3.5 py-1.5 rounded-full bg-neutral-900/80 border border-neutral-800 text-xs text-white backdrop-blur-md font-mono flex items-center gap-1.5 pointer-events-auto shadow-lg">
            <span className="font-semibold">{image.title}</span>
            <span className="text-neutral-500">|</span>
            <span className="text-[10px] text-amber-400 font-bold uppercase">{image.category}</span>
          </div>

          <div className="flex gap-2 pointer-events-auto">
            <button
              onClick={() => onToggleFavorite(image.id)}
              className={`p-2.5 rounded-xl border backdrop-blur-md transition-all shadow-md ${
                image.isFavorite
                  ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                  : 'bg-neutral-900/85 border-neutral-800 text-neutral-400 hover:text-rose-400'
              }`}
              title="पसंदीदा फोटो जोडें"
            >
              <Heart className={`h-4.5 w-4.5 ${image.isFavorite ? 'fill-rose-450' : ''}`} />
            </button>

            <button
              onClick={handleDownload}
              className="p-2.5 rounded-xl bg-neutral-900/85 border border-neutral-800 text-neutral-400 hover:text-white backdrop-blur-md transition-all hover:scale-105 shadow-md"
              title="डाउनलोड करें"
            >
              <Download className="h-4.5 w-4.5" />
            </button>
            
            <button
              onClick={onClose}
              className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-300 backdrop-blur-md transition-all hover:scale-105 shadow-md flex items-center justify-center"
              title="बंद करें (Esc)"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        {/* Large Centered Scaled Image Frame */}
        <div className="w-full h-full max-h-[75vh] flex items-center justify-center relative">
          <motion.img
            key={image.id}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            src={image.url}
            alt={image.title}
            className="max-h-full max-w-full object-contain rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.7)] border border-neutral-900"
          />
        </div>

        {/* Sliding Chevrons left/right */}
        <button
          onClick={onPrev}
          className="absolute left-4 p-3 rounded-full bg-neutral-900/60 border border-neutral-800/60 hover:bg-neutral-800 text-neutral-350 hover:text-white hover:scale-105 transition-all shadow-lg active:scale-95"
          title="पिछली तस्वीर"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          onClick={onNext}
          className="absolute right-4 p-3 rounded-full bg-neutral-900/60 border border-neutral-800/60 hover:bg-neutral-800 text-neutral-350 hover:text-white hover:scale-105 transition-all shadow-lg active:scale-95"
          title="अगली तस्वीर"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* 2. SPECIFICATIONS & FRIENDLY CHAT SIDEBAR PANEL */}
      <div className="w-full lg:w-[370px] border-t lg:border-t-0 lg:border-l border-neutral-900 bg-neutral-950/70 backdrop-blur-2xl flex flex-col shrink-0 min-h-[300px] lg:h-full">
        <div className="p-5 border-b border-neutral-900/80">
          <span className="text-[10px] font-mono font-bold text-neutral-500 uppercase tracking-widest block">
            तस्वीर की जानकारी (Metadata Specs)
          </span>
          <h3 className="text-lg font-bold text-white mt-1.5 leading-snug">
            {image.title}
          </h3>
          <p className="text-xs text-neutral-400 mt-2 leading-relaxed">
            {image.description}
          </p>

          <div className="flex flex-wrap gap-3 mt-4 text-[11px] font-mono text-neutral-450">
            {image.location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-rose-500 shrink-0" />
                <span>{image.location}</span>
              </span>
            )}
            <span className="text-neutral-550">•</span>
            <span>{image.resolution}</span>
            <span className="text-neutral-550">•</span>
            <span>{image.size}</span>
          </div>
        </div>

        {/* Gemini Curative Insights or Tags */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 scrollbar-thin">
          
          {/* Tags */}
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono text-neutral-500 uppercase block tracking-wider">
              संबंधित कीवर्ड्स (Tags)
            </span>
            <div className="flex flex-wrap gap-1">
              {image.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded-md bg-neutral-900 border border-neutral-850 text-[10px] font-mono text-neutral-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* AI Curator Insights */}
          {image.aiAnalysis ? (
            <div className="p-3.5 rounded-xl border border-amber-500/15 bg-amber-500/5 space-y-1.5 shadow-sm">
              <span className="font-bold font-mono text-xs text-amber-400 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 fill-amber-450 animate-pulse" />
                Gemini AI सौंदर्य समीक्षा (Critique)
              </span>
              <p className="text-[11px] text-amber-100/90 leading-relaxed font-sans text-left whitespace-pre-line prose prose-invert">
                {image.aiAnalysis}
              </p>
            </div>
          ) : null}

          {/* COMPACT INTUITIVE CHAT CHANNELS */}
          <div className="space-y-2.5 pt-3 border-t border-neutral-900">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-neutral-500 uppercase tracking-widest flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                फोटो के बारे में प्रश्न पूछें (Ask AI)
              </span>
            </div>

            {/* Chat Frame */}
            <div className="h-36 max-h-40 overflow-y-auto bg-[#07070a]/90 rounded-xl border border-neutral-900 p-2.5 space-y-2 scrollbar-thin">
              {chatHistory.length === 0 ? (
                <div className="text-[10.5px] text-neutral-500 text-center py-5 leading-normal">
                  इस तस्वीर से जुड़ी कोई भी बात Gemini से हिंदी या इंग्लिश में पूछें।<br />
                  <span className="italic block mt-1 text-neutral-450">जैसे: "इसमें मुख्य रंग कौन से हैं?" या "Suggested mood description"</span>
                </div>
              ) : (
                chatHistory.map((ch, idx) => (
                  <div
                    key={idx}
                    className={`text-[11px] leading-relaxed p-2 rounded-lg ${
                      ch.sender === 'user'
                        ? 'bg-neutral-900 text-neutral-200 ml-6 text-right'
                        : 'bg-amber-500/5 border border-amber-500/10 text-amber-250 mr-6 text-left whitespace-pre-line'
                    }`}
                  >
                    <span className="font-semibold block text-[8px] mb-0.5 uppercase tracking-wider opacity-50">
                      {ch.sender === 'user' ? 'आप (You)' : 'Gemini AI'}
                    </span>
                    {ch.text}
                  </div>
                ))
              )}

              {isAsking && (
                <div className="flex items-center gap-2 p-2 bg-neutral-900/50 border border-neutral-900 rounded-lg text-[10px] text-neutral-400">
                  <Loader2 className="h-3 w-3 animate-spin text-amber-450" />
                  <span>Gemini ध्यान से देख रहा है...</span>
                </div>
              )}
            </div>

            {/* Simple input fields */}
            <form onSubmit={handleAskQuestion} className="flex gap-1.5">
              <input
                disabled={isAsking}
                type="text"
                placeholder="यहाँ लिखें... (e.g. रंगों की समीक्षा करें)"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-lg bg-neutral-950 border border-neutral-900 text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-neutral-800 focus:ring-0 disabled:opacity-50"
              />
              <button
                disabled={isAsking || !question.trim()}
                type="submit"
                className="px-3 rounded-lg bg-amber-500 text-neutral-950 hover:bg-amber-400 disabled:bg-neutral-900 disabled:text-neutral-600 transition-colors shrink-0 flex items-center justify-center cursor-pointer shadow"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

        </div>

        {/* Delete Box */}
        {onDelete && image.isUserUploaded && (
          <div className="p-4 border-t border-neutral-900">
            <button
              onClick={() => onDelete(image.id)}
              className="w-full py-2.5 rounded-xl border border-neutral-850 hover:border-red-500/20 hover:bg-red-500/5 text-xs font-bold text-neutral-400 hover:text-red-400 transition-all flex items-center justify-center gap-1.5"
            >
              <Trash2 className="h-4 w-4" />
              गैलरी से मिटाएं (Delete Photograph)
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};
