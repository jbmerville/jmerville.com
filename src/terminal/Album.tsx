import React, { useEffect, useState } from 'react';

// Each photo is 2 rows of exactly 7 characters.
const PHOTOS: Record<string, string[]> = {
  mountains: [' /\\  * ', '/  \\/\\ '],
  friends: [' o   o ', '/|\\ /|\\'],
  sea: [' ~ ~ ~ ', '~ ~ ~ ~'],
  home: ['  /\\   ', ' |[]|  '],
  bridge: ['#_____#', '#|   |#'],
  cake: ['  iii  ', ' [___] '],
};

interface Spread {
  left: string;
  leftCaption: string;
  right: string;
  rightCaption: string;
}

const spread = (left: string, leftCaption: string, right: string, rightCaption: string): Spread => ({
  left,
  leftCaption,
  right,
  rightCaption,
});

const SPREADS = [
  spread('mountains', 'the alps', 'friends', 'friends'),
  spread('sea', 'summer', 'home', 'home'),
  spread('bridge', 'city trip', 'cake', 'birthday'),
];

const center = (text: string, width: number) => {
  const left = Math.floor((width - text.length) / 2);
  return ' '.repeat(left) + text + ' '.repeat(width - text.length - left);
};

const page = (photo: string, caption: string) => {
  const [a, b] = PHOTOS[photo];
  return ['  _______  ', ` |${a}| `, ` |${b}| `, ' |_______| ', center(caption, 11)];
};

const render = (s: Spread) => {
  const left = page(s.left, s.leftCaption);
  const right = page(s.right, s.rightCaption);
  const rows = left.map((row, i) => `|${row}|${right[i]}|`);
  return [' ___________ ___________ ', ...rows, '|___________|___________|'].join('\n');
};

const FRAMES = SPREADS.map(render);

const Album = () => {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setFrame((f) => (f + 1) % FRAMES.length), 2200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <figure className="ascii-figure">
      <pre className="ascii" aria-hidden="true">
        {FRAMES[frame]}
      </pre>
      <figcaption className="sr-only">An ASCII photo album flipping through pages of holiday snapshots.</figcaption>
      <p className="ascii-caption" aria-hidden="true">
        page {frame + 1}/{FRAMES.length}
      </p>
    </figure>
  );
};

export default Album;
