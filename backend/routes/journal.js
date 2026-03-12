const express = require('express');
const router = express.Router();
const JournalEntry = require('../models/JournalEntry');
const { analyzeEmotion } = require('../services/llmService');

// POST /api/journal
router.post('/', async (req, res) => {
  try {
    const { userId, ambience, text } = req.body;
    console.log(`Received entry for user ${userId}, ambience: ${ambience}`);
    
    // Analyze emotion using LLM
    console.log('Starting LLM analysis...');
    const analysis = await analyzeEmotion(text);
    console.log('LLM analysis complete:', analysis);
    
    const entry = new JournalEntry({
      userId,
      ambience,
      text,
      analysis
    });
    
    await entry.save();
    console.log('Entry saved to MongoDB');
    res.status(201).json(entry);
  } catch (error) {
    console.error('Error in POST /api/journal:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/journal/:userId
router.get('/:userId', async (req, res) => {
  try {
    const entries = await JournalEntry.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/journal/analyze
router.post('/analyze', async (req, res) => {
  try {
    const { text } = req.body;
    const analysis = await analyzeEmotion(text);
    res.json(analysis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/journal/insights/:userId
router.get('/insights/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    const entries = await JournalEntry.find({ userId });
    
    if (entries.length === 0) {
      return res.json({
        totalEntries: 0,
        topEmotion: 'N/A',
        mostUsedAmbience: 'N/A',
        recentKeywords: []
      });
    }

    // Calculate top emotion
    const emotionCounts = {};
    const ambienceCounts = {};
    let allKeywords = [];

    entries.forEach(e => {
      const emotion = e.analysis?.emotion || 'unknown';
      emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
      
      ambienceCounts[e.ambience] = (ambienceCounts[e.ambience] || 0) + 1;
      
      if (e.analysis?.keywords) {
        allKeywords = [...allKeywords, ...e.analysis.keywords];
      }
    });

    const topEmotion = Object.keys(emotionCounts).reduce((a, b) => emotionCounts[a] > emotionCounts[b] ? a : b);
    const mostUsedAmbience = Object.keys(ambienceCounts).reduce((a, b) => ambienceCounts[a] > ambienceCounts[b] ? a : b);
    const recentKeywords = [...new Set(allKeywords)].slice(0, 5);

    res.json({
      totalEntries: entries.length,
      topEmotion,
      mostUsedAmbience,
      recentKeywords
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
