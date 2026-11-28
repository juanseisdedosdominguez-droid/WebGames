import {useMemo, useRef, useState} from 'react';
import {
  ArrowLeft,
  Check,
  Code2,
  Heart,
  Maximize2,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {parseIframeString} from '../utils/iframeParser';
import {GameCover} from './GameCover';

export function GameTheater({
  game,
  allGames,
  isFavorite,
  onToggleFavorite,
  onSelectGame,
  onBack,
  onDeleteCustom,
  onOpenJson,
}) {
  const [reloadKey, setReloadKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const stageRef = useRef(null);

  const parsedIframe = useMemo(
    () => parseIframeString(game.iframe, game.title),
    [game.iframe, game.title],
  );

  const relatedGames = useMemo(
    () => allGames.filter((item) => item.id !== game.id).slice(0, 4),
    [allGames, game.id],
  );

  function handleFullscreen() {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  }

  function handleCopyIframe() {
    if (!navigator.clipboard) return;
    navigator.clipboard
      .writeText(game.iframe)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {});
  }

  return (
    <section aria-label={`${game.title} game player`} className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2E6EC] bg-white px-4 py-2 text-sm font-medium text-[#111827] transition-colors hover:bg-[#F9FAFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9481E] whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All Games
          </button>

          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
              {game.title}
            </h1>
            <p className="mt-0.5 text-sm text-[#525E70]">
              <span>{game.category}</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>{game.controls}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] transition-colors hover:bg-[#F9FAFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9481E] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Restart
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(game.id)}
            aria-pressed={isFavorite}
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9481E] whitespace-nowrap shrink-0 ${
              isFavorite
                ? 'border-[#D9481E] bg-[#D9481E]/10 text-[#B83914]'
                : 'border-[#E2E6EC] bg-white text-[#111827] hover:bg-[#F9FAFB]'
            }`}
          >
            <Heart
              className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
            {isFavorite ? 'Saved' : 'Favorite'}
          </button>

          <button
            type="button"
            onClick={handleCopyIframe}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2 text-sm font-medium text-[#111827] transition-colors hover:bg-[#F9FAFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9481E] whitespace-nowrap shrink-0"
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            ) : (
              <Code2 className="h-4 w-4" aria-hidden="true" />
            )}
            {copied ? 'Copied Iframe' : 'Copy Iframe'}
          </button>

          <button
            type="button"
            onClick={handleFullscreen}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D9481E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#C23E17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9481E] whitespace-nowrap shrink-0"
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
            Fullscreen
          </button>

          {game.isCustom && onDeleteCustom && (
            <button
              type="button"
              onClick={() => onDeleteCustom(game.id)}
              aria-label={`Remove ${game.title}`}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Remove
            </button>
          )}
        </div>
      </div>

      <div
        ref={stageRef}
        className="overflow-hidden rounded-2xl border border-[#26303D] bg-[#11161D] shadow-sm"
      >
        {parsedIframe ? (
          <iframe
            key={`${game.id}-${reloadKey}`}
            src={parsedIframe.src}
            title={parsedIframe.title}
            allow={parsedIframe.allow}
            allowFullScreen={parsedIframe.allowFullScreen}
            className="h-[580px] w-full border-0 bg-[#11161D] sm:h-[640px]"
          />
        ) : (
          <div className="flex h-[480px] flex-col items-center justify-center p-8 text-center text-[#94A3B8]">
            <p className="font-display text-lg font-semibold text-white">
              Unable to load game iframe
            </p>
            <p className="mt-2 max-w-md text-sm">
              The iframe entry in games.json must use a valid local path or an HTTPS URL.
            </p>
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E6EC] pb-6 text-sm text-[#525E70]">
        <p className="max-w-2xl leading-relaxed">{game.description}</p>
        <button
          type="button"
          onClick={onOpenJson}
          className="font-mono text-xs font-medium text-[#111827] underline decoration-[#CBD5E1] underline-offset-4 transition-colors hover:text-[#D9481E] hover:decoration-[#D9481E] whitespace-nowrap shrink-0"
        >
          Inspect games.json entry
        </button>
      </div>

      {relatedGames.length > 0 && (
        <div className="mt-8">
          <h2 className="font-display text-lg font-semibold text-[#111827]">
            Play Another Game
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedGames.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectGame(item)}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E6EC] bg-white text-left transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9481E]"
              >
                <GameCover game={item} className="aspect-[4/3] w-full" />
                <div className="p-4">
                  <div className="text-xs text-[#64748B]">
                    {item.category} · {item.controls}
                  </div>
                  <div className="mt-1 font-display text-base font-semibold text-[#111827] group-hover:text-[#D9481E]">
                    {item.title}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
