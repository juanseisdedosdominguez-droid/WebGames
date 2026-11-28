import {useEffect, useMemo, useState} from 'react';
import {Heart, Play, Search, Shuffle} from 'lucide-react';
import {AddGameModal} from './components/AddGameModal';
import {GameCover} from './components/GameCover';
import {GameTheater} from './components/GameTheater';
import {JsonViewerModal} from './components/JsonViewerModal';

const FAVORITES_KEY = 'pocketarcade_favorites_v1';
const CUSTOM_GAMES_KEY = 'pocketarcade_custom_games_v1';

const FILTER_TABS = ['All', 'Arcade', 'Puzzle', 'Strategy', 'Favorites'];

export default function App() {
  const [baseGames, setBaseGames] = useState([]);
  const [customGames, setCustomGames] = useState(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_GAMES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [favorites, setFavorites] = useState(() => {
    try {
      const raw = localStorage.getItem(FAVORITES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGame, setSelectedGame] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);

  async function fetchGamesCatalog() {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch('/games.json');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      setBaseGames(Array.isArray(data) ? data : []);
    } catch {
      setLoadError('Could not load games.json catalog.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchGamesCatalog();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_GAMES_KEY, JSON.stringify(customGames));
    } catch {}
  }, [customGames]);

  const allGames = useMemo(
    () => [...baseGames, ...customGames],
    [baseGames, customGames],
  );

  const featuredGame = useMemo(
    () => allGames.find((g) => g.featured) || allGames[0] || null,
    [allGames],
  );

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allGames.filter((game) => {
      if (activeTab === 'Favorites' && !favorites.includes(game.id)) {
        return false;
      }
      if (
        activeTab !== 'All' &&
        activeTab !== 'Favorites' &&
        game.category !== activeTab
      ) {
        return false;
      }
      if (!q) return true;
      return (
        game.title.toLowerCase().includes(q) ||
        game.category.toLowerCase().includes(q) ||
        game.description.toLowerCase().includes(q)
      );
    });
  }, [allGames, activeTab, favorites, searchQuery]);

  function toggleFavorite(id) {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  function handleSelectGame(game) {
    setSelectedGame(game);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }

  function handleLaunchRandom() {
    if (!allGames.length) return;
    const pool = selectedGame
      ? allGames.filter((g) => g.id !== selectedGame.id)
      : allGames;
    const pick = pool[Math.floor(Math.random() * pool.length)] || allGames[0];
    handleSelectGame(pick);
  }

  function handleAddGame(newGame) {
    setCustomGames((prev) => [newGame, ...prev]);
    setSelectedGame(newGame);
  }

  function handleDeleteCustom(id) {
    setCustomGames((prev) => prev.filter((g) => g.id !== id));
    if (selectedGame?.id === id) {
      setSelectedGame(null);
    }
  }

  function handleNavClick(tab) {
    setSelectedGame(null);
    setActiveTab(tab);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F5F7] text-[#111827]">
      <header className="border-b border-[#E2E6EC] bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => handleNavClick('All')}
            className="font-display text-xl font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9481E]"
          >
            PocketArcade
          </button>

          <nav
            aria-label="Primary categories"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525E70]"
          >
            <button
              type="button"
              onClick={() => handleNavClick('All')}
              className={`py-1 transition-colors hover:text-[#111827] hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0 ${
                !selectedGame && activeTab === 'All'
                  ? 'text-[#111827] underline decoration-[#D9481E] decoration-2 underline-offset-8'
                  : ''
              }`}
            >
              All Games
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('Arcade')}
              className={`py-1 transition-colors hover:text-[#111827] hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0 ${
                !selectedGame && activeTab === 'Arcade'
                  ? 'text-[#111827] underline decoration-[#D9481E] decoration-2 underline-offset-8'
                  : ''
              }`}
            >
              Arcade
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('Puzzle')}
              className={`py-1 transition-colors hover:text-[#111827] hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0 ${
                !selectedGame && activeTab === 'Puzzle'
                  ? 'text-[#111827] underline decoration-[#D9481E] decoration-2 underline-offset-8'
                  : ''
              }`}
            >
              Puzzle
            </button>
            <button
              type="button"
              onClick={() => handleNavClick('Favorites')}
              className={`py-1 transition-colors hover:text-[#111827] hover:underline hover:underline-offset-8 whitespace-nowrap shrink-0 ${
                !selectedGame && activeTab === 'Favorites'
                  ? 'text-[#111827] underline decoration-[#D9481E] decoration-2 underline-offset-8'
                  : ''
              }`}
            >
              Favorites
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="min-h-[40px] rounded-lg bg-[#D9481E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#C23E17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9481E] whitespace-nowrap shrink-0"
            >
              Add Game
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {selectedGame ? (
          <GameTheater
            game={selectedGame}
            allGames={allGames}
            isFavorite={favorites.includes(selectedGame.id)}
            onToggleFavorite={toggleFavorite}
            onSelectGame={handleSelectGame}
            onBack={() => setSelectedGame(null)}
            onDeleteCustom={handleDeleteCustom}
            onOpenJson={() => setIsJsonModalOpen(true)}
          />
        ) : (
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
            {featuredGame && (
              <section
                aria-label="Featured game"
                className="mb-10 grid grid-cols-1 items-stretch gap-8 rounded-2xl border border-[#E2E6EC] bg-white p-6 sm:p-8 lg:grid-cols-12"
              >
                <div className="flex flex-col justify-center lg:col-span-6">
                  <p className="text-xs font-medium text-[#D9481E]">
                    Featured Game · {featuredGame.category}
                  </p>
                  <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#111827] [text-wrap:balance] sm:text-4xl">
                    {featuredGame.title}
                  </h1>
                  <p className="mt-3 max-w-xl text-base leading-relaxed text-[#4B5563]">
                    {featuredGame.description}
                  </p>
                  <p className="mt-4 text-xs text-[#64748B]">
                    {featuredGame.controls} · Instant HTML5 Iframe
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleSelectGame(featuredGame)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D9481E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C23E17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9481E] whitespace-nowrap shrink-0"
                    >
                      <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                      Play Now
                    </button>
                    <button
                      type="button"
                      onClick={handleLaunchRandom}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E2E6EC] bg-white px-4 py-2.5 text-sm font-medium text-[#111827] transition-colors hover:bg-[#F9FAFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9481E] whitespace-nowrap shrink-0"
                    >
                      <Shuffle className="h-4 w-4" aria-hidden="true" />
                      Random Game
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <button
                    type="button"
                    onClick={() => handleSelectGame(featuredGame)}
                    aria-label={`Launch ${featuredGame.title}`}
                    className="group block h-full w-full overflow-hidden rounded-xl border border-[#E2E6EC] bg-[#192029] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9481E]"
                  >
                    <GameCover
                      game={featuredGame}
                      className="aspect-[4/3] w-full lg:h-full"
                    />
                  </button>
                </div>
              </section>
            )}

            <section aria-label="Game library">
              <div className="mb-6 flex flex-col gap-4 border-b border-[#E2E6EC] pb-5 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#E9ECF0] p-1">
                  {FILTER_TABS.map((tab) => {
                    const isActive = activeTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setActiveTab(tab)}
                        className={`min-h-[36px] rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#D9481E] ${
                          isActive
                            ? 'bg-white text-[#111827] shadow-xs'
                            : 'text-[#525E70] hover:text-[#111827]'
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="relative flex-1 sm:w-64 sm:flex-none">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search games..."
                      aria-label="Search games"
                      className="min-h-[40px] w-full rounded-lg border border-[#E2E6EC] bg-white py-2 pr-3 pl-9 text-sm text-[#111827] placeholder-[#64748B] focus:border-[#D9481E] focus:outline-none"
                    />
                  </div>

                  <span className="font-mono text-xs font-medium text-[#525E70] tabular-nums whitespace-nowrap shrink-0">
                    {filteredGames.length}{' '}
                    {filteredGames.length === 1 ? 'Game' : 'Games'}
                  </span>
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {Array.from({length: 4}).map((_, idx) => (
                    <div
                      key={idx}
                      className="overflow-hidden rounded-xl border border-[#E2E6EC] bg-white"
                    >
                      <div className="aspect-[4/3] w-full bg-[#E5E7EB]" />
                      <div className="space-y-2 p-4">
                        <div className="h-3 w-24 rounded bg-[#E5E7EB]" />
                        <div className="h-5 w-36 rounded bg-[#E5E7EB]" />
                        <div className="h-4 w-full rounded bg-[#F1F5F9]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : loadError ? (
                <div className="rounded-xl border border-[#E2E6EC] bg-white p-10 text-center">
                  <p className="font-display text-lg font-semibold text-[#111827]">
                    {loadError}
                  </p>
                  <button
                    type="button"
                    onClick={fetchGamesCatalog}
                    className="mt-4 min-h-[40px] rounded-lg bg-[#D9481E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#C23E17]"
                  >
                    Retry
                  </button>
                </div>
              ) : filteredGames.length === 0 ? (
                <div className="rounded-xl border border-[#E2E6EC] bg-white p-12 text-center">
                  <p className="font-display text-lg font-semibold text-[#111827]">
                    No games match this filter
                  </p>
                  <p className="mt-1 text-sm text-[#525E70]">
                    {activeTab === 'Favorites'
                      ? 'Save any game with the heart button to build your quick-play list.'
                      : 'Try clearing your search or switching back to all categories.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('All');
                      setSearchQuery('');
                    }}
                    className="mt-4 min-h-[40px] rounded-lg border border-[#E2E6EC] bg-white px-4 py-2 text-sm font-medium text-[#111827] hover:bg-[#F9FAFB]"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredGames.map((game) => {
                    const isFav = favorites.includes(game.id);
                    return (
                      <article
                        key={game.id}
                        className="group flex flex-col overflow-hidden rounded-xl border border-[#E2E6EC] bg-white transition-transform duration-150 hover:-translate-y-0.5"
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectGame(game)}
                          aria-label={`Play ${game.title}`}
                          className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9481E]"
                        >
                          <GameCover
                            game={game}
                            className="aspect-[4/3] w-full border-b border-[#E2E6EC]"
                          />
                        </button>

                        <div className="flex flex-1 flex-col p-4">
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => handleSelectGame(game)}
                              className="text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9481E]"
                            >
                              <div className="text-xs text-[#64748B]">
                                {game.category}
                                <span aria-hidden="true" className="mx-1.5">
                                  ·
                                </span>
                                {game.controls}
                              </div>
                              <h2 className="mt-1 font-display text-lg font-semibold text-[#111827] group-hover:text-[#D9481E]">
                                {game.title}
                              </h2>
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleFavorite(game.id)}
                              aria-label={
                                isFav
                                  ? `Remove ${game.title} from favorites`
                                  : `Save ${game.title} to favorites`
                              }
                              aria-pressed={isFav}
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9481E] ${
                                isFav
                                  ? 'text-[#D9481E] hover:bg-[#D9481E]/10'
                                  : 'text-[#94A3B8] hover:bg-[#F4F5F7] hover:text-[#475569]'
                              }`}
                            >
                              <Heart
                                className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`}
                                aria-hidden="true"
                              />
                            </button>
                          </div>

                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#525E70]">
                            {game.description}
                          </p>

                          <div className="mt-auto pt-4">
                            <button
                              type="button"
                              onClick={() => handleSelectGame(game)}
                              className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-[#E2E6EC] bg-[#F9FAFB] px-4 py-2 text-sm font-semibold text-[#111827] transition-colors hover:border-[#D9481E] hover:bg-[#D9481E] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D9481E]"
                            >
                              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                              Play Game
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>

      <footer className="border-t border-[#E2E6EC] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm text-[#525E70] sm:px-6 lg:px-8">
          <p>
            PocketArcade · HTML, CSS &amp; JavaScript games loaded from{' '}
            <code className="font-mono text-xs text-[#111827]">games.json</code>
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setIsJsonModalOpen(true)}
              className="font-medium text-[#111827] underline decoration-[#CBD5E1] underline-offset-4 transition-colors hover:text-[#D9481E] hover:decoration-[#D9481E]"
            >
              View games.json
            </button>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="font-medium text-[#111827] underline decoration-[#CBD5E1] underline-offset-4 transition-colors hover:text-[#D9481E] hover:decoration-[#D9481E]"
            >
              Add Custom Iframe
            </button>
          </div>
        </div>
      </footer>

      <AddGameModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddGame={handleAddGame}
      />

      <JsonViewerModal
        isOpen={isJsonModalOpen}
        onClose={() => setIsJsonModalOpen(false)}
        games={allGames}
      />
    </div>
  );
}
