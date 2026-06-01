/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ImageItem {
  id: string;
  url: string;
  title: string;
  category: string;
  description: string;
  date: string;
  size: string;
  resolution: string;
  isFavorite: boolean;
  tags: string[];
  isUserUploaded?: boolean;
  aiAnalysis?: string;
  location?: string;
}

export type FilterType =
  | 'All'
  | 'Favorites'
  | 'Nature'
  | 'Urban'
  | 'Architecture'
  | 'Abstract'
  | 'AI Creations'
  | 'Uploads';

export type ViewMode = 'masonry' | 'grid' | 'cinema';

export interface GalleryStats {
  total: number;
  favorites: number;
  uploads: number;
  categories: { [key: string]: number };
}
