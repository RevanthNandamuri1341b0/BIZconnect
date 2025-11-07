import express from 'express';
import { body, validationResult } from 'express-validator';
import Template from '../models/Template.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/templates
// @desc    Get all templates for user
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    const { category, isActive } = req.query;
    
    const query = { userId: req.user._id };
    if (category) query.category = category;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const templates = await Template.find(query).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: templates,
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/templates
// @desc    Create a new template
// @access  Private
router.post('/', protect, [
  body('name').notEmpty().withMessage('Template name is required'),
  body('message').notEmpty().withMessage('Message is required'),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    // Extract variables from message (e.g., {{name}}, {{company}})
    const variableRegex = /\{\{(\w+)\}\}/g;
    const variables = [];
    let match;
    while ((match = variableRegex.exec(req.body.message)) !== null) {
      if (!variables.includes(match[1])) {
        variables.push(match[1]);
      }
    }

    const template = await Template.create({
      ...req.body,
      variables,
      userId: req.user._id,
    });

    res.status(201).json({
      success: true,
      data: template,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/templates/:id
// @desc    Get a single template
// @access  Private
router.get('/:id', protect, async (req, res, next) => {
  try {
    const template = await Template.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!template) {
      return res.status(404).json({ 
        success: false, 
        message: 'Template not found' 
      });
    }

    res.json({
      success: true,
      data: template,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/templates/:id
// @desc    Update a template
// @access  Private
router.put('/:id', protect, async (req, res, next) => {
  try {
    // Re-extract variables if message is updated
    if (req.body.message) {
      const variableRegex = /\{\{(\w+)\}\}/g;
      const variables = [];
      let match;
      while ((match = variableRegex.exec(req.body.message)) !== null) {
        if (!variables.includes(match[1])) {
          variables.push(match[1]);
        }
      }
      req.body.variables = variables;
    }

    const template = await Template.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!template) {
      return res.status(404).json({ 
        success: false, 
        message: 'Template not found' 
      });
    }

    res.json({
      success: true,
      data: template,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/templates/:id
// @desc    Delete a template
// @access  Private
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const template = await Template.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!template) {
      return res.status(404).json({ 
        success: false, 
        message: 'Template not found' 
      });
    }

    res.json({
      success: true,
      message: 'Template deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

export default router;

