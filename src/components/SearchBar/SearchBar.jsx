import { useRef } from 'react';
import { useAppStore } from '../../store/appStore.jsx';
import { SEARCH_DEBOUNCE_MS } from '../../constants/models';

export default function SearchBar() {
  const { state, dispatch } = useAppStore();
  const timerRef = useRef(null);

  function handleChange(e) {
    const value = e.target.value;
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      dispatch({ type: 'SET_QUERY', query: value });
    }, SEARCH_DEBOUNCE_MS);
  }

  function handleClear() {
    dispatch({ type: 'SET_QUERY', query: '' });
    // Also clear the input's visual value
    const input = document.getElementById('search-input');
    if (input) input.value = '';
  }

  return (
    <div className="relative flex-1 max-w-xl">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35M17 11A6 6 0 111 11a6 6 0 0116 0z" />
        </svg>
      </div>
      <input
        id="search-input"
        type="text"
        defaultValue={state.query}
        onChange={handleChange}
        placeholder="Search by image content…"
        className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-400"
      />
      {state.query && (
        <button
          onClick={handleClear}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
}
