'use client';

import { useEffect, useRef, useState } from 'react';

type IntroOverlayProps = {
  locale: 'en' | 'zh';
  replayToken?: number;
};

export function IntroOverlay({ locale, replayToken = 0 }: IntroOverlayProps) {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const frameRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const runRef = useRef(0);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const play = () => {
      runRef.current += 1;
      const run = runRef.current;
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
      if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);

      setLeaving(false);
      setProgress(0);
      setReady(false);
      setVisible(true);

      if (reducedMotion) {
        setProgress(100);
        hideTimerRef.current = window.setTimeout(() => {
          if (run !== runRef.current) return;
          setReady(true);
        }, 260);
        return;
      }

      const startedAt = performance.now();
      const duration = 1400;

      const tick = (now: number) => {
        if (run !== runRef.current) return;
        const next = Math.min((now - startedAt) / duration, 1);
        setProgress(next * 100);

        if (next < 1) {
          frameRef.current = window.requestAnimationFrame(tick);
        } else {
          setReady(true);
        }
      };

      frameRef.current = window.requestAnimationFrame(tick);
    };

    if (replayToken > 0 || window.sessionStorage.getItem('junxu-intro-seen') !== '1') play();

    return () => {
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
      if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
    };
  }, [replayToken]);

  const enterHome = () => {
    if (!ready) return;
    runRef.current += 1;
    if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
    if (hideTimerRef.current !== null) window.clearTimeout(hideTimerRef.current);
    window.sessionStorage.setItem('junxu-intro-seen', '1');
    setLeaving(true);
    hideTimerRef.current = window.setTimeout(() => setVisible(false), 420);
  };

  if (!visible) return null;

  return (
    <div className={`intro-overlay${leaving ? ' intro-overlay--leaving' : ''}`} role="status" aria-live="polite">
      <div className="intro-overlay__grid" aria-hidden="true" />
      <div className="intro-overlay__halo" aria-hidden="true" />
      <div className="intro-overlay__content">
        <div className="intro-overlay__topline">
          <span>JZ / 26</span>
          <span>{ready ? (locale === 'zh' ? '已准备' : 'Ready') : (locale === 'zh' ? '启动中' : 'Loading')}</span>
        </div>
        <div className="intro-overlay__title-wrap">
          <p className="intro-overlay__eyebrow">Full-stack AI engineer</p>
          <h1>
            JUNXU <em>ZHANG</em>
          </h1>
          <p className="intro-overlay__subline">LLM systems / product interfaces / 3D experiments</p>
        </div>
        <div className="intro-overlay__footer">
          <div className="intro-overlay__progress" aria-hidden="true">
            <span style={{ transform: `scaleX(${progress / 100})` }} />
          </div>
          <div className="intro-overlay__meta">
            <span>{String(Math.round(progress)).padStart(3, '0')}%</span>
            <button type="button" onClick={enterHome} disabled={!ready} className={ready ? 'intro-overlay__enter' : undefined}>
              {ready ? (locale === 'zh' ? '进入首页' : 'Enter portfolio') : (locale === 'zh' ? '加载中' : 'Loading')} <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
