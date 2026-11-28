import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { CATEGORY_GRADIENTS, formatDate, readingTime } from '../constants';
import { gsap, ScrollTrigger, prefersReducedMotion } from '../motion';
import ConfirmModal from '../components/ConfirmModal';
import Words from '../components/Words';

export default function PostDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const root = useRef(null);

  useEffect(() => {
    api(`/posts/${id}`).then(setPost).catch((e) => setError(e.message));
  }, [id]);

  useLayoutEffect(() => {
    if (!post || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.word-in', { yPercent: 110, duration: 0.9, stagger: 0.06, ease: 'power4.out' });
      gsap.from('.meta-in', { y: 16, opacity: 0, duration: 0.6, stagger: 0.1, delay: 0.5, ease: 'power2.out' });
      gsap.from('.cover-in', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'power4.inOut' });
      gsap.from('.cover-img', { scale: 1.3, duration: 1.6, ease: 'power3.out' });

      // parallax on the cover while scrolling
      gsap.to('.cover-img', {
        yPercent: 12, ease: 'none',
        scrollTrigger: { trigger: '.cover-in', start: 'top top+=80', end: 'bottom top', scrub: true },
      });
      // reading progress bar
      gsap.to('.progress', {
        scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
      });
      // paragraphs fade up as they enter the viewport
      ScrollTrigger.batch('.para', {
        start: 'top 90%', once: true,
        onEnter: (els) => gsap.from(els, { y: 30, opacity: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out' }),
      });
    }, root);
    return () => ctx.revert();
  }, [post]);

  const remove = async () => {
    setBusy(true);
    try {
      await api(`/posts/${id}`, { method: 'DELETE' });
      navigate('/', { replace: true });
    } catch (e) {
      setError(e.message);
      setConfirming(false);
      setBusy(false);
    }
  };

  if (error) return <p className="py-10 text-center text-red-800">{error}</p>;
  if (!post) return <p className="py-10 text-center text-sm">Loading…</p>;
  const isOwner = user && post.author._id === user.id;
  const paragraphs = post.content.split(/\n{2,}/).filter((p) => p.trim());

  return (
    <article ref={root} className="mx-auto max-w-2xl">
      <div className="progress fixed left-0 top-0 z-40 h-1 w-full origin-left scale-x-0 bg-saffron" />
      <Link to="/" className="link-grow meta-in inline-block text-sm text-moss">← All posts</Link>

      <span className="meta-in mt-6 block w-fit rounded-full bg-saffron/25 px-2.5 py-0.5 text-xs font-semibold">
        {post.category}
      </span>
      <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.1] sm:text-5xl">
        <Words text={post.title} />
      </h1>
      <p className="meta-in mt-4 text-sm text-moss">
        By {post.author.username} · {formatDate(post.createdAt)} · {readingTime(post.content)} min read
        {post.updatedAt !== post.createdAt && ` · edited ${formatDate(post.updatedAt)}`}
      </p>

      {isOwner && (
        <div className="meta-in mt-4 flex gap-2">
          <Link to={`/edit-post/${post._id}`} className="btn-ghost">Edit</Link>
          <button className="btn-danger" onClick={() => setConfirming(true)}>Delete</button>
        </div>
      )}

      <div className="cover-in -mx-4 mt-8 overflow-hidden rounded-xl sm:mx-0">
        {post.coverImage ? (
          <img src={post.coverImage} alt="" className="cover-img aspect-[16/9] w-full object-cover" />
        ) : (
          <div className={`cover-img aspect-[16/9] w-full bg-gradient-to-br ${CATEGORY_GRADIENTS[post.category]}`} />
        )}
      </div>

      <div className="mt-10 space-y-6 font-body text-lg leading-8">
        {paragraphs.map((p, i) => (
          <p key={i} className={`para whitespace-pre-wrap ${i === 0
            ? 'first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-6xl first-letter:font-extrabold first-letter:leading-[0.8] first-letter:text-moss'
            : ''}`}>{p}</p>
        ))}
      </div>

      {confirming && (
        <ConfirmModal title="Delete this post?" busy={busy}
          message="This permanently removes the post and can’t be undone."
          onConfirm={remove} onCancel={() => setConfirming(false)} />
      )}
    </article>
  );
}
