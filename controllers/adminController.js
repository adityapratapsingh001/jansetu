const User = require('../models/User');
const Proposal = require('../models/Proposal');
const Comment = require('../models/Comment');
const mongoose = require('mongoose');

exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      verifiedUsers,
      totalProposals,
      totalComments,
      fundingStats
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isVerified: true }),
      Proposal.countDocuments(),
      Comment.countDocuments(),
      Proposal.aggregate([
        { $group: { _id: null, totalRaised: { $sum: "$crowdfunding.raisedAmount" } } }
      ])
    ]);
    res.json({
      totalUsers: totalUsers-1,
      verifiedUsers,
      totalProposals,
      totalComments,
      totalFunding: fundingStats[0]?.totalRaised || 0
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
};

exports.updateProposalStatus = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) return res.status(404).json({ msg: "Not found" });
    proposal.status = proposal.status === 'active' ? 'closed' : 'active';
    await proposal.save();
    res.json(proposal);
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

exports.deleteProposal = async (req, res) => {
  try {
    await Proposal.findByIdAndDelete(req.params.id);
    await Comment.deleteMany({ proposal: req.params.id });
    res.json({ msg: "Proposal Deleted" });
  } catch (err) {
    res.status(500).send('Server Error');
  }
};
exports.getProposalAnalytics = async (req, res) => {
  try {
    const { id } = req.params;
    const sentimentStats = await Comment.aggregate([
      { $match: { proposal: new mongoose.Types.ObjectId(id) } },
      { $group: { _id: "$sentimentLabel", count: { $sum: 1 } } }
    ]);
    const recentComments = await Comment.find({ proposal: id })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('user', 'name isVerified');
    res.json({ sentimentStats, recentComments });
  } catch (err) {
    console.error(err);
    res.status(500).send('Analytics Error');
  }
};