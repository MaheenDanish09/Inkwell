import { useLayoutEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { gsap, prefersReducedMotion } from '../motion';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const root = useRef(null);

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(root.current, { yPercent: -100, duration: 0.8, ease: 'power3.out' });
      gsap.from('.nav-item', { y: -12, duration: 0.5, stagger: 0.08, delay: 0.3, ease: 'power2.out' });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <header ref={root} className="sticky top-0 z-30 border-b border-line bg-paper/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="nav-item group font-display text-2xl font-extrabold tracking-tight">
          Inkwell
          <span className="inline-block text-saffron transition-transform duration-500 group-hover:scale-150 group-hover:rotate-[360deg]">.</span>
        </Link>
        <div className="flex items-center gap-2 text-sm">
          {user ? (
            <>
              <span className="nav-item hidden text-moss sm:inline">Hi, {user.username}</span>
              <NavLink to="/create-post" className="nav-item btn-primary">Write a post</NavLink>
              <button className="nav-item btn-ghost" onClick={() => { logout(); navigate('/'); }}>Log out</button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="nav-item btn-ghost">Log in</NavLink>
              <NavLink to="/signup" className="nav-item btn-primary">Sign up</NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
