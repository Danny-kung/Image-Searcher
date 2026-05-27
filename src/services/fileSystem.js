import { IMAGE_EXTENSIONS, CACHE_FILENAME } from '../constants/models';

/**
 * Recursively scan a directory and yield image entries.
 * @param {FileSystemDirectoryHandle} dirHandle
 * @param {string} prefix  - relative path prefix (empty for root)
 * @yields {{ relativePath: string, fileHandle: FileSystemFileHandle }}
 */
export async function* scanDirectory(dirHandle, prefix = '') {
  for await (const [name, handle] of dirHandle.entries()) {
    if (name === CACHE_FILENAME) continue;          // skip our own cache file
    if (name.startsWith('.')) continue;             // skip hidden files/dirs

    if (handle.kind === 'directory') {
      yield* scanDirectory(handle, prefix ? `${prefix}/${name}` : name);
    } else {
      const ext = name.split('.').pop()?.toLowerCase() ?? '';
      if (IMAGE_EXTENSIONS.has(ext)) {
        yield {
          relativePath: prefix ? `${prefix}/${name}` : name,
          fileHandle: handle,
        };
      }
    }
  }
}

/**
 * Read a FileSystemFileHandle and return base64 + mimeType.
 * @param {FileSystemFileHandle} fileHandle
 * @returns {Promise<{ base64: string, mimeType: string }>}
 */
export async function fileHandleToBase64(fileHandle) {
  const file = await fileHandle.getFile();
  const arrayBuffer = await file.arrayBuffer();
  const uint8 = new Uint8Array(arrayBuffer);

  // Convert to base64 in chunks to avoid stack overflows on large images
  let binary = '';
  const CHUNK = 8192;
  for (let i = 0; i < uint8.length; i += CHUNK) {
    binary += String.fromCharCode(...uint8.subarray(i, i + CHUNK));
  }

  return {
    base64: btoa(binary),
    mimeType: file.type || 'image/jpeg',
  };
}

/**
 * Read a text file from the root of a directory handle.
 * Returns null if file doesn't exist.
 * @param {FileSystemDirectoryHandle} dirHandle
 * @param {string} filename
 * @returns {Promise<string|null>}
 */
export async function readFileAsText(dirHandle, filename) {
  try {
    const fileHandle = await dirHandle.getFileHandle(filename);
    const file = await fileHandle.getFile();
    return await file.text();
  } catch {
    return null;
  }
}

/**
 * Write a text file to the root of a directory handle.
 * @param {FileSystemDirectoryHandle} dirHandle
 * @param {string} filename
 * @param {string} text
 */
export async function writeFileAsText(dirHandle, filename, text) {
  const fileHandle = await dirHandle.getFileHandle(filename, { create: true });
  const writable = await fileHandle.createWritable();
  await writable.write(text);
  await writable.close();
}
