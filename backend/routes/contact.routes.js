import express from 'express';
import { body, validationResult } from 'express-validator';
import multer from 'multer';
import csv from 'csv-parser';
import fs from 'fs';
import Contact from '../models/Contact.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

// @route   GET /api/contacts
// @desc    Get all contacts for user
// @access  Private
router.get('/', protect, async (req, res, next) => {
  try {
    const { tag, status, search, page = 1, limit = 50 } = req.query;
    
    const query = { userId: req.user._id };
    
    if (tag) query.tags = tag;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const contacts = await Contact.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Contact.countDocuments(query);

    res.json({
      success: true,
      data: contacts,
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

// @route   POST /api/contacts
// @desc    Create a new contact
// @access  Private
router.post('/', protect, [
  body('name').notEmpty().withMessage('Name is required'),
  body('phone').notEmpty().withMessage('Phone is required'),
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const contact = await Contact.create({
      ...req.body,
      userId: req.user._id,
    });

    res.status(201).json({
      success: true,
      data: contact,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false, 
        message: 'Contact with this phone number already exists' 
      });
    }
    next(error);
  }
});

// @route   GET /api/contacts/:id
// @desc    Get a single contact
// @access  Private
router.get('/:id', protect, async (req, res, next) => {
  try {
    const contact = await Contact.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!contact) {
      return res.status(404).json({ 
        success: false, 
        message: 'Contact not found' 
      });
    }

    res.json({
      success: true,
      data: contact,
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/contacts/:id
// @desc    Update a contact
// @access  Private
router.put('/:id', protect, async (req, res, next) => {
  try {
    const contact = await Contact.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!contact) {
      return res.status(404).json({ 
        success: false, 
        message: 'Contact not found' 
      });
    }

    res.json({
      success: true,
      data: contact,
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/contacts/:id
// @desc    Delete a contact
// @access  Private
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const contact = await Contact.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!contact) {
      return res.status(404).json({ 
        success: false, 
        message: 'Contact not found' 
      });
    }

    res.json({
      success: true,
      message: 'Contact deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/contacts/import
// @desc    Import contacts from CSV
// @access  Private
router.post('/import', protect, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please upload a CSV file' 
      });
    }

    const contacts = [];
    const errors = [];

    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on('data', (row) => {
        if (row.name && row.phone) {
          contacts.push({
            userId: req.user._id,
            name: row.name,
            phone: row.phone,
            email: row.email || '',
            company: row.company || '',
            tags: row.tags ? row.tags.split(',').map(t => t.trim()) : [],
          });
        } else {
          errors.push(`Invalid row: ${JSON.stringify(row)}`);
        }
      })
      .on('end', async () => {
        try {
          // Use insertMany with ordered: false to continue on duplicates
          const result = await Contact.insertMany(contacts, { ordered: false });
          
          // Clean up uploaded file
          fs.unlinkSync(req.file.path);

          res.json({
            success: true,
            message: `Successfully imported ${result.length} contacts`,
            data: {
              imported: result.length,
              errors: errors.length,
            },
          });
        } catch (insertError) {
          fs.unlinkSync(req.file.path);
          
          // Handle partial success
          const inserted = insertError.insertedDocs ? insertError.insertedDocs.length : 0;
          res.json({
            success: true,
            message: `Imported ${inserted} contacts, skipped ${contacts.length - inserted} duplicates`,
            data: {
              imported: inserted,
              errors: errors.length,
            },
          });
        }
      });
  } catch (error) {
    // Clean up file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
});

// @route   GET /api/contacts/stats
// @desc    Get contact statistics
// @access  Private
router.get('/stats/overview', protect, async (req, res, next) => {
  try {
    const total = await Contact.countDocuments({ userId: req.user._id });
    const active = await Contact.countDocuments({ userId: req.user._id, status: 'active' });
    
    const tags = await Contact.aggregate([
      { $match: { userId: req.user._id } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    res.json({
      success: true,
      data: {
        total,
        active,
        inactive: total - active,
        topTags: tags,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;

