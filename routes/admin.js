const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const { getDashboardStats, updateProposalStatus, deleteProposal, getProposalAnalytics } = require('../controllers/adminController');

router.get('/stats', [auth, admin], getDashboardStats);
router.patch('/proposal/:id/status', [auth, admin], updateProposalStatus);
router.delete('/proposal/:id', [auth, admin], deleteProposal);
router.get('/proposal/:id/analytics', [auth, admin], getProposalAnalytics);

module.exports = router;