import { createContext, useContext, useReducer } from 'react';
import { DEFAULT_MODEL } from '../constants/models';

// ── Initial state ──────────────────────────────────────────────────────────────
const initialState = {
  directoryHandle: null,
  folderName: '',
  images: [],            // [{ id, fileHandle, objectUrl, name, status, description, errorMessage }]
  query: '',
  isIndexingAll: false,
  indexingProgress: { done: 0, total: 0 },
  apiKey: localStorage.getItem('openrouter_api_key') || '',
  selectedModel: localStorage.getItem('openrouter_model') || DEFAULT_MODEL,
  selectedImageId: null,
};

// ── Reducer ────────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case 'SET_DIRECTORY':
      return {
        ...state,
        directoryHandle: action.directoryHandle,
        folderName: action.folderName,
        images: action.images,
        query: '',
        selectedImageId: null,
        isIndexingAll: false,
        indexingProgress: { done: 0, total: 0 },
      };

    case 'SET_IMAGE_URL':
      return {
        ...state,
        images: state.images.map(img =>
          img.id === action.id ? { ...img, objectUrl: action.url } : img
        ),
      };

    case 'SET_IMAGE_STATUS':
      return {
        ...state,
        images: state.images.map(img =>
          img.id === action.id
            ? {
                ...img,
                status: action.status,
                description: action.description ?? img.description,
                errorMessage: action.errorMessage ?? img.errorMessage,
              }
            : img
        ),
      };

    case 'SET_QUERY':
      return { ...state, query: action.query };

    case 'SET_INDEXING_ALL':
      return { ...state, isIndexingAll: action.value };

    case 'SET_INDEXING_PROGRESS':
      return { ...state, indexingProgress: action.progress };

    case 'SET_API_KEY':
      localStorage.setItem('openrouter_api_key', action.key);
      return { ...state, apiKey: action.key };

    case 'SET_MODEL':
      localStorage.setItem('openrouter_model', action.model);
      return { ...state, selectedModel: action.model };

    case 'SELECT_IMAGE':
      return { ...state, selectedImageId: action.id };

    case 'DESELECT_IMAGE':
      return { ...state, selectedImageId: null };

    default:
      return state;
  }
}

// ── Context ────────────────────────────────────────────────────────────────────
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore must be used inside AppProvider');
  return ctx;
}
