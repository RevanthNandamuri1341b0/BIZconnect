# BizConnect - Quick Start Guide

Get BizConnect up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- MongoDB installed and running

## Step 1: Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in a new terminal)
cd frontend
npm install
```

## Step 2: Configure Environment

```bash
# In the backend folder
cp .env.example .env
```

Edit `backend/.env` and update:
```env
MONGODB_URI=mongodb://localhost:27017/bizconnect
JWT_SECRET=your_random_secret_key_here
```

## Step 3: Start the Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

## Step 4: Access the Application

Open your browser and go to: `http://localhost:5173`

## Step 5: Create Your First Campaign

1. **Register** - Create a new account
2. **Connect WhatsApp** - Scan the QR code with your phone
3. **Add Contacts** - Add a contact or import CSV
4. **Create Template** - Make a message template (optional)
5. **Create Campaign** - Select contacts and message
6. **Start Campaign** - Click "Start" and watch it go!

## What's Next?

- Read the [Setup Guide](./SETUP.md) for detailed configuration
- Check out [Features](./FEATURES.md) to see what's possible
- Review the [API Documentation](./API.md) for integrations

## Quick Tips

✅ **Phone Format:** Always include country code (e.g., +1234567890)
✅ **Message Delays:** Use at least 3 seconds between messages
✅ **Personalization:** Use {{name}}, {{company}}, etc. in messages
✅ **CSV Import:** Download sample-contacts.csv for the format
✅ **WhatsApp Session:** Once connected, you won't need to scan QR again

## Need Help?

- 📧 Email: support@bizconnect.com
- 📖 Full docs: [SETUP.md](./SETUP.md)
- 🐛 Issues: Create a GitHub issue

## Common Issues

**MongoDB not connecting?**
```bash
# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongodb
```

**Port already in use?**
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Kill process on port 5173
lsof -ti:5173 | xargs kill -9
```

**WhatsApp QR not showing?**
- Refresh the page
- Check if backend is running
- Look for errors in browser console

---

Happy messaging! 🚀

