import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;
import qrcode from 'qrcode';
import puppeteer from 'puppeteer';
import Message from '../models/Message.js';
import Campaign from '../models/Campaign.js';
import User from '../models/User.js';

let whatsappClient = null;
let whatsappStatus = {
  connected: false,
  qr: null,
  info: null,
};

// Helper function to add delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Helper function to personalize message
const personalizeMessage = (template, contact) => {
  let message = template;
  
  // Replace common variables
  message = message.replace(/\{\{name\}\}/g, contact.name || '');
  message = message.replace(/\{\{phone\}\}/g, contact.phone || '');
  message = message.replace(/\{\{email\}\}/g, contact.email || '');
  message = message.replace(/\{\{company\}\}/g, contact.company || '');
  
  // Replace custom fields
  if (contact.customFields) {
    contact.customFields.forEach((value, key) => {
      const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
      message = message.replace(regex, value);
    });
  }
  
  return message;
};

// Initialize WhatsApp Client
export const initializeWhatsApp = (io) => {
  console.log('🔄 Initializing WhatsApp client...');
  
  try {
    whatsappClient = new Client({
      authStrategy: new LocalAuth({
        dataPath: './session',
      }),
      puppeteer: {
        executablePath: puppeteer.executablePath(),
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu',
        ],
      },
    });
  } catch (error) {
    console.error('⚠️  Failed to create WhatsApp client:', error.message);
    return;
  }

  // QR Code event
  whatsappClient.on('qr', async (qr) => {
    console.log('📱 QR Code received');
    
    try {
      const qrImage = await qrcode.toDataURL(qr);
      whatsappStatus.qr = qrImage;
      whatsappStatus.connected = false;
      
      // Emit QR to all connected clients
      io.emit('whatsapp:qr', { qr: qrImage });
    } catch (err) {
      console.error('Error generating QR code:', err);
    }
  });

  // Ready event
  whatsappClient.on('ready', async () => {
    console.log('✅ WhatsApp client is ready!');
    
    const info = whatsappClient.info;
    whatsappStatus.connected = true;
    whatsappStatus.qr = null;
    whatsappStatus.info = {
      number: info.wid.user,
      name: info.pushname,
    };
    
    io.emit('whatsapp:ready', whatsappStatus.info);
    
    // Update user's WhatsApp connection status
    // Note: You might want to associate this with a specific user
  });

  // Authenticated event
  whatsappClient.on('authenticated', () => {
    console.log('✅ WhatsApp authenticated');
  });

  // Auth failure event
  whatsappClient.on('auth_failure', (msg) => {
    console.error('❌ WhatsApp authentication failure:', msg);
    whatsappStatus.connected = false;
    whatsappStatus.qr = null;
    io.emit('whatsapp:auth_failure', { message: msg });
  });

  // Disconnected event
  whatsappClient.on('disconnected', (reason) => {
    console.log('❌ WhatsApp client disconnected:', reason);
    whatsappStatus.connected = false;
    whatsappStatus.qr = null;
    whatsappStatus.info = null;
    io.emit('whatsapp:disconnected', { reason });
  });

  // Message event (for receiving messages)
  whatsappClient.on('message', async (msg) => {
    console.log('📩 Message received:', msg.from);
    // You can handle incoming messages here if needed
  });

  // Initialize the client
  try {
    whatsappClient.initialize().catch(err => {
      console.error('⚠️  WhatsApp initialization error:', err.message);
      whatsappStatus.connected = false;
      whatsappStatus.qr = null;
    });
  } catch (error) {
    console.error('⚠️  Failed to initialize WhatsApp client:', error.message);
  }
};

// Get WhatsApp status
export const getWhatsAppStatus = () => {
  return whatsappStatus;
};

// Disconnect WhatsApp
export const disconnectWhatsApp = async () => {
  if (whatsappClient) {
    await whatsappClient.destroy();
    whatsappClient = null;
    whatsappStatus = {
      connected: false,
      qr: null,
      info: null,
    };
  }
};

// Send a single message
export const sendMessage = async (phone, message) => {
  if (!whatsappClient || !whatsappStatus.connected) {
    throw new Error('WhatsApp is not connected');
  }

  try {
    // Format phone number (add country code if needed)
    let formattedPhone = phone.replace(/\D/g, '');
    if (!formattedPhone.includes('@')) {
      formattedPhone = `${formattedPhone}@c.us`;
    }

    // Check if number exists on WhatsApp
    const numberId = await whatsappClient.getNumberId(formattedPhone);
    if (!numberId) {
      throw new Error('Number not found on WhatsApp');
    }

    // Send message
    const sentMessage = await whatsappClient.sendMessage(numberId._serialized, message);
    
    return {
      success: true,
      messageId: sentMessage.id.id,
    };
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

// Send bulk messages for a campaign
export const sendBulkMessages = async (campaign, io) => {
  if (!whatsappClient || !whatsappStatus.connected) {
    console.error('WhatsApp is not connected');
    await Campaign.findByIdAndUpdate(campaign._id, {
      status: 'paused',
    });
    return;
  }

  console.log(`📤 Starting bulk message campaign: ${campaign.name}`);
  
  try {
    const contacts = campaign.contacts;
    
    for (const contact of contacts) {
      // Check if campaign is still running
      const updatedCampaign = await Campaign.findById(campaign._id);
      if (updatedCampaign.status !== 'running') {
        console.log('Campaign paused or stopped');
        break;
      }

      // Personalize message
      const personalizedMessage = personalizeMessage(campaign.message, contact);

      // Create message record
      const messageRecord = await Message.create({
        userId: campaign.userId,
        campaignId: campaign._id,
        contactId: contact._id,
        phone: contact.phone,
        message: personalizedMessage,
        status: 'pending',
      });

      try {
        // Send message
        const result = await sendMessage(contact.phone, personalizedMessage);
        
        // Update message status
        messageRecord.status = 'sent';
        messageRecord.sentAt = new Date();
        messageRecord.whatsappMessageId = result.messageId;
        await messageRecord.save();

        // Update campaign stats
        await Campaign.findByIdAndUpdate(campaign._id, {
          $inc: {
            'stats.sent': 1,
            'stats.pending': -1,
          },
        });

        // Emit progress
        io.emit('campaign:progress', {
          campaignId: campaign._id,
          contactId: contact._id,
          status: 'sent',
        });

      } catch (error) {
        console.error(`Error sending to ${contact.phone}:`, error.message);
        
        // Update message status to failed
        messageRecord.status = 'failed';
        messageRecord.errorMessage = error.message;
        await messageRecord.save();

        // Update campaign stats
        await Campaign.findByIdAndUpdate(campaign._id, {
          $inc: {
            'stats.failed': 1,
            'stats.pending': -1,
          },
        });

        // Emit error
        io.emit('campaign:progress', {
          campaignId: campaign._id,
          contactId: contact._id,
          status: 'failed',
          error: error.message,
        });

        // Stop if configured
        if (campaign.settings.stopOnError) {
          await Campaign.findByIdAndUpdate(campaign._id, {
            status: 'paused',
          });
          break;
        }
      }

      // Delay between messages
      const baseDelay = campaign.settings.delayBetweenMessages || 3000;
      const randomDelay = campaign.settings.randomizeDelay 
        ? Math.random() * 2000 
        : 0;
      await delay(baseDelay + randomDelay);
    }

    // Mark campaign as completed
    const finalCampaign = await Campaign.findById(campaign._id);
    if (finalCampaign.status === 'running') {
      await Campaign.findByIdAndUpdate(campaign._id, {
        status: 'completed',
        completedAt: new Date(),
      });
      
      io.emit('campaign:completed', {
        campaignId: campaign._id,
      });
    }

    console.log(`✅ Campaign completed: ${campaign.name}`);
  } catch (error) {
    console.error('Error in bulk message campaign:', error);
    await Campaign.findByIdAndUpdate(campaign._id, {
      status: 'paused',
    });
  }
};

