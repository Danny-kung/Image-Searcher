import { useEffect } from 'react';
import { useAppStore } from '../../store/appStore.jsx';
import { useOpenRouter } from '../../hooks/useOpenRouter';

export default function ImageModal() {
  const { state, dispatch } = useAppStore();
  const { analyzeOne } = useOpenRouter();
  const { images, selectedImageId, apiKey } = state;

  const image = images.find(img => img.id === selectedImageId);

  function close() {
    dispatch({ type: 'DESELECT_IMAGE' });
  }

  // Escape key closes modal
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') close();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
      onClick={close}
    >
      <div
        className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col md:flex-row overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Image */}
        <div className="flex-1 bg-black flex items-center justify-center min-h-48 md:min-h-0">
          {image.objectUrl ? (
            <img
              src={image.objectUrl}
              alt={image.name}
              className="max-w-full max-h-[60vh] md:max-h-[90vh] object-contain"
            />
          ) : (
            <div className="text-gray-500">Loading…</div>
          )}
        </div>

        {/* Info panel */}
        <div className="w-full md:w-80 flex flex-col p-5 gap-4 overflow-y-auto">
          {/* Close button */}
          <button
            onClick={close}
            className="absolute top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 text-sm transition-colors"
            aria-label="Close"
          >
            ✕
          </button>

          {/* Filename */}
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Filename</p>
            <p className="text-sm font-medium text-gray-800 dark:text-gray-200 break-all">{image.name}</p>
            {image.id.includes('/') && (
              <p className="text-xs text-gray-400 mt-0.5 break-all">
                {image.id.split('/').slice(0, -1).join('/')}
              </p>
            )}
          </div>

          {/* AI Description */}
          <div className="flex-1">
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">AI Description</p>
            {image.status === 'indexed' && (
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                {image.description}
              </p>
            )}
            {image.status === 'indexing' && (
              <div className="flex items-center gap-2 text-sm text-yellow-600 dark:text-yellow-400">
                <span className="inline-block w-3 h-3 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin" />
                Analyzing image…
              </div>
            )}
            {image.status === 'error' && (
              <div className="text-sm text-red-600 dark:text-red-400">
                <p className="font-medium">Analysis failed</p>
                <p className="text-xs mt-1">{image.errorMessage}</p>
              </div>
            )}
            {(image.status === 'idle' || image.status === 'error') && (
              <button
                onClick={() => analyzeOne(image.id)}
                disabled={!apiKey}
                title={!apiKey ? 'Add an API key in settings first' : 'Analyze this image with AI'}
                className="mt-3 w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
              >
                {image.status === 'error' ? '🔄 Retry Analysis' : '✨ Analyze Now'}
              </button>
            )}
          </div>

          {/* Status badge */}
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span className={
              image.status === 'indexed' ? 'text-green-600 dark:text-green-400 font-medium' :
              image.status === 'error' ? 'text-red-500' :
              image.status === 'indexing' ? 'text-yellow-600 dark:text-yellow-400' :
              'text-gray-400'
            }>
              {image.status === 'indexed' ? '✓ Indexed' :
               image.status === 'error' ? '✕ Error' :
               image.status === 'indexing' ? 'Analyzing…' :
               'Not yet analyzed'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
