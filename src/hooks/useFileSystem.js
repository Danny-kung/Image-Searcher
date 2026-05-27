import { useCallback } from 'react';
import { useAppStore } from '../store/appStore.jsx';
import { scanDirectory } from '../services/fileSystem';
import { readCache } from '../services/cache';

export function useFileSystem() {
  const { dispatch } = useAppStore();

  const openFolder = useCallback(async () => {
    if (!window.showDirectoryPicker) {
      alert('Your browser does not support the File System Access API.\nPlease use Chrome or Edge.');
      return;
    }
    try {
      const dirHandle = await window.showDirectoryPicker({ mode: 'readwrite' });

      // Scan for images
      const imageEntries = [];
      for await (const entry of scanDirectory(dirHandle)) {
        imageEntries.push(entry);
      }

      // Load cache
      const cache = await readCache(dirHandle);

      // Build image records
      const images = imageEntries.map(({ relativePath, fileHandle }) => {
        const cached = cache.entries[relativePath];
        return {
          id: relativePath,
          fileHandle,
          objectUrl: null,
          name: relativePath.split('/').pop(),
          status: cached ? 'indexed' : 'idle',
          description: cached?.description ?? '',
          errorMessage: '',
        };
      });

      dispatch({
        type: 'SET_DIRECTORY',
        directoryHandle: dirHandle,
        folderName: dirHandle.name,
        images,
      });
    } catch (err) {
      if (err.name === 'AbortError') return; // user cancelled picker
      console.error('Failed to open folder:', err);
      alert(`Could not open folder: ${err.message}`);
    }
  }, [dispatch]);

  return { openFolder };
}
