import {useState} from 'react';
import {X} from 'lucide-react';
import {buildIframeSnippet, parseIframeString} from '../utils/iframeParser';

export function AddGameModal({isOpen, onClose, onAddGame}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Arcade');
  const [controls, setControls] = useState('Keyboard & Mouse');
  const [description, setDescription] = useState('');
  const [iframeInput, setIframeInput] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Enter a game title.');
      return;
    }

    const parsed = parseIframeString(iframeInput, cleanTitle);
    if (!parsed) {
      setError('Paste a valid <iframe> tag or an HTTPS / local /games/ URL.');
      return;
    }

    const normalizedIframe = buildIframeSnippet(parsed.src, cleanTitle);

    const slug = cleanTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    onAddGame({
      id: `${slug || 'custom-game'}-${Date.now()}`,
      title: cleanTitle,
      category,
      description:
        description.trim() ||
        'Custom unblocked iframe game stored locally in your catalog.',
      controls: controls.trim() || 'Keyboard & Mouse',
      aspectRatio: '4:3',
      svgKey: 'custom',
      iframe: normalizedIframe,
      isCustom: true,
    });

    setTitle('');
    setCategory('Arcade');
    setControls('Keyboard & Mouse');
    setDescription('');
    setIframeInput('');
    setError('');
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-game-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#E2E6EC] bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E2E6EC] pb-4">
          <h2
            id="add-game-title"
            className="font-display text-xl font-bold text-[#111827]"
          >
            Add Iframe Game
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F4F5F7] hover:text-[#111827]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="game-title"
              className="block text-sm font-medium text-[#111827]"
            >
              Game Title
            </label>
            <input
              id="game-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Retro Slope"
              className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D9481E] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="game-category"
                className="block text-sm font-medium text-[#111827]"
              >
                Category
              </label>
              <select
                id="game-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] bg-white px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D9481E] focus:outline-none"
              >
                <option value="Arcade">Arcade</option>
                <option value="Puzzle">Puzzle</option>
                <option value="Strategy">Strategy</option>
                <option value="Custom">Custom</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="game-controls"
                className="block text-sm font-medium text-[#111827]"
              >
                Controls Hint
              </label>
              <input
                id="game-controls"
                type="text"
                value={controls}
                onChange={(e) => setControls(e.target.value)}
                placeholder="Arrow Keys or Mouse"
                className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D9481E] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="game-iframe"
              className="block text-sm font-medium text-[#111827]"
            >
              Iframe HTML or Embed URL
            </label>
            <textarea
              id="game-iframe"
              rows={3}
              value={iframeInput}
              onChange={(e) => setIframeInput(e.target.value)}
              placeholder='<iframe src="/games/snake.html" title="My Game" allowfullscreen></iframe>'
              className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] px-3.5 py-2.5 font-mono text-xs text-[#111827] focus:border-[#D9481E] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="game-desc"
              className="block text-sm font-medium text-[#111827]"
            >
              Short Description
            </label>
            <input
              id="game-desc"
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional summary shown on the game card"
              className="mt-1.5 w-full rounded-lg border border-[#D1D5DB] px-3.5 py-2.5 text-sm text-[#111827] focus:border-[#D9481E] focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 border-t border-[#E2E6EC] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-lg border border-[#E2E6EC] bg-white px-4 py-2 text-sm font-medium text-[#111827] hover:bg-[#F9FAFB]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-[#D9481E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#C23E17]"
            >
              Save Game
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
