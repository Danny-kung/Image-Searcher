export const FREE_VISION_MODELS = [
  { id: 'google/gemini-2.0-flash-exp:free', label: 'Gemini 2.0 Flash (free)' },
  { id: 'meta-llama/llama-3.2-11b-vision-instruct:free', label: 'Llama 3.2 11B Vision (free)' },
  { id: 'qwen/qwen-2-vl-7b-instruct:free', label: 'Qwen 2 VL 7B (free)' },
  { id: 'google/gemini-flash-1.5-8b:free', label: 'Gemini Flash 1.5 8B (free)' },
];

export const DEFAULT_MODEL = FREE_VISION_MODELS[0].id;

export const IMAGE_EXTENSIONS = new Set([
  'jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'bmp',
]);

export const CACHE_FILENAME = '.image-searcher-cache.json';
export const CACHE_VERSION = 1;
export const INDEXING_CONCURRENCY = 3;
export const SEARCH_DEBOUNCE_MS = 300;
