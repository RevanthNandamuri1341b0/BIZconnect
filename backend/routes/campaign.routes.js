import express from 'express';
import { body, validationResult } from 'express-validator';
import Campaign from '../models/Campaign.js';
import Contact from '../models/Contact.js';
import Message from '../models/Message.js';
import Template from '../models/Template.js';
import { protect } from '../middleware/auth.js';
import { sendBulkMessages } from '../services/whatsapp.service.js';

const router = express.Router();

// @route   GET /api/campaigns
// @desc    Get all campaigns for user
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    const { status } = req.query;
    
    const query = { userId: req.user._id };
    if (status) query.status = status;

    const campaigns = await Campaign.find(query)
      .populate('template', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: campaigns,
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/campaigns
// @desc    Create a new campaign
// @access  Private
router.post('/', protect, [
  body('name').notEmpty().withMessage('Campaign name is required'),
  body('message').notEmpty().withMessage('Message is required'),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { contacts, tags } = req.body;
    let contactList = [];

    // Get contacts either by IDs or tags
    if (contacts && contacts.length > 0) {
      contactList = await Contact.find({
        _id: { $in: contacts },
        userId: req.user._id,
        status: 'active',
      });
    } else if (tags && tags.length > 0) {
      contactList = await Contact.find({
        userId: req.user._id,
        tags: { $in: tags },
        status: 'active',
      });
    }

    const campaign = await Campaign.create({
      ...req.body,
      userId: req.user._id,
      contacts: contactList.map(c => c._id),
      stats: {
        total: contactList.length,
        sent: 0,
        delivered: 0,
        failed: 0,
        pending: contactList.length,
      },
    });

    res.status(201).json({
      success: true,
      data: campaign,
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/campaigns/:id
// @desc    Get a single campaign
// @access  Private
router.get('/:id', protect, async (req, res, next) => {
  try {
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      userId: req.user._id,
    })
      .populate('template')
      .populate('contacts', 'name phone email');

    if (!campaign) {
      return res.status(404).json({ 
        success: false, 
        message: 'Campaign not found' 
      });
    }

    res.json({
      success: true,
      data: campaign,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/campaigns/:id
// @desc    Update a campaign
// @access  Private
router.put('/:id', protect, async (req, res, next) => {
  try {
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!campaign) {
      return res.status(404).json({ 
        success: false, 
        message: 'Campaign not found' 
      });
    }

    // Don't allow editing running or completed campaigns
    if (['running', 'completed'].includes(campaign.status)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Cannot edit a running or completed campaign' 
      });
    }

    Object.assign(campaign, req.body);
    await campaign.save();

    res.json({
      success: true,
      data: campaign,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/campaigns/:id
// @desc    Delete a campaign
// @access  Private
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const campaign = await Campaign.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!campaign) {
      return res.status(404).json({ 
        success: false, 
        message: 'Campaign not found' 
      });
    }

    // Delete associated messages
    await Message.deleteMany({ campaignId: campaign._id });

    res.json({
      success: true,
      message: 'Campaign deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/campaigns/:id/start
// @desc    Start a campaign
// @access  Private
router.post('/:id/start', protect, async (req, res, next) => {
  try {
    const campaign = await Campaign.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate('contacts');

    if (!campaign) {
      return res.status(404).json({ 
        success: false, 
        message: 'Campaign not found' 
      });
    }

    if (campaign.status === 'running') {
      return res.status(400).json({ 
        success: false, 
        message: 'Campaign is already running' 
      });
    }

    if (campaign.contacts.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Campaign has no contacts' 
      });
    }

    campaign.status = 'running';
    campaign.startedAt = new Date();
    await campaign.save();

    // Start sending messages
    const io = req.app.get('io');
    sendBulkMessages(campaign, io);

    res.json({
      success: true,
      data: campaign,
      message: 'Campaign started successfully',
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/campaigns/:id/pause
// @desc    Pause a campaign
// @access  Private
router.post('/:id/pause', protect, async (req, res, next) => {
  try {
    const campaign = await Campaign.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { status: 'paused' },
      { new: true }
    );

    if (!campaign) {
      return res.status(404).json({ 
        success: false, 
        message: 'Campaign not found' 
      });
    }

    res.json({
      success: true,
      data: campaign,
      message: 'Campaign paused successfully',
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/campaigns/:id/messages
// @desc    Get messages for a campaign
// @access  Private
router.get('/:id/messages', protect, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 50 } = req.query;
    
    const query = { 
      campaignId: req.params.id,
      userId: req.user._id,
    };
    if (status) query.status = status;

    const messages = await Message.find(query)
      .populate('contactId', 'name phone')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Message.countDocuments(query);

    res.json({
      success: true,
      data: messages,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;

