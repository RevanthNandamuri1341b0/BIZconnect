# BizConnect - Setup Guide

Complete guide to set up and run BizConnect on your local machine.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **MongoDB** (v5 or higher) - [Download](https://www.mongodb.com/try/download/community) or use MongoDB Atlas
- **npm** or **yarn** package manager

## Installation

### 1. Clone or Navigate to the Project

```bash
cd bizconnect
```

### 2. Backend Setup

#### Install Dependencies

```bash
cd backend
npm install
```

#### Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database - Choose one:
# Local MongoDB:
MONGODB_URI=mongodb://localhost:27017/bizconnect
# Or MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/bizconnect

# JWT Secret (change this to a random string)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345

# WhatsApp Configuration
WHATSAPP_SESSION_PATH=./session

# CORS
CLIENT_URL=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### Start MongoDB (if using local installation)

**macOS (Homebrew):**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongodb
```

**Windows:**
MongoDB should start automatically, or run:
```bash
net start MongoDB
```

#### Run the Backend Server

Development mode with auto-reload:
```bash
npm run dev
```

Or production mode:
```bash
npm start
```

The backend should now be running on `http://localhost:5000`

### 3. Frontend Setup

Open a new terminal window and navigate to the frontend directory:

```bash
cd frontend
npm install
```

#### Configure Frontend (Optional)

If your backend is running on a different URL, create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000
```

#### Run the Frontend

```bash
npm run dev
```

The frontend should now be running on `http://localhost:5173`

## First Time Usage

### 1. Create an Account

1. Open your browser and go to `http://localhost:5173`
2. Click "Sign up" to create a new account
3. Fill in your details (name, email, company, password)
4. Click "Sign up"

### 2. Connect WhatsApp

1. After logging in, you'll see the Dashboard
2. A QR code should appear in the WhatsApp Connection card
3. Open WhatsApp on your phone:
   - Go to **Settings** → **Linked Devices**
   - Tap **Link a Device**
   - Scan the QR code shown on your screen
4. Wait for the connection to establish
5. Once connected, you'll see "Connected and ready to send messages"

> **Note:** The WhatsApp session will be saved in the `backend/session` folder. You won't need to scan the QR code again unless you log out from WhatsApp.

### 3. Add Contacts

#### Manual Addition:
1. Go to the **Contacts** page
2. Click **Add Contact**
3. Fill in the contact details:
   - Name (required)
   - Phone (required, include country code, e.g., +1234567890)
   - Email (optional)
   - Company (optional)
   - Tags (optional, comma-separated)
4. Click **Add Contact**

#### CSV Import:
1. Go to the **Contacts** page
2. Click **Import CSV**
3. Prepare your CSV file with these columns:
   ```csv
   name,phone,email,company,tags
   John Doe,+1234567890,john@example.com,ABC Corp,customer,vip
   Jane Smith,+0987654321,jane@example.com,XYZ Inc,lead
   ```
4. Upload the file and click **Import**

### 4. Create Message Templates

1. Go to the **Templates** page
2. Click **Create Template**
3. Fill in:
   - Template Name (e.g., "Welcome Message")
   - Category (Marketing, Sales, Support, or General)
   - Message with variables:
     ```
     Hello {{name}},
     
     Thank you for connecting with {{company}}!
     
     We're excited to have you on board.
     ```
4. Click **Create Template**

Available variables:
- `{{name}}` - Contact's name
- `{{phone}}` - Contact's phone number
- `{{email}}` - Contact's email
- `{{company}}` - Contact's company

### 5. Create and Run a Campaign

1. Go to the **Campaigns** page
2. Click **Create Campaign**
3. Fill in:
   - Campaign Name (e.g., "Summer Sale 2024")
   - Description (optional)
   - Select a Template (optional) or write a custom message
   - Choose recipients:
     - Select specific contacts from the list
     - OR use tags (e.g., "customer,vip")
   - Set delay between messages (default: 3000ms = 3 seconds)
4. Click **Create Campaign**
5. Click **Start** to begin sending messages

The campaign will:
- Send messages to all selected contacts
- Show real-time progress
- Add random delays to appear more natural
- Handle errors gracefully

## Project Structure

```
bizconnect/
├── backend/                 # Node.js/Express API
│   ├── config/             # Database configuration
│   ├── middleware/         # Authentication & error handling
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API routes
│   ├── services/           # WhatsApp service
│   ├── .env.example        # Environment variables template
│   ├── package.json        # Backend dependencies
│   └── server.js           # Express server
│
├── frontend/               # React/Vite application
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── lib/            # API & Socket.io clients
│   │   ├── pages/          # Page components
│   │   ├── store/          # Zustand state management
│   │   ├── App.jsx         # Main app component
│   │   ├── index.css       # Global styles
│   │   └── main.jsx        # Entry point
│   ├── index.html
│   ├── package.json        # Frontend dependencies
│   ├── tailwind.config.js  # Tailwind CSS config
│   └── vite.config.js      # Vite configuration
│
├── README.md               # Project overview
└── SETUP.md               # This file
```

## Troubleshooting

### MongoDB Connection Issues

**Error: "Failed to connect to database"**

- Ensure MongoDB is running: `brew services list` (macOS) or `sudo systemctl status mongodb` (Linux)
- Check your `MONGODB_URI` in `.env`
- For MongoDB Atlas, ensure your IP is whitelisted

### WhatsApp Connection Issues

**QR Code not appearing:**

- Check browser console for errors
- Ensure backend is running
- Refresh the page

**QR Code expires:**

- The QR code expires after ~30 seconds
- Refresh the page to get a new one

**"WhatsApp is not connected" when starting campaign:**

- Make sure you've scanned the QR code
- Check the Dashboard to see connection status
- Try disconnecting and reconnecting

### Port Already in Use

**Backend (Port 5000):**
```bash
# Find process using port 5000
lsof -ti:5000
# Kill it
kill -9 <PID>
```

**Frontend (Port 5173):**
```bash
# Find process using port 5173
lsof -ti:5173
# Kill it
kill -9 <PID>
```

### Module Not Found Errors

```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

## Production Deployment

### Backend

1. Set `NODE_ENV=production` in `.env`
2. Use a strong `JWT_SECRET`
3. Use MongoDB Atlas or a production MongoDB instance
4. Set up proper CORS origins
5. Use a process manager like PM2:
   ```bash
   npm install -g pm2
   pm2 start server.js --name bizconnect-api
   ```

### Frontend

1. Build the production bundle:
   ```bash
   npm run build
   ```
2. Serve the `dist` folder using:
   - Nginx
   - Apache
   - Vercel
   - Netlify
   - Any static hosting service

## Security Notes

⚠️ **Important Security Considerations:**

1. **Never commit `.env` files** - They contain sensitive information
2. **Change the JWT_SECRET** - Use a strong, random string
3. **WhatsApp Session** - The `session` folder contains authentication data. Keep it secure!
4. **Rate Limiting** - Be respectful with message sending to avoid WhatsApp bans
5. **HTTPS** - Use HTTPS in production
6. **Database Security** - Use strong passwords and enable authentication

## WhatsApp Best Practices

To avoid getting banned:

1. **Don't spam** - Send messages only to people who expect them
2. **Add delays** - Use at least 3-5 seconds between messages
3. **Verify numbers** - Ensure phone numbers are valid
4. **Opt-out mechanism** - Provide a way for recipients to unsubscribe
5. **Personal touch** - Use personalization variables
6. **Quality over quantity** - Send relevant, valuable messages

## Support

For issues, questions, or contributions:

- Create an issue on GitHub
- Email: support@bizconnect.com

## License

MIT License - feel free to use this for commercial or personal projects!

