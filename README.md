# The Capture WithUs

A production-ready full-stack agency website developed for The Capture With Us, a premium photography, videography, and digital marketing Agency based in Mathura, Uttar Pradesh. The application provides a modern, responsive user experience backed by a secure and scalable architecture. It includes a custom Admin CMS for managing website content, services, galleries, testimonials, FAQs, featured reels, and client enquiries, along with automated email notifications, JWT-based authentication, and a RESTful API. Designed with an emphasis on performance, security, maintainability, and real-world production deployment.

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
│   ├── config
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── utils
│   ├── .env.example
│   └── server.js
│
├── public
│   ├── robots.txt
│   └── sitemap.xml
│
├── src
│   ├── app
│   ├── components
│   │   ├── admin
│   │   └── public
│   ├── context
│   ├── data
│   ├── styles
│   └── main.jsx
│
├── .gitignore
├── index.html
├── package.json
├── README.md
└── vite.config.js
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

This project was developed for **The Capture WithUs**. All rights reserved.
