/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UploadCloud, Sparkles, Image as ImageIcon, Loader2, AlertCircle, X, Check } from 'lucide-react';
import { ImageItem } from '../types';

interface UploadZoneProps {
  onAddImage: (newImage: ImageItem) => void;
  aiConfigured: boolean;
  onClose: () => void;
}

export const UploadZone: React.FC<UploadZoneProps> = ({
  onAddImage,
  aiConfigured,
  onClose
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Simple, intuitive manual inputs
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Nature');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [useAI, setUseAI] = useState(aiConfigured);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg('कृपया एक सही फोटो चुनें (.png, .jpg, .jpeg, .webp)');
      return;
    }
    setSelectedFile(file);
    setErrorMsg(null);

    const reader = new FileReader();
    reader.onload = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !previewUrl) {
      setErrorMsg('कृपया पहले एक फोटो सिलेक्ट करें।');
      return;
    }

    setIsUploading(true);
    setErrorMsg(null);

    const fileSizeStr = `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`;

    try {
      if (useAI) {
        setUploadProgress('Gemini AI सुंदर टाइटल और टैग्स लिख रहा है...');
        const base64Content = await convertFileToBase64(selectedFile);

        const response = await fetch('/api/analyze-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            base64Data: base64Content,
            mimeType: selectedFile.type
          })
        });

        if (!response.ok) {
          const failureData = await response.json();
          throw new Error(failureData.error || 'Gemini processing failed.');
        }

        const details = await response.json();
        setUploadProgress('गैलरी सहेज रहे हैं...');

        const aiGeneratedImage: ImageItem = {
          id: `user-${Date.now()}`,
          url: previewUrl,
          title: details.title || title || 'AI Curated Masterpiece',
          category: details.category || 'AI Creations',
          description: details.description || 'Gemini AI द्वारा सुंदर विवरण बनाया गया।',
          date: new Date().toISOString().split('T')[0],
          size: fileSizeStr,
          resolution: '3840×2400',
          isFavorite: false,
          tags: details.tags && details.tags.length ? details.tags : ['AI Art', 'Curated'],
          isUserUploaded: true,
          aiAnalysis: details.aiAnalysisMarkdown,
          location: details.location || 'Natural Studio'
        };

        onAddImage(aiGeneratedImage);
      } else {
        setUploadProgress('तस्वीर अपलोड हो रही है...');
        const customImage: ImageItem = {
          id: `user-${Date.now()}`,
          url: previewUrl,
          title: title.trim() || selectedFile.name.split('.')[0] || 'My Masterpiece',
          category: category,
          description: description.trim() || 'A beautiful memory in my gallery.',
          date: new Date().toISOString().split('T')[0],
          size: fileSizeStr,
          resolution: '1920×1080',
          isFavorite: false,
          tags: ['Personal', 'Upload'],
          isUserUploaded: true,
          location: location.trim() || 'Personal Capture'
        };

        onAddImage(customImage);
      }

      // Success Reset
      setSelectedFile(null);
      setPreviewUrl(null);
      setTitle('');
      setDescription('');
      setLocation('');
      setIsUploading(false);
      onClose();

    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'फोटो सेव करने में त्रुटि आई। कृपया दोबारा प्रयास करें।');
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-amber-400" />
            गैलरी में फोटो जोड़ें (Add Artwork)
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            अपनी कोई भी फोटो अपलोड करें। इसे आप मैन्युअली लिख सकते हैं या AI से खुद लिखवा सकते हैं।
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 my-3 rounded-xl bg-rose-500/15 border border-rose-500/20 text-rose-300 text-xs flex gap-2">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleFormSubmit} className="space-y-4 pt-4 flex-1 flex flex-col overflow-y-auto">
        {/* DRAG AND DROP AREA */}
        {!previewUrl ? (
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`rounded-2xl border-2 border-dashed p-10 text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-[180px] ${
              dragActive
                ? 'border-amber-400 bg-amber-500/5'
                : 'border-neutral-800 bg-neutral-900/40 hover:border-neutral-700 hover:bg-neutral-900/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <UploadCloud className="h-10 w-10 text-neutral-400 mb-2.5 animate-bounce" />
            <p className="text-sm font-semibold text-neutral-200">
              यहाँ फोटो खींचें (Drag & Drop) या सिलेक्ट करने के लिए क्लिक करें
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Supports PNG, JPG, JPEG, WEBP files.
            </p>
          </div>
        ) : (
          <div className="relative rounded-2xl border border-neutral-800 bg-neutral-950 overflow-hidden h-40 flex items-center justify-center group shadow-md shrink-0">
            <img
              src={previewUrl}
              alt="Preview"
              className="max-h-full max-w-full object-contain"
            />
            <button
              type="button"
              onClick={() => {
                setSelectedFile(null);
                setPreviewUrl(null);
              }}
              className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 backdrop-blur-md text-neutral-300 hover:text-white border border-neutral-800 hover:scale-105 transition-all shadow-lg"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <div className="absolute bottom-2 left-2 bg-black/85 backdrop-blur-md px-2 py-1 rounded-md border border-neutral-800 text-[10px] font-mono text-neutral-300">
              {selectedFile?.name}
            </div>
          </div>
        )}

        {/* INPUT FORM */}
        {previewUrl && (
          <div className="space-y-4 flex-1">
            {/* TOGGLE SWITCH FOR SMART JADUGAR AI */}
            <div className={`p-3 rounded-xl border transition-all ${
              useAI 
                ? 'bg-amber-500/5 border-amber-550/20 text-neutral-200' 
                : 'bg-neutral-905 border-neutral-800 text-neutral-400'
            } flex items-center justify-between`}>
              <div className="flex items-center gap-2.5">
                <Sparkles className={`h-4.5 w-4.5 ${useAI ? 'text-amber-450 animate-pulse' : 'text-neutral-500'}`} />
                <div>
                  <h4 className="text-xs font-bold text-neutral-100 flex items-center gap-1">
                    Gemini AI जादू (Autofill description)
                  </h4>
                  <p className="text-[10px] text-neutral-450">
                    {aiConfigured 
                      ? 'AI खुद फोटो देखकर शानदार नाम, टैग्स और कमेंट्री लिख देगा!' 
                      : 'AI मोड निष्क्रिय है। Settings में API चाबी जोड़ें।'}
                  </p>
                </div>
              </div>

              <input
                type="checkbox"
                checked={useAI}
                disabled={!aiConfigured}
                onChange={(e) => setUseAI(e.target.checked)}
                className={`h-4 w-4 rounded-md border-neutral-750 bg-neutral-900 accent-amber-500 text-amber-500 focus:ring-0 ${
                  !aiConfigured ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
                }`}
              />
            </div>

            {/* MANUAL PORTION */}
            {!useAI && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-450 uppercase uppercase-wider">शीर्षक (Title)</label>
                    <input
                      type="text"
                      placeholder="जैसे: सुहाना मौसम, कश्मीर की वादियां"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-250 focus:outline-none focus:border-neutral-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-neutral-450 uppercase uppercase-wider">केटेगरी (Category)</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-250 focus:outline-none focus:border-neutral-700"
                    >
                      <option value="Nature">Nature (प्रकृति)</option>
                      <option value="Urban">Urban (शहरी)</option>
                      <option value="Architecture">Architecture (वास्तुकला)</option>
                      <option value="Abstract">Abstract (अमूर्त कला)</option>
                      <option value="AI Creations">AI Creations (आर्टिफिशियल क्रिएशन)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-neutral-450 uppercase uppercase-wider">स्थान (Location)</label>
                  <input
                    type="text"
                    placeholder="जैसे: शिमला, भारत"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-250 focus:outline-none focus:border-neutral-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-neutral-450 uppercase uppercase-wider">विवरण (Description)</label>
                  <textarea
                    rows={2}
                    placeholder="इस खूबसूरत लम्हे की कुछ यादें लिखें..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-250 focus:outline-none focus:border-neutral-700 resize-none"
                  />
                </div>
              </motion.div>
            )}

            {useAI && (
              <div className="p-3 rounded-xl bg-amber-500/5 border border-dashed border-amber-500/20 text-[11px] text-amber-200/90 leading-relaxed flex gap-2">
                <Sparkles className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>AI ऑटो-पायलट सक्रिय है!</strong> तस्वीर अपलोड करते ही Gemini मॉडल इसके सौंदर्य, लाइटिंग, सही शीर्षक, जगह और संबंधित टैग्स को खुद बना देगा। आपको कुछ भी लिखने की जरूरत नहीं है!
                </span>
              </div>
            )}

            {/* PROCESS PROGRESS BAR */}
            {isUploading && (
              <div className="p-3 bg-neutral-950 border border-neutral-850 rounded-xl flex items-center gap-3 shadow-inner">
                <Loader2 className="h-5 w-5 text-amber-400 animate-spin shrink-0" />
                <span className="text-[11px] font-mono text-neutral-300 animate-pulse">
                  {uploadProgress}
                </span>
              </div>
            )}

            {/* ACTION BUTTONS */}
            {!isUploading && (
              <div className="flex gap-2 pt-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewUrl(null);
                  }}
                  className="flex-1 py-2 text-xs font-semibold rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-400 hover:text-neutral-200 active:scale-98 transition-all"
                >
                  Clear (साफ करें)
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 text-xs font-bold rounded-lg bg-amber-500 text-neutral-950 hover:bg-amber-400 flex items-center justify-center gap-1.5 active:scale-98 shadow-md transition-all cursor-pointer"
                >
                  {useAI ? <Sparkles className="h-3.5 w-3.5 fill-neutral-950" /> : null}
                  गैलरी में डालें
                </button>
              </div>
            )}
          </div>
        )}
      </form>
    </div>
  );
};
