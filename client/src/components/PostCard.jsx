import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORY_GRADIENTS, formatDate } from '../constants';
import { gsap, hasFinePointer, prefersReducedMotion } from '../motion';

export default function PostCard({ post, isOwner, onDelete }) {
  const card = useRef(null);
  const canTilt = typeof window !== 'undefined' && hasFinePointer() && !prefersReducedMotion();

  // 3D tilt that follows the pointer, plus a lift
  const onMove = (e) => {
    if (!canTilt) return;
    const r = card.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(card.current, {
      rotationY: px * 10, rotationX: -py * 10, y: -8,
      transformPerspective: 900, duration: 0.4, ease: 'power2.out', overwrite: 'auto',
    });
  };
  const onLeave = () => {
    if (!canTilt) return;
    gsap.to(card.current, { rotationX: 0, rotationY: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.6)', overwrite: 'auto' });
  };

  return (
    <div className="post-card">
      <article ref={card} onMouseMove={onMove} onMouseLeave={onLeave}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white transition-shadow duration-500 hover:shadow-2xl hover:shadow-ink/15">
        <Link to={`/post/${post._id}`} className="shine relative block aspect-[16/10] overflow-hidden" tabIndex={-1} aria-hidden="true">
          {post.coverImage ? (
            <img src={post.coverImage} alt="" loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
          ) : (
            <div className={`h-full w-full bg-gradient-to-br ${CATEGORY_GRADIENTS[post.category]} transition-transform duration-700 ease-out group-hover:scale-110`}>
              <span className="absolute -bottom-6 -right-2 select-none font-display text-8xl font-extrabold text-white/20 transition-transform duration-700 group-hover:-translate-x-3 group-hover:-translate-y-2">
                {post.title.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          <span className="absolute left-3 top-3 z-[3] rounded-full bg-paper/95 px-2.5 py-0.5 text-xs font-semibold shadow">
            {post.category}
          </span>
        </Link>

        <div className="flex flex-1 flex-col p-5">
          <h2 className="font-display text-xl font-extrabold leading-snug">
            <Link to={`/post/${post._id}`} className="bg-gradient-to-r from-saffron to-saffron bg-[length:0%_3px] bg-left-bottom bg-no-repeat transition-[background-size] duration-500 group-hover:bg-[length:100%_3px]">
              {post.title}
            </Link>
          </h2>
          <p className="mt-2 flex-1 font-body text-[15px] leading-relaxed text-ink/80">{post.excerpt}</p>

          <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs text-moss">
            <span className="flex items-center gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-ink text-[11px] font-bold text-paper transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
                {(post.author?.username || '?').charAt(0).toUpperCase()}
              </span>
              {post.author?.username || 'Unknown'} · {formatDate(post.createdAt)}
            </span>
            {isOwner ? (
              <span className="flex gap-3 font-semibold">
                <Link to={`/edit-post/${post._id}`} className="link-grow">Edit</Link>
                <button onClick={() => onDelete(post)} className="text-red-700 hover:underline">Delete</button>
              </span>
            ) : (
              <Link to={`/post/${post._id}`} className="font-semibold opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 -translate-x-2">
                Read →
              </Link>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
