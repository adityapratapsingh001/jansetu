const Proposal = require('../models/Proposal');

exports.getAllProposals = async (req, res) => {
  try {
    const proposals = await Proposal.aggregate([
      {
        $lookup: {
          from: 'comments',
          localField: '_id',
          foreignField: 'proposal',
          as: 'commentData'
        }
      },
      {
        $addFields: {
          comments: { $size: "$commentData" }
        }
      },
      {
        $project: {
          commentData: 0,
          __v: 0
        }
      },
      { $sort: { createdAt: -1 } }
    ]);
    res.json(proposals);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.getProposalById = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id);
    if (!proposal) return res.status(404).json({ msg: 'Proposal not found' });
    res.json(proposal);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') return res.status(404).json({ msg: 'Proposal not found' });
    res.status(500).send('Server Error');
  }
};

exports.createProposal = async (req, res) => {
  try {
    const { titleEn, titleHi, descEn, descHi, category, fundingTarget } = req.body;
    const newProposal = new Proposal({
      title: { en: titleEn, hi: titleHi },
      description: { en: descEn, hi: descHi },
      category,
      crowdfunding: {
        enabled: fundingTarget > 0,
        targetAmount: fundingTarget || 0
      }
    });
    const proposal = await newProposal.save();
    res.json(proposal);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
exports.updateProposal = async (req, res) => {
  try {
    const { titleEn, titleHi, descEn, descHi, category, fundingTarget } = req.body;
    const updated = await Proposal.findByIdAndUpdate(
      req.params.id, 
      {
        title: { en: titleEn, hi: titleHi },
        description: { en: descEn, hi: descHi },
        category,
        crowdfunding: {
          enabled: fundingTarget > 0,
          targetAmount: fundingTarget,
          raisedAmount: req.body.raisedAmount
        }
      }, 
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).send("Update failed");
  }
};