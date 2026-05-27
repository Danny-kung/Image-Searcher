import { useAppStore } from '../../store/appStore.jsx';
import { useOpenRouter } from '../../hooks/useOpenRouter';
import ProgressBar from './ProgressBar';

export default function IndexingPanel() {
  const { state } = useAppStore();
  const { indexAll, stopIndexing } = useOpenRouter();
  const { images, apiKey, isIndexingAll, indexingProgress } = state;

  const indexed = images.filter(img => img.status === 'indexed').length;
  const total = images.length;
  const idleCount = images.filter(img => img.status === 'idle').length;
  const hasKey = !!apiKey;

  return (
    <div className="flex flex-wrap items-center gap-3 px-4 py-3 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 text-sm">
      {/* Stats */}
      <span className="text-gray-500 shrink-0">
        <span className="font-semibold text-gray-700 dark:text-gray-300">{indexed}</span>
        {' '}/{' '}
        <span className="font-semibold text-gray-700 dark:text-gray-300">{total}</span>
        {' '}indexed
      </span>

      {/* Progress bar (only during indexing) */}
      {isIndexingAll && (
        <div className="flex-1 min-w-32">
          <ProgressBar done={indexingProgress.done} total={indexingProgress.total} />
        </div>
      )}

      {/* Spacer */}
      {!isIndexingAll && <span className="flex-1" />}

      {/* No API key warning */}
      {!hasKey && (
        <span className="text-xs text-amber-600 dark:text-amber-400">
          ⚠ Add your OpenRouter key in settings to analyze images
        </span>
      )}

      {/* Index All / Stop button */}
      {isIndexingAll ? (
        <button
          onClick={stopIndexing}
          className="px-4 py-1.5 rounded-lg bg-red-100 hover:bg-red-200 dark:bg-red-900/40 dark:hover:bg-red-900/70 text-red-700 dark:text-red-300 font-medium text-xs transition-colors"
        >
          Stop
        </button>
      ) : (
        <button
          onClick={indexAll}
          disabled={!hasKey || idleCount === 0}
          title={
            !hasKey
              ? 'Add an OpenRouter API key first'
              : idleCount === 0
              ? 'All images are already indexed'
              : `Analyze ${idleCount} un-indexed image${idleCount !== 1 ? 's' : ''}`
          }
          className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium text-xs transition-colors"
        >
          Index All {idleCount > 0 && `(${idleCount})`}
        </button>
      )}
    </div>
  );
}
