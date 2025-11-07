# BizConnect API Documentation

Complete REST API documentation for BizConnect.

## Base URL

```
Development: http://localhost:5000/api
Production: https://your-domain.com/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Get Token

Login or register to receive a JWT token.

## Response Format

### Success Response

```json
{
  "success": true,
  "data": { ... },
  "message": "Optional success message"
}
```

### Error Response

```json
{
  "success": false,
  "message": "Error message",
  "errors": [ ... ] // Optional validation errors
}
```

## Endpoints

### Authentication

#### Register User

```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "company": "ABC Corp" // optional
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "60d5ec49f1b2c72b8c8e4f1a",
    "name": "John Doe",
    "email": "john@example.com",
    "company": "ABC Corp",
    "role": "user"
  }
}
```

#### Login User

```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "60d5ec49f1b2c72b8c8e4f1a",
    "name": "John Doe",
    "email": "john@example.com",
    "company": "ABC Corp",
    "role": "user",
    "whatsappConnected": true
  }
}
```

#### Get Current User

```http
GET /api/auth/me
```

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "user": {
    "id": "60d5ec49f1b2c72b8c8e4f1a",
    "name": "John Doe",
    "email": "john@example.com",
    "company": "ABC Corp",
    "role": "user",
    "whatsappConnected": true,
    "subscription": {
      "plan": "free",
      "messagesLimit": 100,
      "messagesSent": 25
    }
  }
}
```

---

### Contacts

#### List Contacts

```http
GET /api/contacts
```

**Query Parameters:**
- `tag` (string) - Filter by tag
- `status` (string) - Filter by status (active, inactive, blocked)
- `search` (string) - Search by name, phone, or email
- `page` (number) - Page number (default: 1)
- `limit` (number) - Results per page (default: 50)

**Example:**
```http
GET /api/contacts?tag=customer&search=john&page=1&limit=20
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "60d5ec49f1b2c72b8c8e4f1b",
      "name": "John Doe",
      "phone": "+1234567890",
      "email": "john@example.com",
      "company": "ABC Corp",
      "tags": ["customer", "vip"],
      "status": "active",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "pages": 3
  }
}
```

#### Create Contact

```http
POST /api/contacts
```

**Request Body:**
```json
{
  "name": "John Doe",
  "phone": "+1234567890",
  "email": "john@example.com", // optional
  "company": "ABC Corp", // optional
  "tags": ["customer", "vip"], // optional
  "notes": "Important client" // optional
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec49f1b2c72b8c8e4f1b",
    "name": "John Doe",
    "phone": "+1234567890",
    "email": "john@example.com",
    "company": "ABC Corp",
    "tags": ["customer", "vip"],
    "status": "active",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Get Contact

```http
GET /api/contacts/:id
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec49f1b2c72b8c8e4f1b",
    "name": "John Doe",
    "phone": "+1234567890",
    "email": "john@example.com",
    "company": "ABC Corp",
    "tags": ["customer", "vip"],
    "status": "active",
    "notes": "Important client",
    "lastMessagedAt": "2024-01-20T14:30:00.000Z",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Update Contact

```http
PUT /api/contacts/:id
```

**Request Body:** (all fields optional)
```json
{
  "name": "John Updated",
  "phone": "+1234567890",
  "email": "john.new@example.com",
  "company": "New Corp",
  "tags": ["vip"],
  "status": "active",
  "notes": "Updated notes"
}
```

#### Delete Contact

```http
DELETE /api/contacts/:id
```

**Response:**
```json
{
  "success": true,
  "message": "Contact deleted successfully"
}
```

#### Import Contacts (CSV)

```http
POST /api/contacts/import
```

**Content-Type:** `multipart/form-data`

**Form Data:**
- `file` - CSV file

**CSV Format:**
```csv
name,phone,email,company,tags
John Doe,+1234567890,john@example.com,ABC Corp,customer,vip
```

**Response:**
```json
{
  "success": true,
  "message": "Successfully imported 50 contacts",
  "data": {
    "imported": 50,
    "errors": 0
  }
}
```

#### Get Contact Statistics

```http
GET /api/contacts/stats/overview
```

**Response:**
```json
{
  "success": true,
  "data": {
    "total": 150,
    "active": 140,
    "inactive": 10,
    "topTags": [
      { "_id": "customer", "count": 80 },
      { "_id": "lead", "count": 50 },
      { "_id": "vip", "count": 20 }
    ]
  }
}
```

---

### Templates

#### List Templates

```http
GET /api/templates
```

**Query Parameters:**
- `category` (string) - Filter by category
- `isActive` (boolean) - Filter by active status

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "60d5ec49f1b2c72b8c8e4f1c",
      "name": "Welcome Message",
      "message": "Hello {{name}}, welcome to {{company}}!",
      "variables": ["name", "company"],
      "category": "marketing",
      "usageCount": 15,
      "isActive": true,
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

#### Create Template

```http
POST /api/templates
```

**Request Body:**
```json
{
  "name": "Welcome Message",
  "message": "Hello {{name}}, welcome to {{company}}!",
  "category": "marketing", // marketing, sales, support, general
  "mediaUrl": "https://example.com/image.jpg", // optional
  "mediaType": "image" // optional: image, video, document, audio
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec49f1b2c72b8c8e4f1c",
    "name": "Welcome Message",
    "message": "Hello {{name}}, welcome to {{company}}!",
    "variables": ["name", "company"],
    "category": "marketing",
    "usageCount": 0,
    "isActive": true,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Get Template

```http
GET /api/templates/:id
```

#### Update Template

```http
PUT /api/templates/:id
```

#### Delete Template

```http
DELETE /api/templates/:id
```

---

### Campaigns

#### List Campaigns

```http
GET /api/campaigns
```

**Query Parameters:**
- `status` (string) - Filter by status

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "60d5ec49f1b2c72b8c8e4f1d",
      "name": "Summer Sale 2024",
      "description": "Promotional campaign",
      "message": "Hi {{name}}, check out our summer sale!",
      "status": "completed",
      "stats": {
        "total": 100,
        "sent": 98,
        "delivered": 95,
        "failed": 2,
        "pending": 0
      },
      "createdAt": "2024-01-15T10:30:00.000Z",
      "completedAt": "2024-01-15T12:45:00.000Z"
    }
  ]
}
```

#### Create Campaign

```http
POST /api/campaigns
```

**Request Body:**
```json
{
  "name": "Summer Sale 2024",
  "description": "Promotional campaign", // optional
  "message": "Hi {{name}}, check out our summer sale!",
  "template": "60d5ec49f1b2c72b8c8e4f1c", // optional template ID
  "contacts": ["60d5ec49f1b2c72b8c8e4f1b"], // array of contact IDs
  "tags": ["customer", "vip"], // or use tags instead of contacts
  "settings": {
    "delayBetweenMessages": 3000, // milliseconds
    "randomizeDelay": true,
    "stopOnError": false
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec49f1b2c72b8c8e4f1d",
    "name": "Summer Sale 2024",
    "status": "draft",
    "stats": {
      "total": 100,
      "sent": 0,
      "delivered": 0,
      "failed": 0,
      "pending": 100
    }
  }
}
```

#### Get Campaign

```http
GET /api/campaigns/:id
```

**Response includes populated contacts and template**

#### Update Campaign

```http
PUT /api/campaigns/:id
```

**Note:** Can only update campaigns in 'draft' status

#### Delete Campaign

```http
DELETE /api/campaigns/:id
```

#### Start Campaign

```http
POST /api/campaigns/:id/start
```

**Response:**
```json
{
  "success": true,
  "data": {
    "_id": "60d5ec49f1b2c72b8c8e4f1d",
    "status": "running",
    "startedAt": "2024-01-15T10:30:00.000Z"
  },
  "message": "Campaign started successfully"
}
```

#### Pause Campaign

```http
POST /api/campaigns/:id/pause
```

#### Get Campaign Messages

```http
GET /api/campaigns/:id/messages
```

**Query Parameters:**
- `status` (string) - Filter by message status
- `page` (number) - Page number
- `limit` (number) - Results per page

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "60d5ec49f1b2c72b8c8e4f1e",
      "contactId": {
        "_id": "60d5ec49f1b2c72b8c8e4f1b",
        "name": "John Doe",
        "phone": "+1234567890"
      },
      "phone": "+1234567890",
      "message": "Hi John Doe, check out our summer sale!",
      "status": "sent",
      "sentAt": "2024-01-15T10:30:00.000Z",
      "createdAt": "2024-01-15T10:29:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 100,
    "pages": 2
  }
}
```

---

### WhatsApp

#### Get Connection Status

```http
GET /api/whatsapp/status
```

**Response:**
```json
{
  "success": true,
  "data": {
    "connected": true,
    "qr": null,
    "info": {
      "number": "1234567890",
      "name": "My Business"
    }
  }
}
```

#### Disconnect WhatsApp

```http
POST /api/whatsapp/disconnect
```

**Response:**
```json
{
  "success": true,
  "message": "WhatsApp disconnected successfully"
}
```

---

## WebSocket Events

Connect to Socket.io at the base URL (e.g., `http://localhost:5000`)

### Client → Server Events

Currently no client events required (auto-connection handled)

### Server → Client Events

#### whatsapp:qr

Emitted when a new QR code is generated

```javascript
socket.on('whatsapp:qr', (data) => {
  console.log('QR Code:', data.qr); // base64 image data
});
```

#### whatsapp:ready

Emitted when WhatsApp connection is established

```javascript
socket.on('whatsapp:ready', (data) => {
  console.log('Connected:', data); // { number, name }
});
```

#### whatsapp:disconnected

Emitted when WhatsApp disconnects

```javascript
socket.on('whatsapp:disconnected', (data) => {
  console.log('Disconnected:', data.reason);
});
```

#### whatsapp:auth_failure

Emitted when authentication fails

```javascript
socket.on('whatsapp:auth_failure', (data) => {
  console.log('Auth failed:', data.message);
});
```

#### campaign:progress

Emitted when a message is sent in a campaign

```javascript
socket.on('campaign:progress', (data) => {
  console.log('Progress:', data);
  // {
  //   campaignId: "60d5ec49f1b2c72b8c8e4f1d",
  //   contactId: "60d5ec49f1b2c72b8c8e4f1b",
  //   status: "sent" | "failed",
  //   error: "error message" // if failed
  // }
});
```

#### campaign:completed

Emitted when a campaign finishes

```javascript
socket.on('campaign:completed', (data) => {
  console.log('Campaign completed:', data.campaignId);
});
```

---

## Error Codes

| Code | Description |
|------|-------------|
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Invalid or missing token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 409 | Conflict - Duplicate resource |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error |

---

## Rate Limiting

- Window: 15 minutes
- Max requests: 100 per window
- Headers included in response:
  - `X-RateLimit-Limit`
  - `X-RateLimit-Remaining`
  - `X-RateLimit-Reset`

---

## Examples

### cURL Examples

**Register:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Create Contact:**
```bash
curl -X POST http://localhost:5000/api/contacts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "name": "Jane Smith",
    "phone": "+1234567890",
    "tags": ["customer"]
  }'
```

### JavaScript/Axios Examples

**Login:**
```javascript
const response = await axios.post('/api/auth/login', {
  email: 'john@example.com',
  password: 'password123'
});
const token = response.data.token;
```

**Create Campaign:**
```javascript
const response = await axios.post('/api/campaigns', {
  name: 'New Campaign',
  message: 'Hello {{name}}!',
  tags: ['customer']
}, {
  headers: {
    Authorization: `Bearer ${token}`
  }
});
```

---

## Postman Collection

Import this collection into Postman for easy API testing:

[Download Postman Collection](./postman_collection.json) (Coming Soon)

---

## Support

For API questions or issues:
- Email: api@bizconnect.com
- Documentation: https://docs.bizconnect.com
- GitHub Issues: https://github.com/bizconnect/issues

