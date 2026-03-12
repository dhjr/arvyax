const mongoose = require('mongoose');

const journalEntrySchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  ambience: {
    type: String,
    enum: ['forest', 'ocean', 'mountain'],
    required: true
  },
  text: {
    type: String,
    required: true
  },
  analysis: {
    emotion: String,
    keywords: [String],
    summary: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('JournalEntry', journalEntrySchema, 'arvyax_journal');
