import { useEffect, useRef, useState } from 'react';

export function MagneticCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    document.body.classList.add('director-cursor-on');

    const onMove = (e: MouseEvent) => {
      // Zero-lag direct hardware transform — razor snappy!
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      if (!visible) setVisible(true);

      const t = e.target as HTMLElement | null;
      const tagged = t?.closest<HTMLElement>('[data-cursor]');
      if (tagged) {
        setLabel(tagged.getAttribute('data-cursor-label') || '');
        setActive(true);
      } else if (t?.closest('a, button')) {
        setLabel('');
        setActive(true);
      } else {
        setLabel('');
        setActive(false);
      }
    };

    const onDown = () => {
      // Immediately clear floating cursor label on click so it never lingers over newly opened modals
      setLabel('');
      setActive(false);
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      document.body.classList.remove('director-cursor-on');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [visible]);

  const hasText = Boolean(label);

  return (
    <div
      ref={cursorRef}
      style={{
        width: hasText ? 84 : active ? 30 : 12,
        height: hasText ? 84 : active ? 30 : 12,
        backgroundColor: hasText ? '#FF3B1F' : '#F1EFEA',
        mixBlendMode: hasText ? 'normal' : 'difference',
        opacity: visible ? 1 : 0,
        marginLeft: hasText ? -42 : active ? -15 : -6,
        marginTop: hasText ? -42 : active ? -15 : -6,
      }}
      className="fixed top-0 left-0 z-[150] pointer-events-none flex items-center justify-center rounded-full transition-[width,height,background-color,opacity,margin] duration-100 ease-out will-change-transform"
    >
      {hasText && (
        <span className="font-tc text-[10px] font-semibold tracking-[0.14em] text-[#F1EFEA] uppercase">
          {label}
        </span>
      )}
    </div>
  );
}
