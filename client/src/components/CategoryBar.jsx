import { useLayoutEffect, useRef } from 'react';
import { FILTERS } from '../constants';
import { gsap, prefersReducedMotion } from '../motion';

// A single pill slides between the filters instead of each one toggling a colour.
export default function CategoryBar({ active, onChange }) {
  const wrap = useRef(null);
  const pill = useRef(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const move = (animate) => {
      const btn = wrap.current.querySelector(`[data-cat="${active}"]`);
      if (!btn) return;
      const vars = { x: btn.offsetLeft, width: btn.offsetWidth };
      if (animate && !prefersReducedMotion()) {
        gsap.to(pill.current, { ...vars, duration: 0.55, ease: 'elastic.out(1, 0.8)' });
      } else {
        gsap.set(pill.current, vars);
      }
    };
    move(!first.current);
    first.current = false;
    const onResize = () => move(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [active]);

  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-2" role="tablist" aria-label="Filter by category">
      <div ref={wrap} className="relative flex w-max gap-1 rounded-full border border-line bg-white p-1">
        <span ref={pill} className="absolute inset-y-1 left-0 rounded-full bg-ink" aria-hidden="true" />
        {FILTERS.map((c) => (
          <button key={c} data-cat={c} role="tab" aria-selected={active === c} onClick={() => onChange(c)}
            className={`relative z-10 whitespace-nowrap rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-300 ${
              active === c ? 'text-paper' : 'text-ink hover:text-moss'
            }`}>
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
