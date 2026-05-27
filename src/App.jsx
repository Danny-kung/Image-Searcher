import { useState } from 'react';
import { useAppStore } from './store/appStore';
import { useFileSystem } from './hooks/useFileSystem';
import FolderPicker from './components/FolderPicker/FolderPicker';
import ImageGrid from './components/ImageGrid/ImageGrid';
import IndexingPanel from './components/IndexingPanel/IndexingPanel';
import SearchBar from './components/SearchBar/SearchBar';
import ImageModal from './components/Modals/ImageModal';
import ApiKeyInput from './components/Settings/ApiKeyInput';
import ModelSelector from './components/Settings/ModelSelector';

// Browser compatibility check
const SUPPORTED = typeof window !== 'undefined' && 'showDirectoryPicker' in window;

function BrowserWarning() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-amber-50 dark:bg-gray-950 p-8">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-8 max-w-md text-center">
        <div className="text-5xl mb-4">⚠️</div>
        <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Browser Not Supported
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-sm">
          Image Searcher requires the{' '}
          <strong>File System Access API</strong>, which is only available in{' '}
          <strong>Chrome</strong> or <strong>Edge</strong>.
        </p>
        <p className="text-gray-400 text-xs mt-4">
          Please open this app in Chrome or Edge.
        </p>
      </div>
    </div>
  );
}

function SettingsPanel({ open, onClose }) {
  if (!open) return null;
  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-30 bg-black/30"
        onClick={onClose}
      />
      {/* Panel */}
      <div className="fixed right-0 top-0 bottom-0 z-40 w-80 bg-white dark:bg-gray-900 shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="font-semibold text-gray-800 dark:text-gray-200">Settings</h2>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 text-sm"
          >
            ✕
          </button>
        </div>
        <div className="flex flex-col gap-6 p-5 overflow-y-auto flex-1">
          <ApiKeyInput />
          <ModelSelector />
        </div>
      </div>
    </>
  );
}

function MainApp() {
  const { state } = useAppStore();
  const { openFolder } = useFileSystem();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const hasFolder = !!state.directoryHandle;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="flex items-center gap-3 px-4 py-2.5 max-w-screen-2xl mx-auto">
          {/* Logo + title */}
          <span className="text-xl">🖼️</span>
          <span className="font-bold text-base text-gray-800 dark:text-gray-100 shrink-0">
            Image Searcher
          </span>

          {/* Folder name */}
          {state.folderName && (
            <span className="text-sm text-gray-400 truncate hidden sm:block">
              / {state.folderName}
            </span>
          )}

          {/* Search (only when folder is open) */}
          {hasFolder && (
            <div className="flex-1 flex justify-center">
              <SearchBar />
            </div>
          )}

          {!hasFolder && <span className="flex-1" />}

          {/* Change folder */}
          {hasFolder && (
            <button
              onClick={openFolder}
              className="shrink-0 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 text-xs text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              📁 Change Folder
            </button>
          )}

          {/* Settings gear */}
          <button
            onClick={() => setSettingsOpen(true)}
            className="shrink-0 w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-gray-500"
            title="Settings"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 010 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 010-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </header>

      {/* Indexing bar (only when folder open) */}
      {hasFolder && <IndexingPanel />}

      {/* Main content */}
      <main className="flex-1 max-w-screen-2xl w-full mx-auto px-4 py-4">
        {hasFolder ? <ImageGrid /> : <FolderPicker />}
      </main>

      {/* Settings panel */}
      <SettingsPanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />

      {/* Image modal */}
      <ImageModal />
    </div>
  );
}

export default function App() {
  if (!SUPPORTED) return <BrowserWarning />;
  return <MainApp />;
}
