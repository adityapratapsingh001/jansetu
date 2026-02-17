const mongoose = require('mongoose');

const ProposalSchema = new mongoose.Schema({
  title: {
    en: { type: String, required: true },
    hi: { type: String, required: true }
  },
  description: {
    en: { type: String, required: true },
    hi: { type: String, required: true }
  },
  category: { type: String, required: true },
  status: { type: String, enum: ['active', 'closed'], default: 'active' },
  crowdfunding: {
    enabled: { type: Boolean, default: false },
    targetAmount: { type: Number, default: 0 },
    raisedAmount: { type: Number, default: 0 }
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Proposal', ProposalSchema);