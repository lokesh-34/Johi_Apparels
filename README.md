# Johi Apparels - Complete Quote Management System

A full-stack web application for **Johi Apparels**, a premium custom apparel manufacturing company based in Tirupur, Tamil Nadu, India. This system includes a customer-facing website, admin panel, and backend API for managing apparel quote requests.

## 🏗️ Project Structure

```
Johi_Apparels/
├── frontend/          # Customer-facing website (React + Vite)
├── admin page/        # Admin panel for quote management (React + Vite)
├── backend/           # Node.js/Express API server
└── README.md          # This file
```

## ✨ Features

### Frontend (Customer Website)
- Modern, responsive landing page
- Interactive quote request form with instant price estimation
- Product showcase (T-Shirts, Hoodies, Jackets, Polos, Caps)
- About, Services, Process, Team, Gallery sections
- Testimonials and FAQ
- Newsletter subscription
- WhatsApp integration
- Animated cursor and scroll progress
- Google Analytics integration

### Admin Panel
- Quote request management dashboard
- Real-time updates via Socket.IO
- PDF quote generation with company branding
- Pricing configuration
- Send quotes directly to customers via email
- Quote status tracking (pending, sent, accepted, rejected, expired)

### Backend API
- RESTful API for quote management
- MongoDB database integration
- Email service for automated quote delivery
- PDF generation service
- Real-time WebSocket communication
- CORS-enabled for frontend/admin access

## 🛠️ Tech Stack

| Component | Technologies |
|-----------|-------------|
| **Frontend** | React 19, Vite, Framer Motion, Lucide Icons, React Icons, EmailJS |
| **Admin** | React 19, Vite, jsPDF, jspdf-autotable |
| **Backend** | Node.js, Express, MongoDB/Mongoose, Socket.IO, Nodemailer, PDFKit |

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- MongoDB Atlas account (or local MongoDB)
- Gmail account (for email service)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Johi_Apparels
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder:

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/johi_apparels?retryWrites=true&w=majority

# Server Port
PORT=5000

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=465
EMAIL_SECURE=true
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Admin notification email
ADMIN_EMAIL=admin@yourdomain.com

# Frontend URLs (for CORS)
FRONTEND_URL=http://localhost:5173
ADMIN_URL=http://localhost:5174
```

> **Note:** For Gmail, use an [App Password](https://support.google.com/accounts/answer/185833) instead of your regular password.

Start the backend server:

```bash
# Development mode
npm run dev

# Production mode
npm start
```

The API will be available at `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The customer website will be available at `http://localhost:5173`

### 4. Admin Panel Setup

```bash
cd "admin page"
npm install
npm run dev
```

The admin panel will be available at `http://localhost:5174`

## 📡 API Endpoints

### Quotes API (`/api/quotes`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/quotes` | Get all quote requests |
| `POST` | `/api/quotes` | Create new quote request |
| `GET` | `/api/quotes/:id` | Get specific quote |
| `POST` | `/api/quotes/:id/send` | Send quote to customer |
| `PATCH` | `/api/quotes/:id/status` | Update quote status |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | API health status |

## 💰 Pricing Structure

### Base Prices (INR)
| Product | Price |
|---------|-------|
| T-Shirt | ₹150 |
| Hoodie | ₹450 |
| Jacket | ₹550 |
| Polo | ₹250 |
| Cap | ₹120 |

### Fabric Additions
| Fabric | Additional Cost |
|--------|-----------------|
| Cotton | ₹0 |
| Polyester | ₹20 |
| Blend | ₹40 |
| Linen | ₹80 |

### Customization Options
| Type | Additional Cost |
|------|-----------------|
| None | ₹0 |
| Embroidery | ₹100 |
| Screen Print | ₹50 |
| Digital Print | ₹75 |

### Delivery Speed Multipliers
| Speed | Multiplier |
|-------|------------|
| Standard (7-10 days) | 1x |
| Express (3-5 days) | 1.25x |
| Rush (1-2 days) | 1.5x |

### Bulk Discounts
- 50+ items: 10% discount
- 100+ items: 15% discount

## 📁 Database Schema

### Quote Collection

```javascript
{
  quoteNumber: String,      // Auto-generated (e.g., "JA-2026-001")
  customer: {
    name: String,
    email: String,
    phone: String,
    company: String,
    address: String
  },
  items: [{
    productType: String,    // T-Shirt, Hoodie, Jacket, Polo, Cap
    quantity: Number,
    fabric: String,         // Cotton, Polyester, Blend, Linen
    customization: String,  // None, Embroidery, Screen Print, Digital Print
    deliverySpeed: String,  // standard, express, rush
    unitPrice: Number,
    totalPrice: Number
  }],
  subtotal: Number,
  discountPercent: Number,
  discountAmount: Number,
  gst: Number,              // 18%
  grandTotal: Number,
  message: String,
  status: String,           // pending, sent, accepted, rejected, expired
  createdAt: Date,
  updatedAt: Date
}
```

## 🔄 Real-time Features

The system uses Socket.IO for real-time communication:
- New quote requests instantly appear in admin panel
- Quote status updates are pushed to connected clients
- Live connection status indicators

## 📧 Email Service

The backend uses Nodemailer to send:
- **Customer Quotes**: PDF attachment with full quote details
- **Admin Notifications**: Alert when new quote requests arrive

## 📄 PDF Generation

Quotes include:
- Company logo and branding
- Customer details
- Itemized product list with pricing
- Subtotal, discounts, GST breakdown
- Grand total
- Terms and validity (30 days)

## 🏗️ Build for Production

### Frontend
```bash
cd frontend
npm run build
```

### Admin Panel
```bash
cd "admin page"
npm run build
```

Build outputs will be in the `dist` folder of each project.

## 🧪 Development

### Linting
```bash
# Frontend
cd frontend && npm run lint

# Admin Panel
cd "admin page" && npm run lint
```

### Preview Production Build
```bash
npm run preview
```

## 📱 Contact Information

- **Location**: Tirupur, Tamil Nadu - 641001, India
- **Phone**: +91 9003342370 | +91 9003295570
- **Email**: johi_apparels@johi.com
- **Working Hours**: Mon - Sat: 9:00 AM - 7:00 PM

## 🔐 Environment Variables Summary

| Variable | Description | Required |
|----------|-------------|----------|
| `MONGODB_URI` | MongoDB connection string | Yes |
| `PORT` | Server port (default: 5000) | No |
| `EMAIL_HOST` | SMTP host | Yes |
| `EMAIL_PORT` | SMTP port | Yes |
| `EMAIL_SECURE` | Use SSL/TLS | Yes |
| `EMAIL_USER` | Email username | Yes |
| `EMAIL_PASS` | Email password/app password | Yes |
| `ADMIN_EMAIL` | Admin notification email | Yes |
| `FRONTEND_URL` | Frontend URL for CORS | Yes |
| `ADMIN_URL` | Admin URL for CORS | Yes |

## 📜 License

MIT

---

**Johi Apparels** - Premium Custom Apparel Manufacturing
