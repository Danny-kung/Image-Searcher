import { useFileSystem } from '../../hooks/useFileSystem';

export default function FolderPicker() {
  const { openFolder } = useFileSystem();

  return (
    <div className="flex flex-col items-center justify-center flex-1 gap-8 px-4 py-16">
      {/* Icon */}
      <div className="w-24 h-24 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
        <svg className="w-12 h-12 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3 21h18M3 10.5h18M3 7.5h18" />
        </svg>
      </div>

      <div className="text-center max-w-md">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Image Searcher
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-base">
          Open a folder to browse your images and search by their visual content — powered by AI.
        </p>
      </div>

      <button
        onClick={openFolder}
        className="px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-base transition-colors shadow-lg shadow-indigo-200 dark:shadow-none"
      >
        📁 Open Folder
      </button>

      <p className="text-xs text-gray-400 text-center max-w-xs">
        Requires Chrome or Edge (File System Access API).
        Your images never leave your device.
      </p>
    </div>
  );
}
