/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Heart, Eye, MapPin, Tag } from 'lucide-react';
import { ImageItem } from '../types';

interface ImageCardProps {
  image: ImageItem;
  onView: (image: ImageItem) => void;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onDelete?: (id: string, e: React.MouseEvent) => void;
}

export const ImageCard: React.FC<ImageCardProps> = ({
  image,
  onView,
  onToggleFavorite,
  onDelete
}) => {
  return (
    <motion.div
      layoutId={`card-container-${image.id}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="group relative overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-900/40 backdrop-blur-md transition-all hover:border-neutral-700 hover:shadow-[0_8px_30px_rgb(0,0,0,0.5)] cursor-pointer"
      onClick={() => onView(image)}
    >
      {/* Aspect ratio control & image */}
      <div className="relative overflow-hidden aspect-video xs:aspect-square md:aspect-auto md:h-72 w-full bg-neutral-950">
        <img
          src={image.url}
          alt={image.title}
          referrerPolicy="no-referrer"
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
        />

        {/* Action Button Overlays */}
        <div className="absolute top-3 right-3 z-10 flex gap-1.5 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <button
            title={image.isFavorite ? 'Remove from favorites' : 'Mark as favorite'}
            onClick={(e) => onToggleFavorite(image.id, e)}
            id={`btn-fav-${image.id}`}
            className={`p-2 rounded-full backdrop-blur-md transition-all duration-300 border ${
              image.isFavorite
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                : 'bg-neutral-900/75 text-neutral-300 border-neutral-800 hover:text-rose-400 hover:border-rose-500/30'
            }`}
          >
            <Heart className={`h-4 w-4 ${image.isFavorite ? 'fill-rose-400' : ''}`} />
          </button>

          {onDelete && image.isUserUploaded && (
            <button
              title="Delete uploaded image"
              onClick={(e) => onDelete(image.id, e)}
              id={`btn-del-${image.id}`}
              className="p-2 rounded-full bg-neutral-900/75 border border-neutral-800 text-neutral-400 hover:text-red-400 hover:border-red-500/30 backdrop-blur-md transition-all duration-300"
            >
              <TrashIcon h="h-4" w="w-4" />
            </button>
          )}
        </div>

        {/* Hover Gradient Overlay */}
        <div className="absolute inset-x-0 bottom-0 top-1/3 bg-gradient-to-t from-neutral-950 via-neutral-950/40 to-transparent opacity-100 transition-opacity duration-300" />

        {/* Overlay Card Details */}
        <div className="absolute inset-x-0 bottom-0 p-4 flex flex-col justify-end">
          <span className="inline-block self-start px-2 py-0.5 mb-1.5 text-[10px] uppercase tracking-widest font-mono font-medium rounded-md bg-neutral-800/80 text-neutral-300 border border-neutral-700/65 backdrop-blur-sm shadow-sm">
            {image.category}
          </span>
          <h3 className="text-sm font-semibold text-neutral-100 tracking-tight group-hover:text-amber-300 transition-colors duration-200 line-clamp-1">
            {image.title}
          </h3>

          <div className="flex items-center gap-3 mt-1.5 text-[11px] text-neutral-400 font-mono">
            {image.location && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3 shrink-0 text-red-400" />
                <span className="line-clamp-1">{image.location}</span>
              </span>
            )}
            <span className="ml-auto shrink-0 opacity-80">{image.resolution}</span>
          </div>
        </div>
      </div>

      {/* Decorative tag trail under hover screen */}
      <div className="hidden sm:flex flex-wrap gap-1 px-4 py-3 bg-neutral-900/10 border-t border-neutral-800/40">
        {image.tags.slice(0, 3).map((tg) => (
          <span
            key={tg}
            className="flex items-center gap-0.5 text-[10px] font-mono text-neutral-500 hover:text-neutral-300 transition-colors"
          >
            <Tag className="h-2 w-2 opacity-60" />
            {tg}
          </span>
        ))}
        {image.tags.length > 3 && (
          <span className="text-[9px] font-mono text-neutral-600 self-center">
            +{image.tags.length - 3}
          </span>
        )}
      </div>
    </motion.div>
  );
};

// Help helper icon inside cards
const TrashIcon = ({ h, w }: { h: string; w: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth="2"
    stroke="currentColor"
    className={`${h} ${w}`}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
  </svg>
);
