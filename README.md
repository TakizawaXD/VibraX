# VibraX - Modern Music Platform 🚀

VibraX is a high-performance, premium music streaming web application designed with a sleek **Dark Mode** and **Glassmorphism** aesthetic. Inspired by industry leaders like Spotify and YouTube Music, VibraX offers a seamless music discovery and listening experience.

![VibraX Logo](./public/images/logo.png)

## ✨ Features

### 🎧 Core Music Experience
- **100% Full Audio Playback**: Integrated with the **Jamendo API** (and fallback to iTunes) for legal, high-quality music streaming.
- **Dynamic Search**: Real-time search functionality across thousands of tracks and artists.
- **Smart Playlists**: Curated sections like "Tendencias Mundiales", "Modo Nocturno", and "Rock Clásico".
- **HD Artwork**: High-definition cover art fetching for an immersive visual experience.

### 💎 Premium UI/UX
- **Glassmorphism Design**: Modern, translucent UI components with neon accents (purple, pink, and blue).
- **Interactive Sidebar**: Fully functional navigation for Home, Explore, Library, and Favorites.
- **Context Panel**: Dedicated right-hand panel showing "Now Playing" details and large cover art.
- **Responsive Layout**: Optimized for Desktop and Mobile (Bottom navigation tabs and mini-player for smartphones).
- **Toast Notifications**: Smooth, non-intrusive feedback for user actions.

### ⌨️ Expert Controls
- **Keyboard Shortcuts**:
  - `Space`: Play / Pause
  - `Arrow Right`: Next Track
  - `Arrow Left`: Previous Track
  - `M`: Mute / Unmute
- **Fluid Sliders**: Drag-and-drop support for both Seek (Progress) and Volume bars.
- **Session Persistence**: Built-in state recovery that remembers your last song and playback position.

### 🔐 Secure Authentication
- **Firebase Auth**: Complete login and registration flow.
- **Detailed Onboarding**: Multi-step registration capturing names, nicknames, DOB, and more.

## 🛠️ Technology Stack
- **Frontend**: Vanilla JavaScript (ES Modules), HTML5, CSS3.
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Backend**: [Firebase Authentication](https://firebase.google.com/auth)
- **APIs**: iTunes Search API / Jamendo API.

## 🚀 Getting Started

### Prerequisites
- Node.js installed.
- Firebase project credentials.

### Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory and add your Firebase config:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```

## 📄 License
This project is open-source. Feel free to use and modify it for your portfolio!

---
Developed with ❤️ by Antigravity AI.
