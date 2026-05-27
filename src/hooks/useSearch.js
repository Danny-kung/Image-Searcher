import { useMemo } from 'react';
import { useAppStore } from '../store/appStore.jsx';

/**
 * Returns the list of images filtered by the current search query.
 * When query is empty, returns all images.
 */
export function useSearch() {
  const { state } = useAppStore();
  const { images, query } = state;

  const filteredImages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return images;
    return images.filter(img =>
      img.description.toLowerCase().includes(q)
    );
  }, [images, query]);

  return { filteredImages, total: images.length };
}
