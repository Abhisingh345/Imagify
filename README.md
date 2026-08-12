# Imagify 🎨✨ AI Image Generator

Imagify is a full-stack AI image generation web application that allows users to generate images securely using an OTP-based authentication system. The project focuses on security, scalability, and abuse prevention, making it production-ready.

## 🚀 Project Overview

Imagify enables users to:

- 🔐 **Authenticate securely** using OTP verification
- 🎨 **Generate AI-based images** on demand
- 🛡️ **Prevent abuse** using rate limiting
- 🗄️ **Store OTPs securely** using MongoDB with automatic TTL document expiration

This project demonstrates real-world backend engineering concepts, including authentication, security, API protection, and Git-based version control.

---

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3 (Glassmorphic Design System), JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB & Mongoose (with fallback storage mode)
- **Tools & Security**: OTP Authentication, `express-rate-limit`, JWT Tokens, `dotenv`

---

## ✨ Key Features

- **🔐 OTP Authentication**: Secure login using One-Time Passwords stored safely in MongoDB.
- **🧠 AI Image Generation**: 100% free AI-powered image generation with artistic style presets (Photorealistic, Cyberpunk, Anime, Digital Art, Cinematic).
- **🛡️ Rate Limiting**: Protects backend APIs from excessive requests and abuse (3 OTP requests/10 min, 10 image generations/min).
- **📦 Modular Architecture**: Clean separation of models, controllers, routes, and middleware.

---

## 📂 Project Structure

```text
Imagify/
├── models/
│   ├── User.js           # Mongoose schema for User state
│   └── Otp.js            # Mongoose schema for OTP with TTL index
├── middleware/
│   ├── rateLimiter.js    # Rate limiting middleware
│   └── authMiddleware.js  # JWT authentication handler
├── controllers/
│   ├── authController.js # OTP send & verification logic
│   └── imageController.js# AI image generation endpoint
├── routes/
│   ├── authRoutes.js     # Authentication routes
│   └── imageRoutes.js    # Image generation routes
├── public/               # Frontend workspace
│   ├── index.html        # Main HTML web page
│   ├── styles.css        # Glassmorphism styling system
│   └── app.js            # Client-side API integration
├── server.js             # Express app entry point
├── package.json          # Node dependencies & metadata
├── .gitignore            # Excludes node_modules and .env
└── README.md             # Technical documentation
```

---

## ⚙️ Installation & Usage

### 1. Clone Repository
```bash
git clone https://github.com/Abhisingh345/Imagify.git
cd Imagify
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory (optional):
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/imagify
JWT_SECRET=imagify_super_secret_jwt_key_2026
```

### 4. Start Application
```bash
npm start
```
Open your browser and navigate to `http://localhost:5000`.

---

## 👨‍💻 Author

**Abhinav Singh**  
B.Tech Final Year Student & Aspiring Software Development Engineer (SDE)
