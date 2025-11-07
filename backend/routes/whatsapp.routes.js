import express from 'express';
import { protect } from '../middleware/auth.js';
import { getWhatsAppStatus, disconnectWhatsApp } from '../services/whatsapp.service.js';

const router = express.Router();

// @route   GET /api/whatsapp/status
// @desc    Get WhatsApp connection status
// @access  Private
router.get('/status', protect, async (req, res, next) => {
  try {
    const status = getWhatsAppStatus();
    
    res.json({
      success: true,
      data: status,
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/whatsapp/disconnect
// @desc    Disconnect WhatsApp
// @access  Private
router.post('/disconnect', protect, async (req, res, next) => {
  try {
    await disconnectWhatsApp();
    
    res.json({
      success: true,
      message: 'WhatsApp disconnected successfully',
    });
  } catch (error) {
    next(error);
  }
});

export default router;

