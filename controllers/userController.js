const User = require('../models/User');
const Comment = require('../models/Comment');
const Donation = require('../models/Donation');

exports.getMyProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId).select('-password');
    const comments = await Comment.find({ user: userId })
      .populate('proposal', 'title')
      .sort({ createdAt: -1 });
    const donations = await Donation.find({ user: userId })
      .populate('proposal', 'title')
      .sort({ createdAt: -1 });
    res.json({ user, comments, donations });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};