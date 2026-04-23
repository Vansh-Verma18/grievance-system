const express = require('express');
const router = express.Router();
const Grievance = require('../models/Grievance');
const { protect } = require('../middleware/auth');

// All grievance routes are protected
router.use(protect);

// GET /api/grievances/search?title=xyz  — must be before /:id
router.get('/search', async (req, res) => {
  try {
    const { title, category, status } = req.query;
    const query = { student: req.user._id };

    if (title) {
      query.title = { $regex: title, $options: 'i' };
    }
    if (category) {
      query.category = category;
    }
    if (status) {
      query.status = status;
    }

    const grievances = await Grievance.find(query).sort({ createdAt: -1 });
    res.json({ count: grievances.length, grievances });
  } catch (error) {
    res.status(500).json({ message: 'Error searching grievances' });
  }
});

// POST /api/grievances — submit grievance
router.post('/', async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Title, description, and category are required' });
    }

    const grievance = await Grievance.create({
      title,
      description,
      category,
      student: req.user._id
    });

    await grievance.populate('student', 'name email');
    res.status(201).json({ message: 'Grievance submitted successfully', grievance });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Error submitting grievance' });
  }
});

// GET /api/grievances — view all grievances for logged-in user
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = 'createdAt', order = 'desc' } = req.query;
    const sortObj = { [sort]: order === 'asc' ? 1 : -1 };

    const grievances = await Grievance.find({ student: req.user._id })
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate('student', 'name email');

    const total = await Grievance.countDocuments({ student: req.user._id });

    res.json({
      grievances,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching grievances' });
  }
});

// GET /api/grievances/:id — view grievance by ID
router.get('/:id', async (req, res) => {
  try {
    const grievance = await Grievance.findOne({
      _id: req.params.id,
      student: req.user._id
    }).populate('student', 'name email');

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    res.json({ grievance });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid grievance ID' });
    }
    res.status(500).json({ message: 'Error fetching grievance' });
  }
});

// PUT /api/grievances/:id — update grievance
router.put('/:id', async (req, res) => {
  try {
    const { title, description, category, status } = req.body;

    const grievance = await Grievance.findOne({
      _id: req.params.id,
      student: req.user._id
    });

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found or unauthorized' });
    }

    if (title) grievance.title = title;
    if (description) grievance.description = description;
    if (category) grievance.category = category;
    if (status) grievance.status = status;

    await grievance.save();
    await grievance.populate('student', 'name email');

    res.json({ message: 'Grievance updated successfully', grievance });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid grievance ID' });
    }
    res.status(500).json({ message: 'Error updating grievance' });
  }
});

// DELETE /api/grievances/:id — delete grievance
router.delete('/:id', async (req, res) => {
  try {
    const grievance = await Grievance.findOneAndDelete({
      _id: req.params.id,
      student: req.user._id
    });

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found or unauthorized' });
    }

    res.json({ message: 'Grievance deleted successfully' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid grievance ID' });
    }
    res.status(500).json({ message: 'Error deleting grievance' });
  }
});

module.exports = router;
