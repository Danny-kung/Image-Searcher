import { CACHE_FILENAME, CACHE_VERSION } from '../constants/models';
import { readFileAsText, writeFileAsText } from './fileSystem';

/**
 * Read the cache from the selected folder.
 * Returns an object with shape: { entries: { [relativePath]: { description, model, analyzedAt } } }
 * Returns an empty cache if the file doesn't exist or is malformed.
 * @param {FileSystemDirectoryHandle} dirHandle
 * @returns {Promise<object>}
 */
export async function readCache(dirHandle) {
  const text = await readFileAsText(dirHandle, CACHE_FILENAME);
  if (!text) return { version: CACHE_VERSION, entries: {} };
  try {
    const parsed = JSON.parse(text);
    if (!parsed.entries) return { version: CACHE_VERSION, entries: {} };
    return parsed;
  } catch {
    return { version: CACHE_VERSION, entries: {} };
  }
}

/**
 * Write the cache back to the folder.
 * @param {FileSystemDirectoryHandle} dirHandle
 * @param {object} cacheData  - { version, entries }
 */
export async function writeCache(dirHandle, cacheData) {
  const updated = { ...cacheData, updatedAt: new Date().toISOString() };
  await writeFileAsText(dirHandle, CACHE_FILENAME, JSON.stringify(updated, null, 2));
}
