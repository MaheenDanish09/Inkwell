import { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../motion';

export default function ConfirmModal({ title, message, confirmLabel = 'Delete', busy, onConfirm, onCancel }) {
  const overlay = useRef(null);
  const panel = useRef(null);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const tl = gsap.timeline();
    tl.from(overlay.current, { opacity: 0, duration: 0.25 })
      .from(panel.current, { y: 40, scale: 0.85, opacity: 0, duration: 0.5, ease: 'back.out(1.8)' }, '<0.05');
    return () => tl.kill();
  }, []);

  return (
    <div ref={overlay} className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-sm" onClick={onCancel}>
      <div ref={panel} role="dialog" aria-modal="true" className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl"
           onClick={(e) => e.stopPropagation()}>
        <h3 className="font-display text-lg font-extrabold">{title}</h3>
        <p className="mt-2 text-sm text-ink/80">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button className="btn-ghost" onClick={onCancel}>Cancel</button>
          <button className="btn-danger" disabled={busy} onClick={onConfirm}>
            {busy ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
