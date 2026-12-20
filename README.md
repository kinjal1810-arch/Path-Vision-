<div align="center">

# 🧭 PathVision

**AI-powered civic issue reporting for cleaner, safer cities.**

[Live Demo](https://path-vision.onrender.com) · [Report a Bug](https://github.com/kinjal1810-arch/Path-Vision-/issues) · [Request a Feature](https://github.com/kinjal1810-arch/Path-Vision-/issues)

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-build-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/Google-Gemini%20AI-4285F4?logo=google&logoColor=white)
![Render](https://img.shields.io/badge/Hosted%20on-Render-46E3B7)

</div>

---

## 📖 Overview

PathVision lets citizens report urban problems such as garbage accumulation, road damage, waterlogging, environmental pollution and damaged infrastructure. Users upload a photo and a location. The app uses Google Gemini to classify the issue, estimate its confidence, describe what is visible and suggest practical next steps. Every report is stored in Supabase and shown on a map.

## ✨ Features

- **Secure authentication** with Supabase Auth (sign up and sign in)
- **Photo-based reporting** with location and description
- **AI classification** into five civic categories, with a confidence score
- **AI next-step guidance** written for ordinary citizens
- **Interactive map** of reported issues
- **Demo mode** that keeps the app usable when no AI key is set
- **Responsive design** for phones and desktops

## 🏗️ Architecture

```text
Browser (React + Vite)
   │
   ├── Supabase (Auth, Postgres database)
   │
   └── Express API (server/index.js)
          └── Google Gemini API (image analysis)
```

In production, a single Render web service builds the React app and serves it from Express alongside the API.

## 🧰 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express |
| Database and auth | Supabase (PostgreSQL) |
| AI | Google Gemini API |
| Hosting | Render |

## 📁 Project Structure

```text
Path-Vision-/
├── server/            Express API and static file serving
├── src/               React application source
├── supabase/          Database schema (SQL)
├── index.html         App entry point
├── vite.config.js     Vite configuration
├── tailwind.config.js Tailwind configuration
├── .env.example       Environment variable template
└── SUPABASE_SETUP.md  Database setup guide
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or later
- A [Supabase](https://supabase.com) project
- A [Google AI Studio](https://aistudio.google.com/apikey) API key

### Installation

```bash
git clone https://github.com/kinjal1810-arch/Path-Vision-.git
cd Path-Vision-
npm install
cp .env.example .env
```

Fill in the values in `.env`, then build and run:

```bash
npm run build
node server/index.js
```

Open http://localhost:8787.

## 🔐 Environment Variables

| Variable | Description | Exposed to browser |
|----------|-------------|--------------------|
| `VITE_SUPABASE_URL` | Supabase project URL, with no `/rest/v1` | Yes |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon or publishable key | Yes |
| `GEMINI_API_KEY` | Google Gemini API key | No, server only |
| `PORT` | Server port, set automatically by Render | No |

> Never commit a real `.env` file, and never put the Supabase `service_role` key in a `VITE_` variable.

## 🗄️ Database Setup

1. Open your Supabase project and go to **SQL Editor**.
2. Paste the SQL from the `supabase` folder and click **Run**.
3. Confirm that the `profiles` and `reports` tables exist in the `public` schema.
4. Under **Authentication → URL Configuration**, set the Site URL to your deployed address.

More detail is in [SUPABASE_SETUP.md](SUPABASE_SETUP.md).

## ☁️ Deployment on Render

| Setting | Value |
|---------|-------|
| Service type | Web Service |
| Build command | `npm install && npm run build` |
| Start command | `node server/index.js` |
| Environment | The variables listed above |

Render redeploys automatically on every push to `main`. On the free plan, the first request after idle time can take up to a minute.

## 🛣️ Roadmap

- [ ] Admin dashboard for reviewing and resolving reports
- [ ] Status tracking and notifications for reporters
- [ ] Multi-language support
- [ ] Analytics by category and area

## 🤝 Contributing

Contributions are welcome. Fork the repo, create a feature branch, commit your changes and open a pull request.

## 📄 License

Add a license file, such as MIT, and name it here.

## 👤 Author

## 👥 Team Nexora

| Role | Name |
|------|------|
| Team Leader | Het Patel |
| Member | Kinjal Pagi |
| Member | Bhakti Panchal |
| Member | Het Bhoi |
