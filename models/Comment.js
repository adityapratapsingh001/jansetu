const mongoose = require('mongoose');
const CommentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  proposal: { type: mongoose.Schema.Types.ObjectId, ref: 'Proposal', required: true },
  text: { type: String, required: true },
  sentiment: {
    score: { type: Number, default: 0 },
    comparative: { type: Number, default: 0 }
  },
  sentimentLabel: { type: String, default: 'neutral' },
  language: { type: String, default: 'en' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Comment', CommentSchema);