import { Router } from 'express';
import mongoose from 'mongoose';
import Post, { CATEGORIES } from '../models/Post.js';
import verifyToken from '../middleware/verifyToken.js';
import { uploadCover, removeFile } from '../middleware/upload.js';

const router = Router();

const makeExcerpt = (text) => {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > 160 ? clean.slice(0, 160).trimEnd() + '…' : clean;
};

const validate = ({ title, content, category }) => {
  if (!title || !title.trim()) return 'Title is required';
  if (!content || content.trim().length < 20) return 'Content must be at least 20 characters';
  if (!CATEGORIES.includes(category)) return 'Choose a valid category';
  return null;
};

const validId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id)
    ? next()
    : res.status(400).json({ message: 'Invalid post id' });

const coverPath = (file) => (file ? `/uploads/${file.filename}` : undefined);

// Public: feed (optionally filtered by ?category=)
router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    const { category } = req.query;
    if (category && category !== 'All') {
      if (!CATEGORIES.includes(category))
        return res.status(400).json({ message: 'Unknown category' });
      filter.category = category;
    }
    const posts = await Post.find(filter)
      .sort({ createdAt: -1 })
      .select('-content')
      .populate('author', 'username');
    res.json(posts);
  } catch (err) {
    next(err);
  }
});

// Public: single post for the detail page
router.get('/:id', validId, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'username');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (err) {
    next(err);
  }
});

// Protected: create (multipart form, optional "cover" image)
router.post('/', verifyToken, uploadCover, async (req, res, next) => {
  try {
    const error = validate(req.body);
    if (error) {
      removeFile(coverPath(req.file));
      return res.status(400).json({ message: error });
    }
    const { title, content, category } = req.body;
    const post = await Post.create({
      title, content, category,
      excerpt: makeExcerpt(content),
      coverImage: coverPath(req.file) || '',
      author: req.user.id,
    });
    await post.populate('author', 'username');
    res.status(201).json(post);
  } catch (err) {
    removeFile(coverPath(req.file));
    next(err);
  }
});

// Protected: update (author only). Send "cover" to replace, removeCover=true to clear.
router.put('/:id', verifyToken, validId, uploadCover, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      removeFile(coverPath(req.file));
      return res.status(404).json({ message: 'Post not found' });
    }
    if (post.author.toString() !== req.user.id) {
      removeFile(coverPath(req.file));
      return res.status(403).json({ message: 'You can only edit your own posts' });
    }
    const error = validate(req.body);
    if (error) {
      removeFile(coverPath(req.file));
      return res.status(400).json({ message: error });
    }

    const { title, content, category, removeCover } = req.body;
    Object.assign(post, { title, content, category, excerpt: makeExcerpt(content) });
    if (req.file) {
      removeFile(post.coverImage);
      post.coverImage = coverPath(req.file);
    } else if (removeCover === 'true') {
      removeFile(post.coverImage);
      post.coverImage = '';
    }
    await post.save();
    await post.populate('author', 'username');
    res.json(post);
  } catch (err) {
    removeFile(coverPath(req.file));
    next(err);
  }
});

// Protected: delete (author only)
router.delete('/:id', verifyToken, validId, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.author.toString() !== req.user.id)
      return res.status(403).json({ message: 'You can only delete your own posts' });
    removeFile(post.coverImage);
    await post.deleteOne();
    res.json({ message: 'Post deleted' });
  } catch (err) {
    next(err);
  }
});

export default router;
