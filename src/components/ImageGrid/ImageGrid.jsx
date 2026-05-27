import { useSearch } from '../../hooks/useSearch';
import { useAppStore } from '../../store/appStore.jsx';
import ImageCard from './ImageCard';

export default function ImageGrid() {
  const { filteredImages, total } = useSearch();
  const { state } = useAppStore();
  const { query } = state;

  if (filteredImages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center flex-1 py-24 text-gray-400">
        {query ? (
          <>
            <span className="text-5xl mb-4">🔍</span>
            <p className="text-lg font-medium">No images match &ldquo;{query}&rdquo;</p>
            <p className="text-sm mt-1">Try a different search term</p>
          </>
        ) : (
          <>
            <span className="text-5xl mb-4">📭</span>
            <p className="text-lg font-medium">No images found in this folder</p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {query && (
        <p className="text-sm text-gray-500 px-1">
          Showing <span className="font-semibold text-gray-700 dark:text-gray-300">{filteredImages.length}</span> of{' '}
          <span className="font-semibold text-gray-700 dark:text-gray-300">{total}</span> images
        </p>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2">
        {filteredImages.map(img => (
          <ImageCard key={img.id} image={img} />
        ))}
      </div>
    </div>
  );
}
