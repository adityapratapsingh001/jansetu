const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getComments, addComment } = require('../controllers/commentController');

router.get('/:id', getComments);

router.post('/', auth, addComment);

module.exports = router;