export const sprites = Object.freeze({
  player: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
      <defs>
        <linearGradient id="pBody" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#FFFFFF"/>
          <stop offset="1" stop-color="#E7ECFF"/>
        </linearGradient>
        <linearGradient id="pGlass" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#6EE7FF" stop-opacity="0.98"/>
          <stop offset="1" stop-color="#A78BFA" stop-opacity="0.92"/>
        </linearGradient>
        <linearGradient id="pPink" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#FB7185"/>
          <stop offset="1" stop-color="#F472B6"/>
        </linearGradient>
        <linearGradient id="pBlue" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stop-color="#60A5FA"/>
          <stop offset="1" stop-color="#6EE7FF"/>
        </linearGradient>
        <linearGradient id="pFlame" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#FBBF24"/>
          <stop offset="1" stop-color="#FB7185"/>
        </linearGradient>
      </defs>
      <g stroke="#111827" stroke-opacity="0.42" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M48 9c12 9 20 21 22 36l2 14c2 12-8 24-24 26-16-2-26-14-24-26l2-14C28 30 36 18 48 9Z" fill="url(#pBody)"/>
        <path d="M48 16c10 8 16 18 18 30l1 9c2 11-8 20-19 21-11-1-21-10-19-21l1-9c2-12 8-22 18-30Z" fill="#111827" fill-opacity="0.06" stroke="none"/>
        <path d="M20 48l-10 8c-4 3-3 9 2 11l14 6c3 1 6-1 7-4l4-13c1-3-1-6-4-7l-9-4Z" fill="url(#pPink)"/>
        <path d="M76 48l10 8c4 3 3 9-2 11l-14 6c-3 1-6-1-7-4l-4-13c-1-3 1-6 4-7l9-4Z" fill="url(#pBlue)"/>
        <path d="M33 42c2-12 8-22 15-28 7 6 13 16 15 28 0 0-6 11-15 11S33 42 33 42Z" fill="url(#pGlass)"/>
        <path d="M44 24c-3 6-5 12-6 18 4 6 8 8 10 8 5 0 9-4 11-8-1-6-3-12-6-18-2 3-5 4-9 0Z" fill="#FFFFFF" fill-opacity="0.22" stroke="none"/>
        <path d="M36 60c0 0 4 4 12 4s12-4 12-4" fill="none" stroke="#111827" stroke-opacity="0.18"/>
        <circle cx="41" cy="58" r="2.6" fill="#111827" fill-opacity="0.55" stroke="none"/>
        <circle cx="55" cy="58" r="2.6" fill="#111827" fill-opacity="0.55" stroke="none"/>
        <path d="M44 63c2 2 6 2 8 0" fill="none" stroke="#111827" stroke-opacity="0.28"/>
        <circle cx="37" cy="62" r="2.4" fill="#FB7185" fill-opacity="0.35" stroke="none"/>
        <circle cx="59" cy="62" r="2.4" fill="#FB7185" fill-opacity="0.35" stroke="none"/>
        <path d="M38 50h20" stroke="#FB7185" stroke-opacity="0.55"/>
        <path d="M41 70l7 10 7-10" fill="#A7F3D0"/>
        <path d="M36 76l4 7c2 3 6 3 8 0l4-7" fill="url(#pFlame)"/>
        <path d="M46 73h4" stroke="#111827" stroke-opacity="0.22"/>
      </g>
    </svg>
  `,
  drone: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80">
      <defs>
        <linearGradient id="dBody" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#A7F3D0"/>
          <stop offset="1" stop-color="#6EE7FF"/>
        </linearGradient>
        <linearGradient id="dRing" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#FFFFFF" stop-opacity="0.65"/>
          <stop offset="1" stop-color="#FFFFFF" stop-opacity="0.08"/>
        </linearGradient>
      </defs>
      <g stroke="#111827" stroke-opacity="0.42" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="40" cy="42" r="22" fill="url(#dBody)"/>
        <circle cx="40" cy="42" r="18.5" fill="none" stroke="url(#dRing)" stroke-width="4"/>
        <path d="M16 38l-10-6m68 6l10-6" fill="none" stroke-opacity="0.22"/>
        <path d="M22 52l-8 6 10 5" fill="#FB7185" stroke-opacity="0.22"/>
        <path d="M58 52l8 6-10 5" fill="#A78BFA" stroke-opacity="0.22"/>
        <circle cx="33" cy="44" r="3.2" fill="#111827" fill-opacity="0.55" stroke="none"/>
        <circle cx="47" cy="44" r="3.2" fill="#111827" fill-opacity="0.55" stroke="none"/>
        <path d="M33 53c3 3 11 3 14 0" fill="none" stroke="#111827" stroke-opacity="0.28"/>
        <circle cx="28" cy="48" r="2.3" fill="#FB7185" fill-opacity="0.35" stroke="none"/>
        <circle cx="52" cy="48" r="2.3" fill="#FB7185" fill-opacity="0.35" stroke="none"/>
        <path d="M34 30c2-7 18-7 20 0" fill="none" stroke-opacity="0.18"/>
        <path d="M40 18l0 6" stroke="#111827" stroke-opacity="0.22"/>
        <path d="M40 15c-2-2-6 0-6 3 0 4.5 6 7.5 6 7.5S46 22.5 46 18c0-3-4-5-6-3Z" fill="#FB7185" stroke="#FB7185" stroke-opacity="0.22"/>
      </g>
    </svg>
  `,
  tank: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 88">
      <defs>
        <linearGradient id="tBody" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#C4B5FD"/>
          <stop offset="1" stop-color="#A78BFA"/>
        </linearGradient>
        <linearGradient id="tTop" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#FFFFFF"/>
          <stop offset="1" stop-color="#E7ECFF"/>
        </linearGradient>
      </defs>
      <g stroke="#111827" stroke-opacity="0.42" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <rect x="14" y="42" width="60" height="28" rx="14" fill="url(#tBody)"/>
        <rect x="22" y="30" width="44" height="22" rx="11" fill="url(#tTop)"/>
        <rect x="42" y="20" width="6" height="18" rx="3" fill="#6EE7FF"/>
        <path d="M45 20h18c5 0 9 4 9 9" fill="none" stroke="#6EE7FF" stroke-opacity="0.55"/>
        <path d="M24 57h40" stroke="#FB7185" stroke-opacity="0.65"/>
        <circle cx="36" cy="40" r="2.6" fill="#111827" fill-opacity="0.55" stroke="none"/>
        <circle cx="52" cy="40" r="2.6" fill="#111827" fill-opacity="0.55" stroke="none"/>
        <path d="M38 46c3 3 9 3 12 0" fill="none" stroke="#111827" stroke-opacity="0.28"/>
        <circle cx="30" cy="48" r="2.2" fill="#FB7185" fill-opacity="0.35" stroke="none"/>
        <circle cx="58" cy="48" r="2.2" fill="#FB7185" fill-opacity="0.35" stroke="none"/>
        <circle cx="26" cy="70" r="6.4" fill="#111827" fill-opacity="0.22" stroke="none"/>
        <circle cx="44" cy="70" r="6.4" fill="#111827" fill-opacity="0.22" stroke="none"/>
        <circle cx="62" cy="70" r="6.4" fill="#111827" fill-opacity="0.22" stroke="none"/>
        <path d="M44 30l3 4 5-1-3 4 3 4-5-1-3 4-3-4-5 1 3-4-3-4 5 1 3-4Z" fill="#A7F3D0" stroke="#111827" stroke-opacity="0.22"/>
      </g>
    </svg>
  `,
  pickupP: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <defs>
        <linearGradient id="pC" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#FBBF24"/>
          <stop offset="1" stop-color="#FB7185"/>
        </linearGradient>
      </defs>
      <g stroke="#111827" stroke-opacity="0.35" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="32" cy="32" r="20" fill="url(#pC)"/>
        <path d="M20 28c5-11 19-15 30-8" fill="none" stroke="#FFFFFF" stroke-opacity="0.25"/>
        <path d="M24 46V18h11c7 0 11 4 11 9s-4 9-11 9H24" fill="#F8FAFF"/>
        <path d="M24 34h11c3.5 0 5.8-1.7 5.8-4.8S38.5 24.5 35 24.5H24" fill="none" stroke="#111827" stroke-opacity="0.22"/>
        <circle cx="21" cy="20" r="3.2" fill="#6EE7FF" stroke="none"/>
        <circle cx="44" cy="14" r="2.6" fill="#A7F3D0" stroke="none"/>
      </g>
    </svg>
  `,
  boss: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120">
      <defs>
        <linearGradient id="bHull" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#FB7185"/>
          <stop offset="1" stop-color="#6EE7FF"/>
        </linearGradient>
        <linearGradient id="bCore" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#FFFFFF"/>
          <stop offset="1" stop-color="#E7ECFF"/>
        </linearGradient>
      </defs>
      <g stroke="#111827" stroke-opacity="0.42" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M18 64c12-34 46-54 62-54s50 20 62 54c0 0-16 40-62 46C34 104 18 64 18 64Z" fill="url(#bHull)"/>
        <path d="M80 18c14 10 22 22 24 38l1 6c2 14-10 26-25 27-15-1-27-13-25-27l1-6C58 40 66 28 80 18Z" fill="#111827" fill-opacity="0.08" stroke="none"/>
        <path d="M56 52c6-20 19-33 24-38 6 5 19 18 24 38 0 0-10 14-24 14S56 52 56 52Z" fill="url(#bCore)" fill-opacity="0.92"/>
        <path d="M48 56l-22 14 24 12" fill="#A7F3D0" stroke-opacity="0.22"/>
        <path d="M112 56l22 14-24 12" fill="#A78BFA" stroke-opacity="0.22"/>
        <circle cx="64" cy="74" r="6.2" fill="#111827" fill-opacity="0.55" stroke="none"/>
        <circle cx="96" cy="74" r="6.2" fill="#111827" fill-opacity="0.55" stroke="none"/>
        <path d="M64 90c8 8 24 8 32 0" fill="none" stroke="#111827" stroke-opacity="0.28"/>
        <circle cx="56" cy="82" r="3.2" fill="#FB7185" fill-opacity="0.35" stroke="none"/>
        <circle cx="104" cy="82" r="3.2" fill="#FB7185" fill-opacity="0.35" stroke="none"/>
        <path d="M70 36l4 5 6-1-4 5 4 5-6-1-4 5-4-5-6 1 4-5-4-5 6 1 4-5Z" fill="#FBBF24" stroke="#111827" stroke-opacity="0.22"/>
        <path d="M90 36l3 4 5-1-3 4 3 4-5-1-3 4-3-4-5 1 3-4-3-4 5 1 3-4Z" fill="#6EE7FF" stroke="#111827" stroke-opacity="0.22"/>
      </g>
    </svg>
  `,
});

export async function loadSpriteAtlas() {
  const entries = await Promise.all(
    Object.entries(sprites).map(async ([key, svg]) => [key, await loadSvgImage(svg)]),
  );
  return Object.fromEntries(entries);
}

function svgToDataUri(svg) {
  const trimmed = String(svg).trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(trimmed)}`;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src.slice(0, 80)}…`));
    img.src = src;
  });
}

async function loadSvgImage(svg) {
  const dataUri = svgToDataUri(svg);
  return loadImage(dataUri);
}
