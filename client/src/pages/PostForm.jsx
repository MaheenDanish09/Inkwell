import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES } from '../constants';
import { gsap, prefersReducedMotion } from '../motion';

// Serves both /create-post and /edit-post/:id
export default function PostForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();
  const root = useRef(null);
  const fileInput = useRef(null);
  const [form, setForm] = useState({ title: '', category: CATEGORIES[0], content: '' });
  const [existingCover, setExistingCover] = useState('');
  const [coverFile, setCoverFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [removeCover, setRemoveCover] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    api(`/posts/${id}`)
      .then((p) => {
        if (p.author._id !== user.id) return navigate('/', { replace: true });
        setForm({ title: p.title, category: p.category, content: p.content });
        setExistingCover(p.coverImage || '');
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id, isEdit, user.id, navigate]);

  useLayoutEffect(() => {
    if (loading || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.form-item', { y: 24, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out' });
    }, root);
    return () => ctx.revert();
  }, [loading]);

  // Preview URL for a newly chosen file
  useEffect(() => {
    if (!coverFile) return setPreview('');
    const url = URL.createObjectURL(coverFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [coverFile]);

  const pickFile = (file) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) return setError('Cover must be a JPG, PNG, WEBP or GIF image');
    if (file.size > 5 * 1024 * 1024) return setError('Cover image must be under 5 MB');
    setError('');
    setCoverFile(file);
    setRemoveCover(false);
  };

  const clearCover = () => {
    setCoverFile(null);
    if (existingCover) setRemoveCover(true);
    if (fileInput.current) fileInput.current.value = '';
  };

  const shownCover = preview || (!removeCover && existingCover);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('Title is required');
    if (form.content.trim().length < 20) return setError('Content must be at least 20 characters');
    setBusy(true);
    setError('');
    const body = new FormData();
    body.append('title', form.title);
    body.append('category', form.category);
    body.append('content', form.content);
    if (coverFile) body.append('cover', coverFile);
    if (removeCover) body.append('removeCover', 'true');
    try {
      const post = await api(isEdit ? `/posts/${id}` : '/posts', { method: isEdit ? 'PUT' : 'POST', body });
      navigate(`/post/${post._id}`);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  if (loading) return <p className="py-10 text-center text-sm">Loading post…</p>;

  return (
    <form ref={root} onSubmit={onSubmit} className="mx-auto max-w-2xl space-y-5">
      <h1 className="form-item font-display text-4xl font-extrabold">{isEdit ? 'Edit post' : 'Write a post'}</h1>

      <div className="form-item">
        <span className="mb-1 block text-sm font-medium">Cover image <span className="text-moss">(optional)</span></span>
        {shownCover ? (
          <div className="group relative overflow-hidden rounded-xl border border-line">
            <img src={shownCover} alt="Cover preview" className="aspect-[16/7] w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 flex items-end justify-end gap-2 bg-gradient-to-t from-ink/60 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <button type="button" className="btn-ghost" onClick={() => fileInput.current.click()}>Replace</button>
              <button type="button" className="btn-danger" onClick={clearCover}>Remove</button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => fileInput.current.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); pickFile(e.dataTransfer.files[0]); }}
            className={`flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed py-10 text-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-moss hover:bg-moss/5 ${
              dragging ? 'scale-[1.02] border-moss bg-moss/10' : 'border-line bg-white'
            }`}>
            <span className="mb-1 text-3xl transition-transform duration-300 group-hover:scale-110">🖼️</span>
            <span className="font-semibold">Drop an image here or click to browse</span>
            <span className="text-moss">JPG, PNG, WEBP or GIF, up to 5 MB</span>
          </button>
        )}
        <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden"
          onChange={(e) => pickFile(e.target.files[0])} />
      </div>

      <div className="form-item">
        <label htmlFor="title" className="mb-1 block text-sm font-medium">Title</label>
        <input id="title" className="field" maxLength={150} value={form.title} onChange={set('title')} />
      </div>
      <div className="form-item">
        <label htmlFor="category" className="mb-1 block text-sm font-medium">Category</label>
        <select id="category" className="field" value={form.category} onChange={set('category')}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="form-item">
        <label htmlFor="content" className="mb-1 block text-sm font-medium">Content</label>
        <textarea id="content" rows={14} className="field font-body text-base leading-relaxed"
          placeholder="Start writing. Leave a blank line between paragraphs."
          value={form.content} onChange={set('content')} />
      </div>
      {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <div className="form-item flex gap-2">
        <button className="btn-primary" disabled={busy}>
          {busy ? 'Saving…' : isEdit ? 'Save changes' : 'Publish'}
        </button>
        <button type="button" className="btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
      </div>
    </form>
  );
}
