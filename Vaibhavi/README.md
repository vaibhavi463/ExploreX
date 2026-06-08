# 🌍 ExploreX — Full-Stack Travel Blog Platform
A production-ready, full-stack travel blogging platform built with **React + Vite** (frontend) and **Node.js + Express + MongoDB** (backend).

---

## ✨ Features

- 🔐 **JWT Authentication** — Register, Login, Protected routes
- ✍️ **Rich Blog Editor** — TipTap WYSIWYG with formatting
- 🖼️ **Image Upload** — Multer-powered cover images and avatars
- 📍 **Destinations** — Country/continent explorer
- 💬 **Comments** — Real-time commenting with delete rights
- ❤️ **Like System** — Toggle likes on blogs
- 🌗 **Dark Mode** — OS-aware with localStorage persistence
- 📱 **Fully Responsive** — Mobile-first design
- 🔍 **Search & Filter** — Text search + category/country filters
- 📄 **Pagination** — URL-synced pagination
- 🎨 **Glassmorphism UI** — Premium modern design
- 🧩 **Skeleton Loaders** — Smooth loading states
- 🔔 **Toast Notifications** — Success/error/info toasts

---

## 🗂️ Project Structure

```
ashutosh project/
├── backend/                   # Node.js + Express + MongoDB
│   ├── controllers/           # Business logic
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── blogController.js
│   │   ├── commentController.js
│   │   └── destinationController.js
│   ├── models/                # Mongoose schemas
│   │   ├── User.js
│   │   ├── Blog.js
│   │   ├── Comment.js
│   │   └── Destination.js
│   ├── routes/                # Express routes
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── blogRoutes.js
│   │   ├── commentRoutes.js
│   │   └── destinationRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js  # JWT verification
│   │   ├── errorHandler.js    # Global error handling
│   │   └── multerConfig.js    # Image upload
│   ├── utils/
│   │   └── generateToken.js
│   ├── uploads/               # Uploaded images
│   ├── app.js
│   ├── server.js
│   └── .env
│
└── frontend/                  # React + Vite + Tailwind CSS
    ├── src/
    │   ├── api/               # Axios API layer
    │   │   ├── axiosConfig.js
    │   │   └── index.js
    │   ├── components/
    │   │   ├── common/        # Navbar, Footer, Skeletons
    │   │   ├── blog/          # BlogCard
    │   │   └── auth/          # ProtectedRoute
    │   ├── context/
    │   │   ├── AuthContext.jsx
    │   │   └── ThemeContext.jsx
    │   ├── pages/
    │   │   ├── LandingPage.jsx
    │   │   ├── BlogListPage.jsx
    │   │   ├── SingleBlogPage.jsx
    │   │   ├── DestinationsPage.jsx
    │   │   ├── SingleDestinationPage.jsx
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── BlogEditorPage.jsx
    │   │   └── ProfilePage.jsx
    │   ├── utils/
    │   │   └── helpers.js
    │   ├── App.jsx
    │   └── main.jsx
    └── .env
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** >= 18
- **MongoDB** (local or MongoDB Atlas)
- **npm** >= 9

---

### 1. Backend Setup

```bash
cd backend
npm install
```

Create or edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/travelblog
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the backend:
```bash
npm run dev     # Development (nodemon)
npm start       # Production
```

Backend will run at: **http://localhost:5000**

---

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create or edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:
```bash
npm run dev
```

Frontend will run at: **http://localhost:5173**

---

## 📡 API Reference

### Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Create account |
| POST | `/api/auth/login` | ❌ | Login + get JWT |
| POST | `/api/auth/logout` | ✅ | Logout |
| GET | `/api/auth/me` | ✅ | Get current user |

### Blogs
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/blogs` | ❌ | List blogs (filter, sort, paginate) |
| GET | `/api/blogs/:id` | ❌ | Get blog + increment views |
| GET | `/api/blogs/my` | ✅ | Get my blogs |
| POST | `/api/blogs` | ✅ | Create blog |
| PUT | `/api/blogs/:id` | ✅ | Update blog |
| DELETE | `/api/blogs/:id` | ✅ | Delete blog |
| POST | `/api/blogs/:id/like` | ✅ | Toggle like |
| POST | `/api/blogs/upload-image` | ✅ | Upload image |

### Comments
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/comments/:blogId` | ❌ | Get blog comments |
| POST | `/api/comments` | ✅ | Add comment |
| DELETE | `/api/comments/:id` | ✅ | Delete comment |

### Destinations
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/destinations` | ❌ | List destinations |
| GET | `/api/destinations/:id` | ❌ | Get destination |
| POST | `/api/destinations` | ✅ | Create destination |
| PUT | `/api/destinations/:id` | ✅ | Update destination |

### Users
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/users/profile` | ✅ | Get profile |
| PUT | `/api/users/profile` | ✅ | Update profile |
| GET | `/api/users/:id/blogs` | ❌ | Get user's blogs |

---

## 🗄️ Database Models

### User
```js
{ name, email, password (hashed), avatar, bio, role, isActive, createdAt }
```

### Blog
```js
{ title, slug, content, excerpt, coverImage, category, destination, country, tags, author, likes[], readTime, views, isPublished, isFeatured, createdAt }
```

### Comment
```js
{ blog, user, content, likes[], createdAt }
```

### Destination
```js
{ name, country, continent, image, description, attractions[], bestTimeToVisit, travelTips[], climate, currency, language, isFeatured, createdAt }
```

---

## 🎨 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend Framework | React 18 + Vite |
| Styling | Tailwind CSS v4 |
| Routing | React Router DOM v6 |
| HTTP Client | Axios |
| Animations | Framer Motion |
| Icons | React Icons |
| Rich Text | TipTap |
| Notifications | React Hot Toast |
| SEO | React Helmet Async |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Authentication | JWT + bcryptjs |
| File Uploads | Multer |
| Security | Helmet + Rate Limiter |

---

## 🔧 Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/travelblog
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000
```

---

## 🌐 Deployment

### Backend (Railway / Render / Heroku)
1. Set environment variables in your hosting platform
2. Change `MONGODB_URI` to MongoDB Atlas connection string
3. Set `NODE_ENV=production`
4. Deploy with `npm start`

### Frontend (Vercel / Netlify)
1. Set `VITE_API_URL` to your deployed backend URL
2. Build: `npm run build`
3. Deploy the `dist/` folder

---

## 👥 Color Palette

| Color | Hex | Usage |
|-------|-----|-------|
| Primary Blue | `#2563EB` | Buttons, links, accents |
| Sky Blue | `#0EA5E9` | Gradients |
| Amber | `#F59E0B` | Secondary, warm |
| Orange | `#F97316` | Accent, CTAs |

---

## 📝 License

MIT © WanderTales
