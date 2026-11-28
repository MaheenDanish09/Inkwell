import mongoose from 'mongoose';

export const CATEGORIES = ['Technology', 'Design', 'Lifestyle', 'Tutorials', 'Business'];

const postSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    content: { type: String, required: true },
    excerpt: { type: String },
    coverImage: { type: String, default: '' },
    category: { type: String, required: true, enum: CATEGORIES },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true } // adds createdAt + updatedAt
);

postSchema.index({ createdAt: -1 });
postSchema.index({ category: 1, createdAt: -1 });

export default mongoose.model('Post', postSchema);
