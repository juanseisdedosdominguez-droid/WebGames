import {buildIframeSnippet, parseIframeString} from './iframeParser.js';

const FAVORITES_KEY = 'pocketarcade_favorites_v1';
const CUSTOM_GAMES_KEY = 'pocketarcade_custom_games_v1';
const FILTER_TABS = ['All', 'Arcade', 'Puzzle', 'Strategy', 'Favorites'];

const state = {
  baseGames: [],
  customGames: readStorage(CUSTOM_GAMES_KEY, []),
  favorites: readStorage(FAVORITES_KEY, []),
  loading: true,
  loadError: null,
  activeTab: 'All',
  searchQuery: '',
  selectedGameId: null,
  reloadKey: 0,
  isAddModalOpen: false,
  isJsonModalOpen: false,
  copiedIframe: false,
  copiedJson: false,
  loadedFromPublicDir: false,
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function iconSvg(name, extraClass = '') {
  const attrs = `width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${extraClass}"`;
  switch (name) {
    case 'play':
      return `<svg ${attrs} style="fill:currentColor"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg>`;
    case 'shuffle':
      return `<svg ${attrs}><path d="M2 18h1.4c1.3 0 2.5-.6 3.3-1.7l6.1-8.6c.7-1.1 2-1.7 3.3-1.7H22"></path><path d="m18 2 4 4-4 4"></path><path d="M2 6h1.9c1.5 0 2.9.9 3.6 2.2"></path><path d="M22 18h-5.9c-1.3 0-2.6-.7-3.3-1.8l-.5-.8"></path><path d="m18 14 4 4-4 4"></path></svg>`;
    case 'search':
      return `<svg ${attrs}><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>`;
    case 'heart':
      return `<svg ${attrs}><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg>`;
    case 'heart-filled':
      return `<svg ${attrs} style="fill:currentColor"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg>`;
    case 'arrow-left':
      return `<svg ${attrs}><path d="m12 19-7-7 7-7"></path><path d="M19 12H5"></path></svg>`;
    case 'rotate':
      return `<svg ${attrs}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>`;
    case 'maximize':
      return `<svg ${attrs}><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" x2="14" y1="3" y2="10"></line><line x1="3" x2="10" y1="21" y2="14"></line></svg>`;
    case 'code':
      return `<svg ${attrs}><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`;
    case 'copy':
      return `<svg ${attrs}><rect width="14" height="14" x="8" y="8" rx="2" ry="2"></rect><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"></path></svg>`;
    case 'check':
      return `<svg ${attrs} style="color:#059669"><path d="M20 6 9 17l-5-5"></path></svg>`;
    case 'trash':
      return `<svg ${attrs}><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>`;
    case 'x':
      return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>`;
    case 'gamepad':
      return `<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#D9481E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6" x2="10" y1="11" y2="11"></line><line x1="8" x2="8" y1="9" y2="13"></line><line x1="15" x2="15.01" y1="12" y2="12"></line><line x1="18" x2="18.01" y1="10" y2="10"></line><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"></path></svg>`;
    default:
      return '';
  }
}

function renderCoverHtml(game) {
  if (game.thumbnail) {
    return `
      <div class="cover-frame">
        <img
          src="${escapeHtml(game.thumbnail)}"
          alt="${escapeHtml(game.title)} game artwork"
          referrerpolicy="no-referrer"
          loading="lazy"
          class="cover-img"
          data-fallback-title="${escapeHtml(game.title)}"
        />
      </div>
    `;
  }

  if (game.svgKey === 'pong') {
    return `
      <div class="cover-frame">
        <svg viewBox="0 0 400 300" style="width:100%;height:100%;background:#11161D;display:block;" role="img" aria-label="${escapeHtml(game.title)} geometric illustration">
          <rect width="400" height="300" fill="#11161D" />
          <line x1="200" y1="24" x2="200" y2="276" stroke="#26303D" stroke-width="4" stroke-dasharray="10 10" />
          <rect x="44" y="84" width="16" height="92" rx="4" fill="#E2E8F0" />
          <rect x="340" y="132" width="16" height="92" rx="4" fill="#D9481E" />
          <circle cx="246" cy="118" r="11" fill="#FFFFFF" />
          <line x1="210" y1="138" x2="232" y2="126" stroke="#475569" stroke-width="3" stroke-linecap="round" />
        </svg>
      </div>
    `;
  }

  if (game.svgKey === 'memory') {
    return `
      <div class="cover-frame">
        <svg viewBox="0 0 400 300" style="width:100%;height:100%;background:#192029;display:block;" role="img" aria-label="${escapeHtml(game.title)} geometric illustration">
          <rect width="400" height="300" fill="#192029" />
          <rect x="64" y="42" width="76" height="96" rx="10" fill="#242E3B" stroke="#334155" stroke-width="2" />
          <rect x="162" y="42" width="76" height="96" rx="10" fill="#122B24" stroke="#10B981" stroke-width="2" />
          <rect x="260" y="42" width="76" height="96" rx="10" fill="#242E3B" stroke="#D9481E" stroke-width="2" />
          <rect x="64" y="162" width="76" height="96" rx="10" fill="#122B24" stroke="#10B981" stroke-width="2" />
          <rect x="162" y="162" width="76" height="96" rx="10" fill="#242E3B" stroke="#334155" stroke-width="2" />
          <rect x="260" y="162" width="76" height="96" rx="10" fill="#242E3B" stroke="#334155" stroke-width="2" />
          <circle cx="200" cy="90" r="16" fill="#34D399" />
          <circle cx="102" cy="210" r="16" fill="#34D399" />
          <polygon points="298,70 318,108 278,108" fill="#F97316" />
        </svg>
      </div>
    `;
  }

  return `
    <div class="cover-frame">
      <div class="cover-fallback">
        ${iconSvg('gamepad')}
        <span class="font-display" style="font-size:1rem;font-weight:600;">${escapeHtml(game.title)}</span>
      </div>
    </div>
  `;
}

function getAllGames() {
  return [...state.baseGames, ...state.customGames];
}

function getSelectedGame() {
  if (!state.selectedGameId) return null;
  return getAllGames().find((g) => g.id === state.selectedGameId) || null;
}

function getFilteredGames() {
  const q = state.searchQuery.trim().toLowerCase();
  return getAllGames().filter((game) => {
    if (state.activeTab === 'Favorites' && !state.favorites.includes(game.id)) {
      return false;
    }
    if (
      state.activeTab !== 'All' &&
      state.activeTab !== 'Favorites' &&
      game.category !== state.activeTab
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
}

function resolveGameSrc(src) {
  if (!state.loadedFromPublicDir) return src;
  if (src.startsWith('./games/')) return `./public/games/${src.slice('./games/'.length)}`;
  if (src.startsWith('/games/')) return `./public/games/${src.slice('/games/'.length)}`;
  return src;
}

async function fetchGamesCatalog() {
  state.loading = true;
  state.loadError = null;
  render();

  const candidates = [
    {url: './games.json', fromPublic: false},
    {url: './public/games.json', fromPublic: true},
  ];

  for (const candidate of candidates) {
    try {
      const response = await fetch(candidate.url);
      if (!response.ok) continue;
      const data = await response.json();
      state.baseGames = Array.isArray(data) ? data : [];
      state.loadedFromPublicDir = candidate.fromPublic;
      state.loading = false;
      render();
      return;
    } catch {
      // Try next candidate
    }
  }

  state.loadError = 'Could not load games.json catalog.';
  state.loading = false;
  render();
}

function renderHeader(selectedGame) {
  const navTabs = [
    {label: 'All Games', tab: 'All'},
    {label: 'Arcade', tab: 'Arcade'},
    {label: 'Puzzle', tab: 'Puzzle'},
    {label: 'Favorites', tab: 'Favorites'},
  ];

  return `
    <header class="site-header">
      <div class="container header-inner">
        <button type="button" class="brand-btn" data-action="nav" data-tab="All">
          PocketArcade
        </button>

        <nav aria-label="Primary categories" class="top-nav">
          ${navTabs
            .map((item) => {
              const active = !selectedGame && state.activeTab === item.tab;
              return `
                <button
                  type="button"
                  class="nav-link ${active ? 'is-active' : ''}"
                  data-action="nav"
                  data-tab="${item.tab}"
                >
                  ${item.label}
                </button>
              `;
            })
            .join('')}
        </nav>

        <div>
          <button type="button" class="btn-primary" data-action="open-add">
            Add Game
          </button>
        </div>
      </div>
    </header>
  `;
}

function renderCatalogView() {
  const allGames = getAllGames();
  const featured = allGames.find((g) => g.featured) || allGames[0] || null;
  const filtered = getFilteredGames();

  const heroHtml = featured
    ? `
      <section aria-label="Featured game" class="hero-card">
        <div class="hero-copy">
          <p class="hero-kicker">Featured Game · ${escapeHtml(featured.category)}</p>
          <h1 class="hero-title">${escapeHtml(featured.title)}</h1>
          <p class="hero-desc">${escapeHtml(featured.description)}</p>
          <p class="hero-meta">${escapeHtml(featured.controls)} · Instant HTML5 Iframe</p>
          <div class="hero-actions">
            <button type="button" class="btn-primary btn-lg" data-action="play" data-id="${escapeHtml(featured.id)}">
              ${iconSvg('play')}
              Play Now
            </button>
            <button type="button" class="btn-secondary btn-lg" data-action="random">
              ${iconSvg('shuffle')}
              Random Game
            </button>
          </div>
        </div>
        <div class="hero-media">
          <button
            type="button"
            class="hero-cover-btn"
            aria-label="Launch ${escapeHtml(featured.title)}"
            data-action="play"
            data-id="${escapeHtml(featured.id)}"
          >
            ${renderCoverHtml(featured)}
          </button>
        </div>
      </section>
    `
    : '';

  let gridAreaHtml = '';
  if (state.loading) {
    gridAreaHtml = `
      <div class="games-grid">
        ${Array.from({length: 4})
          .map(
            () => `
          <div class="game-card">
            <div class="cover-frame" style="background:#E5E7EB;"></div>
            <div class="card-body">
              <div style="height:12px;width:96px;background:#E5E7EB;border-radius:4px;"></div>
              <div style="height:20px;width:144px;background:#E5E7EB;border-radius:4px;margin-top:8px;"></div>
              <div style="height:16px;width:100%;background:#F1F5F9;border-radius:4px;margin-top:10px;"></div>
            </div>
          </div>
        `,
          )
          .join('')}
      </div>
    `;
  } else if (state.loadError) {
    gridAreaHtml = `
      <div class="state-card">
        <h2>${escapeHtml(state.loadError)}</h2>
        <div style="margin-top:1rem;">
          <button type="button" class="btn-primary" data-action="retry-load">Retry</button>
        </div>
      </div>
    `;
  } else if (allGames.length === 0) {
    gridAreaHtml = `
      <div class="state-card">
        <h2>No games in catalog</h2>
        <p>Add an iframe entry to <code class="font-mono">games.json</code> or add a custom game below.</p>
        <div style="margin-top:1.25rem;display:flex;justify-content:center;gap:0.75rem;flex-wrap:wrap;">
          <button type="button" class="btn-primary" data-action="open-add">Add Game</button>
          <button type="button" class="btn-secondary" data-action="open-json">View games.json</button>
        </div>
      </div>
    `;
  } else if (filtered.length === 0) {
    const emptyMsg =
      state.activeTab === 'Favorites'
        ? 'Save any game with the heart button to build your quick-play list.'
        : 'Try clearing your search or switching back to all categories.';
    gridAreaHtml = `
      <div class="state-card">
        <h2>No games match this filter</h2>
        <p>${emptyMsg}</p>
        <div style="margin-top:1rem;">
          <button type="button" class="btn-secondary" data-action="reset-filters">Reset Filters</button>
        </div>
      </div>
    `;
  } else {
    gridAreaHtml = `
      <div class="games-grid">
        ${filtered
          .map((game) => {
            const isFav = state.favorites.includes(game.id);
            return `
              <article class="game-card">
                <button
                  type="button"
                  class="card-cover-btn"
                  aria-label="Play ${escapeHtml(game.title)}"
                  data-action="play"
                  data-id="${escapeHtml(game.id)}"
                >
                  ${renderCoverHtml(game)}
                </button>
                <div class="card-body">
                  <div class="card-head">
                    <button
                      type="button"
                      class="card-title-btn"
                      data-action="play"
                      data-id="${escapeHtml(game.id)}"
                    >
                      <div class="card-meta">
                        ${escapeHtml(game.category)} · ${escapeHtml(game.controls)}
                      </div>
                      <h2 class="card-title">${escapeHtml(game.title)}</h2>
                    </button>
                    <button
                      type="button"
                      class="fav-btn ${isFav ? 'is-fav' : ''}"
                      aria-label="${isFav ? `Remove ${escapeHtml(game.title)} from favorites` : `Save ${escapeHtml(game.title)} to favorites`}"
                      aria-pressed="${isFav ? 'true' : 'false'}"
                      data-action="toggle-fav"
                      data-id="${escapeHtml(game.id)}"
                    >
                      ${iconSvg(isFav ? 'heart-filled' : 'heart')}
                    </button>
                  </div>
                  <p class="card-desc">${escapeHtml(game.description)}</p>
                  <div class="card-footer">
                    <button
                      type="button"
                      class="card-play-btn"
                      data-action="play"
                      data-id="${escapeHtml(game.id)}"
                    >
                      ${iconSvg('play')}
                      Play Game
                    </button>
                  </div>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;
  }

  return `
    <div class="container page-body">
      ${heroHtml}
      <section aria-label="Game library">
        <div class="filter-bar">
          <div class="segmented-tabs">
            ${FILTER_TABS.map(
              (tab) => `
              <button
                type="button"
                class="tab-btn ${state.activeTab === tab ? 'is-active' : ''}"
                data-action="set-tab"
                data-tab="${tab}"
              >
                ${tab}
              </button>
            `,
            ).join('')}
          </div>

          <div class="search-group">
            <div class="search-wrap">
              <span class="search-icon">${iconSvg('search')}</span>
              <input
                id="search-input"
                type="search"
                value="${escapeHtml(state.searchQuery)}"
                placeholder="Search games..."
                aria-label="Search games"
                class="search-input"
              />
            </div>
            <span class="game-count">
              ${filtered.length} ${filtered.length === 1 ? 'Game' : 'Games'}
            </span>
          </div>
        </div>

        ${gridAreaHtml}
      </section>
    </div>
  `;
}

function renderTheaterView(game) {
  const isFav = state.favorites.includes(game.id);
  const parsed = parseIframeString(game.iframe, game.title);
  const related = getAllGames()
    .filter((item) => item.id !== game.id)
    .slice(0, 4);

  const iframeHtml = parsed
    ? `<iframe
        id="game-iframe"
        src="${escapeHtml(resolveGameSrc(parsed.src))}"
        title="${escapeHtml(parsed.title)}"
        allow="${escapeHtml(parsed.allow)}"
        ${parsed.allowFullScreen ? 'allowfullscreen' : ''}
        class="theater-iframe"
      ></iframe>`
    : `<div class="theater-error">
        <p class="font-display" style="font-size:1.125rem;font-weight:600;color:#FFFFFF;">
          Unable to load game iframe
        </p>
        <p style="margin-top:0.5rem;max-width:28rem;font-size:0.875rem;">
          The iframe entry in games.json must use a valid local path or an HTTPS URL.
        </p>
      </div>`;

  return `
    <section aria-label="${escapeHtml(game.title)} game player" class="container page-body">
      <div class="theater-header">
        <div class="theater-title-group">
          <button type="button" class="btn-secondary" data-action="back">
            ${iconSvg('arrow-left')}
            All Games
          </button>
          <div>
            <h1 class="theater-title">${escapeHtml(game.title)}</h1>
            <p class="theater-meta">
              ${escapeHtml(game.category)} · ${escapeHtml(game.controls)}
            </p>
          </div>
        </div>

        <div class="theater-actions">
          <button type="button" class="btn-secondary" data-action="restart-iframe">
            ${iconSvg('rotate')}
            Restart
          </button>
          <button
            type="button"
            class="btn-secondary ${isFav ? 'is-favorited' : ''}"
            aria-pressed="${isFav ? 'true' : 'false'}"
            data-action="toggle-fav"
            data-id="${escapeHtml(game.id)}"
          >
            ${iconSvg(isFav ? 'heart-filled' : 'heart')}
            ${isFav ? 'Saved' : 'Favorite'}
          </button>
          <button type="button" class="btn-secondary" data-action="copy-iframe">
            ${iconSvg(state.copiedIframe ? 'check' : 'code')}
            ${state.copiedIframe ? 'Copied Iframe' : 'Copy Iframe'}
          </button>
          <button type="button" class="btn-primary" data-action="fullscreen">
            ${iconSvg('maximize')}
            Fullscreen
          </button>
          ${
            game.isCustom
              ? `<button type="button" class="btn-danger" data-action="delete-custom" data-id="${escapeHtml(game.id)}">
                  ${iconSvg('trash')}
                  Remove
                </button>`
              : ''
          }
        </div>
      </div>

      <div id="theater-stage" class="theater-stage">
        ${iframeHtml}
      </div>

      <div class="theater-subbar">
        <p style="margin:0;max-width:42rem;line-height:1.6;">${escapeHtml(game.description)}</p>
        <button type="button" class="text-link-btn font-mono" style="font-size:0.75rem;" data-action="open-json">
          Inspect games.json entry
        </button>
      </div>

      ${
        related.length > 0
          ? `
        <div class="related-section">
          <h2 class="related-heading">Play Another Game</h2>
          <div class="related-grid">
            ${related
              .map(
                (item) => `
              <button
                type="button"
                class="related-card"
                data-action="play"
                data-id="${escapeHtml(item.id)}"
              >
                ${renderCoverHtml(item)}
                <div class="related-body">
                  <div class="card-meta">${escapeHtml(item.category)} · ${escapeHtml(item.controls)}</div>
                  <div class="related-title">${escapeHtml(item.title)}</div>
                </div>
              </button>
            `,
              )
              .join('')}
          </div>
        </div>
      `
          : ''
      }
    </section>
  `;
}

function renderAddModal() {
  if (!state.isAddModalOpen) return '';
  return `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="add-game-title" data-backdrop="add">
      <div class="modal-panel">
        <div class="modal-header">
          <h2 id="add-game-title" class="modal-title">Add Iframe Game</h2>
          <button type="button" class="icon-close-btn" aria-label="Close modal" data-action="close-add">
            ${iconSvg('x')}
          </button>
        </div>

        <form id="add-game-form" class="modal-form">
          <div>
            <label for="game-title" class="field-label">Game Title</label>
            <input id="game-title" name="title" type="text" placeholder="e.g. Retro Slope" class="field-control" />
          </div>

          <div class="field-row">
            <div>
              <label for="game-category" class="field-label">Category</label>
              <select id="game-category" name="category" class="field-control">
                <option value="Arcade">Arcade</option>
                <option value="Puzzle">Puzzle</option>
                <option value="Strategy">Strategy</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
            <div>
              <label for="game-controls" class="field-label">Controls Hint</label>
              <input id="game-controls" name="controls" type="text" value="Keyboard &amp; Mouse" class="field-control" />
            </div>
          </div>

          <div>
            <label for="game-iframe-input" class="field-label">Iframe HTML or Embed URL</label>
            <textarea
              id="game-iframe-input"
              name="iframeInput"
              rows="3"
              placeholder='<iframe src="https://example.com/game" title="My Game" allowfullscreen></iframe>'
              class="field-control is-mono"
            ></textarea>
          </div>

          <div>
            <label for="game-desc" class="field-label">Short Description</label>
            <input id="game-desc" name="description" type="text" placeholder="Optional summary shown on the game card" class="field-control" />
          </div>

          <p id="add-form-error" class="form-error" role="alert" style="display:none;"></p>

          <div class="modal-footer">
            <button type="button" class="btn-secondary" data-action="close-add">Cancel</button>
            <button type="submit" class="btn-primary">Save Game</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function renderJsonModal() {
  if (!state.isJsonModalOpen) return '';
  const formattedJson = JSON.stringify(getAllGames(), null, 2);
  return `
    <div class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="json-modal-title" data-backdrop="json">
      <div class="modal-panel modal-wide">
        <div class="modal-header">
          <div>
            <h2 id="json-modal-title" class="modal-title">games.json Catalog</h2>
            <p class="modal-subtitle">
              Each entry stores an HTML iframe snippet loaded directly into the player.
            </p>
          </div>
          <div style="display:flex;align-items:center;gap:0.5rem;">
            <button type="button" class="btn-secondary" data-action="copy-json">
              ${iconSvg(state.copiedJson ? 'check' : 'copy')}
              ${state.copiedJson ? 'Copied' : 'Copy JSON'}
            </button>
            <button type="button" class="icon-close-btn" aria-label="Close modal" data-action="close-json">
              ${iconSvg('x')}
            </button>
          </div>
        </div>
        <div class="json-viewer-body">
          <pre class="font-mono">${escapeHtml(formattedJson)}</pre>
        </div>
      </div>
    </div>
  `;
}

function render() {
  const root = document.getElementById('app');
  if (!root) return;

  const selectedGame = getSelectedGame();
  const activeSearchEl = document.activeElement?.id === 'search-input' ? document.activeElement : null;
  const selectionStart = activeSearchEl ? activeSearchEl.selectionStart : null;
  const selectionEnd = activeSearchEl ? activeSearchEl.selectionEnd : null;

  root.innerHTML = `
    <div class="app-shell">
      ${renderHeader(selectedGame)}
      <main class="site-main">
        ${selectedGame ? renderTheaterView(selectedGame) : renderCatalogView()}
      </main>
      <footer class="site-footer">
        <div class="container footer-inner">
          <p style="margin:0;">
            PocketArcade · HTML, CSS &amp; JavaScript games loaded from
            <code class="font-mono" style="font-size:0.75rem;color:#111827;">games.json</code>
          </p>
          <div class="footer-links">
            <button type="button" class="text-link-btn" data-action="open-json">
              View games.json
            </button>
            <button type="button" class="text-link-btn" data-action="open-add">
              Add Custom Iframe
            </button>
          </div>
        </div>
      </footer>
      ${renderAddModal()}
      ${renderJsonModal()}
    </div>
  `;

  if (activeSearchEl) {
    const newSearch = document.getElementById('search-input');
    if (newSearch) {
      newSearch.focus();
      if (selectionStart !== null && selectionEnd !== null) {
        newSearch.setSelectionRange(selectionStart, selectionEnd);
      }
    }
  }

  attachDynamicHandlers();
}

function attachDynamicHandlers() {
  document.querySelectorAll('img.cover-img').forEach((img) => {
    img.addEventListener('error', () => {
      const parent = img.parentElement;
      if (!parent) return;
      const title = img.dataset.fallbackTitle || 'Game';
      parent.innerHTML = `
        <div class="cover-fallback">
          ${iconSvg('gamepad')}
          <span class="font-display" style="font-size:1rem;font-weight:600;">${escapeHtml(title)}</span>
        </div>
      `;
    });
  });

  const searchInput = document.getElementById('search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      render();
    });
  }

  const addForm = document.getElementById('add-game-form');
  if (addForm) {
    addForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const formData = new FormData(addForm);
      const title = String(formData.get('title') || '').trim();
      const category = String(formData.get('category') || 'Arcade');
      const controls = String(formData.get('controls') || '').trim() || 'Keyboard & Mouse';
      const iframeInput = String(formData.get('iframeInput') || '').trim();
      const description = String(formData.get('description') || '').trim();
      const errEl = document.getElementById('add-form-error');

      if (!title) {
        if (errEl) {
          errEl.textContent = 'Enter a game title.';
          errEl.style.display = 'block';
        }
        return;
      }

      const parsed = parseIframeString(iframeInput, title);
      if (!parsed) {
        if (errEl) {
          errEl.textContent = 'Paste a valid <iframe> tag or an HTTPS / local ./games/ URL.';
          errEl.style.display = 'block';
        }
        return;
      }

      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      const newGame = {
        id: `${slug || 'custom-game'}-${Date.now()}`,
        title,
        category,
        description:
          description ||
          'Custom unblocked iframe game stored locally in your catalog.',
        controls,
        aspectRatio: '4:3',
        svgKey: 'custom',
        iframe: buildIframeSnippet(parsed.src, title),
        isCustom: true,
      };

      state.customGames = [newGame, ...state.customGames];
      writeStorage(CUSTOM_GAMES_KEY, state.customGames);
      state.selectedGameId = newGame.id;
      state.isAddModalOpen = false;
      render();
    });
  }
}

document.addEventListener('click', (e) => {
  const backdrop = e.target.closest?.('[data-backdrop]');
  if (backdrop && e.target === backdrop) {
    if (backdrop.dataset.backdrop === 'add') state.isAddModalOpen = false;
    if (backdrop.dataset.backdrop === 'json') state.isJsonModalOpen = false;
    render();
    return;
  }

  const target = e.target.closest?.('[data-action]');
  if (!target) return;

  const action = target.dataset.action;

  if (action === 'nav') {
    state.selectedGameId = null;
    state.activeTab = target.dataset.tab || 'All';
    render();
    return;
  }

  if (action === 'set-tab') {
    state.activeTab = target.dataset.tab || 'All';
    render();
    return;
  }

  if (action === 'play') {
    state.selectedGameId = target.dataset.id || null;
    state.copiedIframe = false;
    render();
    window.scrollTo({top: 0, behavior: 'smooth'});
    return;
  }

  if (action === 'back') {
    state.selectedGameId = null;
    render();
    return;
  }

  if (action === 'random') {
    const games = getAllGames();
    if (!games.length) return;
    const pick = games[Math.floor(Math.random() * games.length)];
    state.selectedGameId = pick.id;
    render();
    window.scrollTo({top: 0, behavior: 'smooth'});
    return;
  }

  if (action === 'toggle-fav') {
    const id = target.dataset.id;
    if (!id) return;
    state.favorites = state.favorites.includes(id)
      ? state.favorites.filter((item) => item !== id)
      : [...state.favorites, id];
    writeStorage(FAVORITES_KEY, state.favorites);
    render();
    return;
  }

  if (action === 'restart-iframe') {
    const iframe = document.getElementById('game-iframe');
    if (iframe) {
      const currentSrc = iframe.getAttribute('src');
      iframe.setAttribute('src', '');
      requestAnimationFrame(() => {
        iframe.setAttribute('src', currentSrc || '');
      });
    }
    return;
  }

  if (action === 'fullscreen') {
    const stage = document.getElementById('theater-stage');
    if (!stage) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (stage.requestFullscreen) {
      stage.requestFullscreen().catch(() => {});
    }
    return;
  }

  if (action === 'copy-iframe') {
    const game = getSelectedGame();
    if (!game || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(game.iframe)
      .then(() => {
        state.copiedIframe = true;
        render();
        setTimeout(() => {
          state.copiedIframe = false;
          render();
        }, 1800);
      })
      .catch(() => {});
    return;
  }

  if (action === 'delete-custom') {
    const id = target.dataset.id;
    state.customGames = state.customGames.filter((g) => g.id !== id);
    writeStorage(CUSTOM_GAMES_KEY, state.customGames);
    if (state.selectedGameId === id) {
      state.selectedGameId = null;
    }
    render();
    return;
  }

  if (action === 'open-add') {
    state.isAddModalOpen = true;
    render();
    return;
  }

  if (action === 'close-add') {
    state.isAddModalOpen = false;
    render();
    return;
  }

  if (action === 'open-json') {
    state.isJsonModalOpen = true;
    state.copiedJson = false;
    render();
    return;
  }

  if (action === 'close-json') {
    state.isJsonModalOpen = false;
    render();
    return;
  }

  if (action === 'copy-json') {
    if (!navigator.clipboard) return;
    navigator.clipboard
      .writeText(JSON.stringify(getAllGames(), null, 2))
      .then(() => {
        state.copiedJson = true;
        render();
        setTimeout(() => {
          state.copiedJson = false;
          render();
        }, 1800);
      })
      .catch(() => {});
    return;
  }

  if (action === 'reset-filters') {
    state.activeTab = 'All';
    state.searchQuery = '';
    render();
    return;
  }

  if (action === 'retry-load') {
    fetchGamesCatalog();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (state.isAddModalOpen || state.isJsonModalOpen) {
      state.isAddModalOpen = false;
      state.isJsonModalOpen = false;
      render();
    }
  }
});

render();
fetchGamesCatalog();
