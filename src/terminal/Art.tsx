import React, { useEffect, useState } from 'react';

import { ART, ART_INTRO, ArtKind, Piece, SITE } from './content';
import { Prompt } from './views';

const SKETCHES: Record<string, string> = {
  vase: ['   ___   ', '  (   )  ', '   ) (   ', '  /   \\  ', ' |     | ', ' |     | ', '  \\___/  '].join('\n'),
  bowl: ['         ', '         ', '_________', '\\       /', ' \\     / ', '  \\___/  ', '   ---   '].join('\n'),
  mug: ['         ', '  _____  ', ' |     |_', ' |     | )', ' |     |/', ' |_____| ', '         '].join('\n'),
  plate: ['         ', '         ', '  _____  ', ' /     \\ ', '(  ( )  )', ' \\_____/ ', '         '].join('\n'),
  canvas: [' _______ ', '|  *    |', '| /\\  ~ |', '|/  \\/\\ |', '|______\\|', '  /   \\  ', ' /     \\ '].join('\n'),
  sketchbook: [' _______ ', '|~~  ~~ |', '| ~~ ~  |', '|  ~~~  |', '| ~  ~~ |', '|_______|', '  ooooo  '].join('\n'),
};

const KINDS: ArtKind[] = ['ceramics', 'art'];
const meta = (p: Piece) => [p.medium, p.year].filter(Boolean).join(' · ');
const alt = (p: Piece) => `${p.title}, ${p.medium || (p.kind === 'art' ? 'painting' : 'ceramic')} by ${SITE.name}`;

const Tile = ({ piece, onOpen }: { piece: Piece; onOpen: () => void }) => (
  <li className="art-tile">
    <button type="button" className="art-frame" onClick={onOpen} disabled={!piece.image} aria-label={`View ${piece.title}`}>
      {piece.image ? (
        <img src={`/${piece.image}`} alt={alt(piece)} loading="lazy" />
      ) : (
        <pre aria-hidden="true">{SKETCHES[piece.sketch || 'vase']}</pre>
      )}
    </button>
    <p className="art-title">{piece.title}</p>
    {meta(piece) && <p className="art-meta">{meta(piece)}</p>}
  </li>
);

const Art = () => {
  const [filter, setFilter] = useState<ArtKind | 'all'>('all');
  const [open, setOpen] = useState<Piece | null>(null);
  const kinds = KINDS.filter((k) => ART.some((p) => p.kind === k));
  const filters: (ArtKind | 'all')[] = kinds.length > 1 ? ['all', ...kinds] : [];
  const pieces = ART.filter((p) => filter === 'all' || p.kind === filter);
  const index = open ? pieces.indexOf(open) : -1;
  const step = (d: number) => setOpen(pieces[(index + d + pieces.length) % pieces.length]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null);
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }); // re-bind each render so step() sees the current piece

  return (
    <>
      <Prompt command={`ls -1 art/${filter === 'all' ? '' : filter + '/'}`} />
      <h1>{kinds.includes('ceramics') ? <>art &amp; <em>ceramics</em></> : <>art</>}</h1>
      <p className="intro muted">{ART_INTRO}</p>
      <div className="filters" role="group" aria-label="Filter">
        {filters.map((f) => (
          <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
        <span className="muted">
          {pieces.length} item{pieces.length === 1 ? '' : 's'}
        </span>
      </div>
      <ul className="art-grid">
        {pieces.map((p) => (
          <Tile key={p.title} piece={p} onOpen={() => setOpen(p)} />
        ))}
      </ul>
      {open && open.image && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={open.title} onClick={() => setOpen(null)}>
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={`/${open.image}`} alt={alt(open)} />
            <figcaption>
              <span>
                {open.title} {meta(open) && <span className="muted">· {meta(open)}</span>}
                <span className="muted">
                  {' '}
                  ({index + 1}/{pieces.length})
                </span>
              </span>
              <span className="lightbox-nav">
                <button type="button" onClick={() => step(-1)}>
                  [←] prev
                </button>
                <button type="button" onClick={() => step(1)}>
                  [→] next
                </button>
                <button type="button" onClick={() => setOpen(null)}>
                  [esc] close
                </button>
              </span>
            </figcaption>
          </figure>
        </div>
      )}
    </>
  );
};

export default Art;
