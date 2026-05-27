import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../../store/appStore.jsx';
import { useOpenRouter } from '../../hooks/useOpenRouter';

const STATUS_BADGE = {
  idle: null,
  indexing: (
    <span className="flex items-center gap-1 bg-yellow-500/90 text-white text-[10px] font-medium px-1.5 py-0.5 rounded-full">
      <span className="inline-block w-2 h-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
      Analyzing
    </span>
  ),
  indexed: (
    <span className="flex items-center gap-1 bg-green-600/90 text-white text-[10px] font-medium px-1.5 py-0.5 rounded-full">
      ✓ Indexed
    </span>
  ),
  error: (
    <span className="flex items-center gap-1 bg-red-600/90 text-white text-[10px] font-medium px-1.5 py-0.5 rounded-full">
      ✕ Error
    </span>
  ),
};

export default function ImageCard({ image }) {
  const { state, dispatch } = useAppStore();
  const { analyzeOne } = useOpenRouter();
  const containerRef = useRef(null);
  const [visible, setVisible] = useState(false);

  // Lazy load: create objectUrl only when card is visible
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || image.objectUrl) return;
    let url;
    image.fileHandle.getFile().then(file => {
      url = URL.createObjectURL(file);
      dispatch({ type: 'SET_IMAGE_URL', id: image.id, url });
    });
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [visible, image.fileHandle, image.id, image.objectUrl, dispatch]);

  function handleClick() {
    dispatch({ type: 'SELECT_IMAGE', id: image.id });
  }

  function handleAnalyze(e) {
    e.stopPropagation();
    analyzeOne(image.id);
  }

  const canAnalyze = state.apiKey && (image.status === 'idle' || image.status === 'error');

  return (
    <div
      ref={containerRef}
      onClick={handleClick}
      className="group relative aspect-square bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden cursor-pointer hover:ring-2 hover:ring-indigo-500 transition-all"
      title={image.name}
    >
      {image.objectUrl ? (
        <img
          src={image.objectUrl}
          alt={image.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-gray-600">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909" />
          </svg>
        </div>
      )}

      {/* Status badge */}
      {STATUS_BADGE[image.status] && (
        <div className="absolute bottom-1 left-1 pointer-events-none">
          {STATUS_BADGE[image.status]}
        </div>
      )}

      {/* Error tooltip */}
      {image.status === 'error' && image.errorMessage && (
        <div className="absolute inset-x-0 bottom-0 bg-red-900/90 text-white text-[10px] px-2 py-1 hidden group-hover:block leading-tight">
          {image.errorMessage}
        </div>
      )}

      {/* Analyze on hover (idle / error state, key present) */}
      {canAnalyze && (
        <button
          onClick={handleAnalyze}
          className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity text-white text-xs font-semibold"
        >
          Analyze
        </button>
      )}

      {/* Filename on hover for indexed images */}
      {image.status === 'indexed' && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent pt-6 pb-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <p className="text-white text-[10px] truncate">{image.name}</p>
        </div>
      )}
    </div>
  );
}
