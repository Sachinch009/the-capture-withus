# The Capture With Us

A production-ready full-stack agency website built for **The Capture With Us**, a premium photography, videography, and digital marketing studio based in Mathura, Uttar Pradesh.

## Features

- Secure Admin CMS
- JWT Authentication (HttpOnly Cookies)
- MongoDB Atlas Integration
- Dynamic Content Management
- Gallery & Featured Reels Management
- Callback & Lead Management
- Testimonials & FAQ Management
- Activity Logs
- File Upload Management
- Responsive Design
- Production-ready Architecture

## Tech Stack

### Frontend
- React
- Vite
- Tailwind CSS
- React Router

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- Multer
- Nodemailer

## Project Structure

```
.
├── backend
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── utils
│   └── server.js
├── src
│   ├── components
│   ├── context
│   ├── data
│   └── styles
└── public
```

## Local Setup

### Clone Repository

```bash
git clone https://github.com/Sachinch009/the-capture-withus.git
cd the-capture-withus
```

### Backend

```bash
cd backend
npm install
npm run dev
```

Backend runs at:

```
http://localhost:5001
```

### Frontend

```bash
npm install
npm run dev
```

Frontend runs at:

```
http://localhost:5173
```

## Production Build

```bash
npm run build
```

The production build is generated inside the `dist` directory.

## Security

- JWT Authentication
- HttpOnly Secure Cookies
- Bcrypt Password Hashing
- Helmet Security Headers
- Express Rate Limiting
- Input Validation & Sanitization
- ObjectId Validation
- File Upload Validation

## License

This project was developed for **The Capture With Us**. All rights reserved.
