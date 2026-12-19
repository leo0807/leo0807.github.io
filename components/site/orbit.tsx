import { useState } from 'react';
import type { Locale } from '@/lib/i18n';

const turns = ['Helix', 'Wave', 'Loop'];
const curves = turns.map((_, mode) =>
  Array.from({ length: 108 }, (_, i) => {
    const t = i * Math.PI / 54;
    const r = 145 + 31 * Math.sin((mode + 2) * t);
    const x = 300 + Math.cos(t) * r * 1.16;
    const y = 260 + Math.sin(t) * r * 0.83;
    const angle = i * 10 / 3 + 50 * Math.cos(t * (mode + 2));
    return { x, y, angle, width: 63 + 41 * Math.cos(t * 3 + mode) };
  })
);

export function Orbit({ locale }: { locale: Locale }) {
  const [mode, setMode] = useState(0);
  return (
    <button className="orbit" type="button"
      aria-label={locale === 'zh' ? '切换线框形态' : 'Change wireframe shape'}
      onClick={() => setMode((mode + 1) % curves.length)}
      onPointerMove={({ currentTarget: el, clientX, clientY, pointerType }) => {
        if (pointerType !== 'mouse') return;
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--tilt', ((clientX - rect.left) / rect.width - .5) * 38 + 'deg');
        el.style.setProperty('--pitch', (.5 - (clientY - rect.top) / rect.height) * 38 + 'deg');
      }}
      onPointerLeave={({ currentTarget }) => currentTarget.removeAttribute('style')}>
      <svg viewBox="-20 -20 640 560" aria-hidden="true">
        <defs>
          <linearGradient id="wire" x2="1" y2="1">
            <stop stopColor="#deff73" />
            <stop offset=".48" stopColor="#56ffe1" />
            <stop offset="1" stopColor="#779aff" />
          </linearGradient>
        </defs>
        <g key={mode} fill="none" stroke="url(#wire)" strokeWidth="1.45">
          {curves[mode].map(({ x,y,angle,width }, i) => (
            <ellipse key={i} cx={x.toFixed(3)} cy={y.toFixed(3)} rx={width.toFixed(3)} ry="89"
              transform={`rotate(${angle.toFixed(3)} ${x.toFixed(3)} ${y.toFixed(3)})`} />
          ))}
        </g>
      </svg>
      <span>0{mode+1} / {locale === 'zh' ? ['螺旋','波形','环流'][mode] : turns[mode]} &nbsp; ↻</span>
    </button>
  );
}
