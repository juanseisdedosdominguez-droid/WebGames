export function isSafeIframeUrl(rawUrl) {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function parseIframeString(iframeHtml, fallbackTitle) {
  const trimmed = iframeHtml.trim();
  if (!trimmed) return null;

  if (!trimmed.startsWith('<')) {
    if (!isSafeIframeUrl(trimmed)) return null;
    return {
      src: trimmed,
      title: fallbackTitle,
      allow: 'fullscreen',
      allowFullScreen: true,
    };
  }

  const doc = new DOMParser().parseFromString(trimmed, 'text/html');
  const el = doc.querySelector('iframe');
  if (!el) return null;

  const src = el.getAttribute('src') || '';
  if (!isSafeIframeUrl(src)) return null;

  return {
    src,
    title: el.getAttribute('title') || fallbackTitle,
    allow: el.getAttribute('allow') || 'fullscreen',
    allowFullScreen: el.hasAttribute('allowfullscreen') || el.hasAttribute('allowFullScreen') || true,
  };
}

export function buildIframeSnippet(src, title) {
  const safeTitle = title.replace(/"/g, '&quot;');
  const safeSrc = src.replace(/"/g, '&quot;');
  return `<iframe src="${safeSrc}" title="${safeTitle}" loading="lazy" allow="fullscreen" allowfullscreen></iframe>`;
}
