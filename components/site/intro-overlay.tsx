'use client';

import { useEffect, useState } from 'react';

type IntroOverlayProps = {
  locale: 'en' | 'zh';
};

export function IntroOverlay({ locale }: IntroOverlayProps) {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const play = () => {
      if (reducedMotion) return;
      setLeaving(false);
      setProgress(0);
      setVisible(true);
      const startedAt = performance.now();
      const duration = 1900;
      let frame = 0;

      const tick = (now: number) => {
        const next = Math.min((now - startedAt) / duration, 1);
        setProgress(next * 100);

        if (next < 1) {
          frame = window.requestAnimationFrame(tick);
        } else {
          setLeaving(true);
          window.sessionStorage.setItem('junxu-intro-seen', '1');
          window.setTimeout(() => setVisible(false), 620);
        }
      };

      frame = window.requestAnimationFrame(tick);
      return () => window.cancelAnimationFrame(frame);
    };

    const replay = () => play();
    window.addEventListener('portfolio:replay-intro', replay);

    if (window.sessionStorage.getItem('junxu-intro-seen') !== '1') play();

    return () => {
      window.removeEventListener('portfolio:replay-intro', replay);
    };
  }, []);

  const skip = () => {
    window.sessionStorage.setItem('junxu-intro-seen', '1');
    setLeaving(true);
    window.setTimeout(() => setVisible(false), 420);
  };

  if (!visible) return null;

  return (
    <div className={`intro-overlay${leaving ? ' intro-overlay--leaving' : ''}`} role="status" aria-live="polite">
      <div className="intro-overlay__grid" aria-hidden="true" />
      <div className="intro-overlay__halo" aria-hidden="true" />
      <div className="intro-overlay__content">
        <div className="intro-overlay__topline">
          <span>JZ / 26</span>
          <span>{locale === 'zh' ? '作品集正在启动' : 'Portfolio boot sequence'}</span>
        </div>
        <div className="intro-overlay__title-wrap">
          <p className="intro-overlay__eyebrow">Full-stack AI engineer</p>
          <h1>
            JUNXU <em>ZHANG</em>
          </h1>
          <p className="intro-overlay__subline">
            {locale === 'zh' ? 'LLM systems / product interfaces / 3D experiments' : 'LLM systems / product interfaces / 3D experiments'}
          </p>
        </div>
        <div className="intro-overlay__footer">
          <div className="intro-overlay__progress" aria-hidden="true">
            <span style={{ transform: `scaleX(${progress / 100})` }} />
          </div>
          <div className="intro-overlay__meta">
            <span>{String(Math.round(progress)).padStart(3, '0')}%</span>
            <button type="button" onClick={skip}>
              {locale === 'zh' ? '跳过' : 'Skip'} <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
