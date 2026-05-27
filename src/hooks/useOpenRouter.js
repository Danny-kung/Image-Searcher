import { useCallback, useRef } from 'react';
import { useAppStore } from '../store/appStore.jsx';
import { fileHandleToBase64 } from '../services/fileSystem';
import { analyzeImageWithRetry } from '../services/openRouter';
import { readCache, writeCache } from '../services/cache';
import { INDEXING_CONCURRENCY } from '../constants/models';

export function useOpenRouter() {
  const { state, dispatch } = useAppStore();
  const abortRef = useRef(false);

  /**
   * Analyze a single image by id.
   */
  const analyzeOne = useCallback(async (imageId) => {
    const { images, apiKey, selectedModel, directoryHandle } = state;
    const image = images.find(img => img.id === imageId);
    if (!image || !apiKey) return;

    dispatch({ type: 'SET_IMAGE_STATUS', id: imageId, status: 'indexing' });

    try {
      const { base64, mimeType } = await fileHandleToBase64(image.fileHandle);
      const description = await analyzeImageWithRetry({ base64, mimeType, apiKey, model: selectedModel });

      dispatch({ type: 'SET_IMAGE_STATUS', id: imageId, status: 'indexed', description });

      // Update cache incrementally
      if (directoryHandle) {
        const cache = await readCache(directoryHandle);
        cache.entries[imageId] = { description, model: selectedModel, analyzedAt: new Date().toISOString() };
        await writeCache(directoryHandle, cache);
      }
    } catch (err) {
      dispatch({ type: 'SET_IMAGE_STATUS', id: imageId, status: 'error', errorMessage: err.message });
    }
  }, [state, dispatch]);

  /**
   * Analyze all idle images with a concurrency cap.
   */
  const indexAll = useCallback(async () => {
    const { images, apiKey, selectedModel, directoryHandle } = state;
    if (!apiKey) return;

    const idle = images.filter(img => img.status === 'idle');
    if (idle.length === 0) return;

    abortRef.current = false;
    dispatch({ type: 'SET_INDEXING_ALL', value: true });
    dispatch({ type: 'SET_INDEXING_PROGRESS', progress: { done: 0, total: idle.length } });

    let done = 0;

    // Process in batches
    for (let i = 0; i < idle.length; i += INDEXING_CONCURRENCY) {
      if (abortRef.current) break;
      const batch = idle.slice(i, i + INDEXING_CONCURRENCY);

      await Promise.all(batch.map(async (image) => {
        if (abortRef.current) return;
        dispatch({ type: 'SET_IMAGE_STATUS', id: image.id, status: 'indexing' });

        try {
          const { base64, mimeType } = await fileHandleToBase64(image.fileHandle);
          const description = await analyzeImageWithRetry({ base64, mimeType, apiKey, model: selectedModel });

          dispatch({ type: 'SET_IMAGE_STATUS', id: image.id, status: 'indexed', description });

          // Incremental cache update
          if (directoryHandle) {
            const cache = await readCache(directoryHandle);
            cache.entries[image.id] = { description, model: selectedModel, analyzedAt: new Date().toISOString() };
            await writeCache(directoryHandle, cache);
          }
        } catch (err) {
          dispatch({ type: 'SET_IMAGE_STATUS', id: image.id, status: 'error', errorMessage: err.message });
        }

        done++;
        dispatch({ type: 'SET_INDEXING_PROGRESS', progress: { done, total: idle.length } });
      }));
    }

    dispatch({ type: 'SET_INDEXING_ALL', value: false });
  }, [state, dispatch]);

  const stopIndexing = useCallback(() => {
    abortRef.current = true;
    dispatch({ type: 'SET_INDEXING_ALL', value: false });
  }, [dispatch]);

  return { analyzeOne, indexAll, stopIndexing };
}
