import express from 'express';
import { generateBlog, generateImage } from '../utils/aiGenerator.js';

const router = express.Router();

router.post('/generate', async (req, res) => {
  const { topic, tone = 'professional', length = 1000, withImage = false } =
    req.body;

  if (!topic) {
    return res.status(400).json({ message: 'Topic is required.' });
  }

  try {
    const blog = await generateBlog({ topic, tone, length });
    const imageUrl = withImage ? await generateImage(blog.title) : null;
    return res.json({
      title: blog.title,
      content: blog.content,
      imageUrl,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: 'Failed to generate blog.',
      details: error.message,
    });
  }
});

export default router;

