import { useState } from 'react';
import { useAppStore } from '../../store/appStore.jsx';

export default function ApiKeyInput() {
  const { state, dispatch } = useAppStore();
  const [show, setShow] = useState(false);

  function handleChange(e) {
    dispatch({ type: 'SET_API_KEY', key: e.target.value });
  }

  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
        OpenRouter API Key
      </label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={state.apiKey}
          onChange={handleChange}
          placeholder="sk-or-..."
          className="w-full pr-16 pl-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="button"
          onClick={() => setShow(s => !s)}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
        >
          {show ? 'Hide' : 'Show'}
        </button>
      </div>
      <p className="text-xs text-gray-400">
        Get a free key at{' '}
        <a
          href="https://openrouter.ai/keys"
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-indigo-500"
        >
          openrouter.ai/keys
        </a>
      </p>
    </div>
  );
}
