const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const admin = require('../middleware/admin');
const axios = require('axios');
const { getAllProposals, createProposal, getProposalById, updateProposal } = require('../controllers/proposalController');

router.get('/', getAllProposals);

router.get('/:id', getProposalById);

router.post('/', [auth, admin], createProposal);

router.put('/:id', [auth, admin], updateProposal);

function splitTextIntoChunks(text, limit = 450) {
  const chunks = [];
  let remainingText = text;
  while (remainingText.length > 0) {
    if (remainingText.length <= limit) {
      chunks.push(remainingText);
      break;
    }
    let cutIndex = remainingText.lastIndexOf(' ', limit);
    if (cutIndex === -1) cutIndex = limit;
    chunks.push(remainingText.slice(0, cutIndex));
    remainingText = remainingText.slice(cutIndex).trim();
  }
  return chunks;
}

router.post('/translate', [auth, admin], async (req, res) => {
  const { text, to } = req.body;
  if (!text) return res.status(400).json({ msg: "No text provided" });
  try {
    const chunks = splitTextIntoChunks(text);
    let translatedParts = [];
    for (const chunk of chunks) {
      const response = await axios.get(
        `https://api.mymemory.translated.net/get`, {
          params: {
            q: chunk,
            langpair: `en|${to || 'hi'}`
          }
        }
      );
      if (response.data.responseStatus !== 200) {
          console.warn("Translation chunk warning:", response.data.responseDetails);
          translatedParts.push(chunk); 
      } else {
          translatedParts.push(response.data.responseData.translatedText);
      }
    }
    res.json({ translatedText: translatedParts.join(' ') });
  } catch (err) {
    console.error("Translation API Error:", err.message);
    res.status(500).json({ msg: "Translation service failed" });
  }
});

module.exports = router;