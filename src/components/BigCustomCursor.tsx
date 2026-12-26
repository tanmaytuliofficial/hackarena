import React, { useEffect, useRef } from 'react';

export const BigCustomCursor: React.FC = () => {
  const cursorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;

    const el = cursorRef.current;
    if (!el) return;

    let rafId = 0;
    let x = -100;
    let y = -100;
    let isPointer = false;
    let isDown = false;
    let visible = false;

    const render = () => {
      rafId = 0;
      const scale = isDown ? 0.88 : isPointer ? 1.18 : 1;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
      el.style.opacity = visible ? '1' : '0';
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(render);
    };

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      visible = true;
      const target = e.target as HTMLElement | null;
      isPointer = Boolean(
        target?.closest('a, button, [role="button"], input, select, textarea')
      );
      schedule();
    };

    const onDown = () => {
      isDown = true;
      schedule();
    };

    const onUp = () => {
      isDown = false;
      schedule();
    };

    const onLeave = () => {
      visible = false;
      schedule();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] hidden md:block opacity-0 transition-opacity duration-150 will-change-transform origin-top-left"
      style={{ transform: 'translate3d(-100px, -100px, 0)' }}
    >
      <svg
        viewBox="0 0 36 36"
        className="w-10 h-10 -ml-1 -mt-0.5 drop-shadow-[0_6px_14px_rgba(17,19,21,0.28)]"
        fill="none"
      >
        <path
          d="M5 3 L30 16 L18 19.5 L14 31.5 Z"
          fill="#111315"
          stroke="#FFFFFF"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="19.5" r="2.2" fill="#22D3EE" />
      </svg>
    </div>
  );
};
