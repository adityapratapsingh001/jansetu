const Comment = require('../models/Comment');
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`;
const promptTemplate = `
You are an expert in human sentiment analysis.
Analyze this comments and return the overall rating of the comment.
The Rating can range from -5 for completely negative to +5 for completely positive and 0 for neutral
You also need to return comparative score. Comparative = (Total sentiment score) / (Number of tokens)
The final reponse from you should contain score::comparaive example "3::3" and nothing more than that.

Here is the comment: 
`;

exports.getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ proposal: req.params.id })
      .populate('user', 'name isVerified')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).send('Server Error');
  }
};

exports.addComment = async (req, res) => {
  try {
    const { text, proposalId } = req.body;
    const response = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: promptTemplate + text }],
          },
        ],
      }),
    });
    if (!response.ok) {
      const errText = await response.text();
      console.error("❌ Gemini error:", errText);
      return res.status(500).json({ error: "Gemini API failed" });
    }
    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response";
    const sentiment = rawText.split("::");
    let sentimentLabel = 'neutral';
    if (Number(sentiment[0]) > 0) sentimentLabel = 'positive';
    if (Number(sentiment[0]) < 0) sentimentLabel = 'negative';
    const newComment = new Comment({
      user: req.user.id,
      proposal: proposalId,
      text,
      sentiment: {
        score: Number(sentiment[0]),
        comparative: Number(sentiment[1])
      },
      sentimentLabel
    });
    const comment = await newComment.save();
    const fullComment = await Comment.findById(comment._id).populate('user', 'name isVerified');
    res.json(fullComment);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};