import { useAppStore } from '../../store/appStore.jsx';
import { FREE_VISION_MODELS } from '../../constants/models';

export default function ModelSelector() {
  const { state, dispatch } = useAppStore();

  function handleChange(e) {
    dispatch({ type: 'SET_MODEL', model: e.target.value });
  }

  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
        Vision Model
      </label>
      <select
        value={state.selectedModel}
        onChange={handleChange}
        className="w-full px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        {FREE_VISION_MODELS.map(m => (
          <option key={m.id} value={m.id}>{m.label}</option>
        ))}
      </select>
    </div>
  );
}
