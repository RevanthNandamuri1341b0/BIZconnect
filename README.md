# BizConnect - WhatsApp Bulk Messenger

A powerful WhatsApp bulk messaging platform designed for companies and SMEs to send bulk messages for leads, marketing, and services.

## Features

- 📱 **WhatsApp Integration** - Send bulk messages via WhatsApp Business API
- 👥 **Contact Management** - Import, organize, and manage your contacts
- 📊 **Campaign Management** - Create and track messaging campaigns
- 📝 **Message Templates** - Create reusable templates with personalization
- 📈 **Analytics** - Track message delivery and engagement
- 🔐 **Secure Authentication** - JWT-based user authentication
- 🎨 **Modern UI** - Beautiful, responsive interface

## Project Structure

```
bizconnect/
├── backend/          # Node.js/Express API server
├── frontend/         # React/Vite web application
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- MongoDB (or PostgreSQL)
- WhatsApp Business API credentials

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Configure your .env file
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

## Technology Stack

### Backend
- Node.js + Express
- MongoDB with Mongoose
- JWT Authentication
- WhatsApp Web.js / WhatsApp Business API
- Socket.io for real-time updates

### Frontend
- React 18
- Vite
- TailwindCSS
- React Router
- Axios
- Zustand for state management

## Environment Variables

See `.env.example` in the backend folder for required environment variables.

## License

MIT

## Support

For support, email support@bizconnect.com

