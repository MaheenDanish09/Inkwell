import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { gsap, prefersReducedMotion } from '../motion';
import CategoryBar from '../components/CategoryBar';
import PostCard from '../components/PostCard';
import ConfirmModal from '../components/ConfirmModal';
import Words from '../components/Words';

export default function Home() {
  const { user } = useAuth();
  const [category, setCategory] = useState('All');
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const hero = useRef(null);
  const grid = useRef(null);

  // Re-queries the API whenever the category changes (no page reload)
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError('');
    api(`/posts?category=${encodeURIComponent(category)}`)
      .then((data) => !ignore && setPosts(data))
      .catch((e) => !ignore && setError(e.message))
      .finally(() => !ignore && setLoading(false));
    return () => { ignore = true; };
  }, [category]);

  // Hero intro: headline words rise, blobs drift
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.word-in', { yPercent: 110, rotate: 4, duration: 0.9, stagger: 0.07, ease: 'power4.out', delay: 0.2 });
      gsap.from('.hero-sub', { y: 20, opacity: 0, duration: 0.7, delay: 0.8, ease: 'power2.out' });
      gsap.from('.hero-bar', { y: 20, opacity: 0, duration: 0.7, delay: 0.95, ease: 'power2.out' });
      gsap.to('.blob-a', { x: 40, y: -30, scale: 1.15, duration: 6, repeat: -1, yoyo: true, ease: 'sine.inOut' });
      gsap.to('.blob-b', { x: -50, y: 30, scale: 0.9, duration: 7, repeat: -1, yoyo: true, ease: 'sine.inOut' });
    }, hero);
    return () => ctx.revert();
  }, []);

  // Cards stagger in each time the list changes
  useLayoutEffect(() => {
    if (loading || prefersReducedMotion() || !grid.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.post-card',
        { y: 50, opacity: 0, scale: 0.94 },
        { y: 0, opacity: 1, scale: 1, duration: 0.7, stagger: 0.09, ease: 'power3.out', clearProps: 'transform,opacity' });
    }, grid);
    return () => ctx.revert();
  }, [posts, loading]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api(`/posts/${toDelete._id}`, { method: 'DELETE' });
      setPosts((p) => p.filter((x) => x._id !== toDelete._id));
      setToDelete(null);
    } catch (e) {
      setError(e.message);
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <section ref={hero} className="relative -mx-4 mb-8 overflow-hidden px-4 py-6">
        <div className="blob-a pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full bg-saffron/40 blur-3xl" />
        <div className="blob-b pointer-events-none absolute -left-16 top-10 h-56 w-56 rounded-full bg-moss/30 blur-3xl" />
        <h1 className="relative font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
          <Words text="What the community is writing" />
        </h1>
        <p className="hero-sub relative mt-4 max-w-xl font-body text-lg text-ink/75">
          Stories, tutorials and ideas from people who like to share what they know.
        </p>
        <div className="hero-bar relative mt-6"><CategoryBar active={category} onChange={setCategory} /></div>
      </section>

      {error && <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading posts">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-80 animate-pulse rounded-xl border border-line bg-white" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <p className="py-10 text-center text-moss">
          No posts in {category === 'All' ? 'the feed' : category} yet. Be the first to write one.
        </p>
      ) : (
        <div ref={grid} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <PostCard key={p._id} post={p} onDelete={setToDelete}
              isOwner={user && p.author?._id === user.id} />
          ))}
        </div>
      )}

      {toDelete && (
        <ConfirmModal title="Delete this post?" busy={deleting}
          message={`“${toDelete.title}” will be permanently removed.`}
          onConfirm={confirmDelete} onCancel={() => setToDelete(null)} />
      )}
    </>
  );
}
