import {useState} from 'react';
import {Check, Copy, X} from 'lucide-react';

export function JsonViewerModal({isOpen, onClose, games}) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const formattedJson = JSON.stringify(games, null, 2);

  function handleCopy() {
    if (!navigator.clipboard) return;
    navigator.clipboard
      .writeText(formattedJson)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {});
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="json-modal-title"
    >
      <div className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-2xl border border-[#E2E6EC] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E2E6EC] px-6 py-4">
          <div>
            <h2
              id="json-modal-title"
              className="font-display text-xl font-bold text-[#111827]"
            >
              games.json Catalog
            </h2>
            <p className="mt-0.5 text-xs text-[#64748B]">
              Each entry stores an HTML iframe snippet loaded directly into the player.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] hover:bg-[#F9FAFB]"
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              {copied ? 'Copied' : 'Copy JSON'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F4F5F7] hover:text-[#111827]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="overflow-auto bg-[#11161D] p-5 text-xs leading-relaxed text-[#E2E8F0]">
          <pre className="font-mono whitespace-pre-wrap break-words">
            {formattedJson}
          </pre>
        </div>
      </div>
    </div>
  );
}
