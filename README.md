# 🎬 Netflix UI Clone

A modern, responsive Netflix-inspired web application built with React and Vite. Browse movies and TV shows, search for your favorites, and enjoy a smooth streaming interface experience powered by the IMDb API.

## ✨ Features

- **🔐 Authentication System** - Secure login page with localStorage-based session management
- **🎬 Dynamic Content** - Fetch and display movies, TV shows, and other media from IMDb API
- **🔍 Search Functionality** - Debounced search with real-time suggestions
- **📱 Responsive Design** - Fully responsive UI optimized for desktop, tablet, and mobile devices
- **✨ Smooth Animations** - Beautiful transitions and animations using Framer Motion
- **🎭 Category Filtering** - Browse by Movies, TV Shows, Video Games, and more
- **∞ Infinite Scroll** - Load more content as you scroll down
- **⚡ Performance Optimized** - Caching with TTL, optimized API calls, and debouncing
- **🛡️ Error Handling** - Comprehensive error boundaries and graceful error handling
- **🎨 Modern UI** - Built with Tailwind CSS for a sleek, modern interface

## 🚀 Quick Start

### Prerequisites

- Node.js 16+ and npm/yarn installed
- A modern web browser

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd Netflix_UI

# Install dependencies
npm install

# Start the development server
npm run dev
```

The application will be available at `http://localhost:5173` (default Vite port).

## 📦 Build & Deployment

```bash
# Build for production
npm run build

# Preview production build locally
npm run preview

# Lint code
npm lint
```

## 🏗️ Project Structure

```
Netflix_UI/
├── public/                 # Static assets
├── src/
│   ├── assets/            # Images and media files
│   ├── components/        # Reusable React components
│   │   ├── ErrorBoundary.jsx    # Error boundary wrapper
│   │   ├── Loader.jsx           # Loading spinner component
│   │   ├── MovieCard.jsx        # Individual movie/show card
│   │   ├── Navbar.jsx           # Navigation bar
│   │   ├── Row.jsx              # Horizontal scrollable row
│   │   └── SearchBar.jsx        # Search input component
│   ├── hooks/             # Custom React hooks
│   │   ├── useDebounce.js       # Debounce hook for search
│   │   └── useFetch.js          # Data fetching hook
│   ├── pages/             # Page components (routes)
│   │   ├── Home.jsx             # Homepage with hero banner & categories
│   │   ├── Login.jsx            # Login page
│   │   └── Search.jsx           # Search results page
│   ├── utils/             # Utility functions
│   │   ├── api.js               # API client with caching
│   │   └── constants.js         # Configuration constants
│   ├── App.jsx            # Main app component with routing
│   ├── index.css          # Global styles
│   └── main.jsx           # React DOM entry point
├── vite.config.js         # Vite configuration
├── eslint.config.js       # ESLint configuration
├── tailwind.config.js     # Tailwind CSS configuration (if exists)
├── index.html             # HTML entry point
└── package.json           # Project dependencies
```

## 🔧 Technology Stack

| Technology | Purpose |
|-----------|---------|
| **React 19** | UI library with latest features |
| **Vite** | Fast build tool and dev server |
| **Tailwind CSS** | Utility-first CSS framework |
| **Framer Motion** | Animation library for smooth transitions |
| **React Router 7** | Client-side routing |
| **IMDb API** | Free movie/TV show data source |
| **ESLint** | Code quality and linting |

## 📚 Key Components

### Pages

#### `Home.jsx`
- Displays a hero banner with a featured title
- Shows multiple category rows (Trending, Movies, TV Shows, etc.)
- Supports dynamic filtering based on navbar categories
- Implements infinite scroll for loading more content

#### `Login.jsx`
- Simple authentication page
- Stores auth state in localStorage
- Redirects authenticated users to home page

#### `Search.jsx`
- Real-time search with debounced input
- Displays search results in a grid layout
- Pagination support for large result sets

### Components

#### `Navbar.jsx`
- Navigation bar with category links
- Logo and brand display
- Search bar integration

#### `Row.jsx`
- Horizontal scrollable container for content
- Category title display
- Smooth scroll animations

#### `MovieCard.jsx`
- Individual movie/show card display
- Poster image with hover effects
- Title and metadata information

#### `SearchBar.jsx`
- Debounced search input
- Search suggestions (if implemented)
- Clear button functionality

#### `Loader.jsx`
- Loading spinner component
- Used during data fetching

#### `ErrorBoundary.jsx`
- Catches React errors
- Displays error fallback UI
- Prevents app crashes

## 🎯 Custom Hooks

### `useFetch()`
- Generic data fetching hook
- Manages loading, error, and data states
- Integrates with the API caching layer
- Supports request cancellation via AbortController

### `useDebounce()`
- Debounces rapid input changes
- Commonly used for search functionality
- Reduces unnecessary API calls

## 🔌 API Integration

The app uses the **free IMDb API** ([https://api.imdbapi.dev](https://api.imdbapi.dev)) to fetch:
- Movie and TV show information
- Ratings and metadata
- Search results
- Content by category and genre

### Caching Strategy
- **TTL**: 5 minutes per cached request
- **Max Size**: 200 cached items (FIFO eviction)
- **Benefits**: Reduced API calls and improved performance

### Example API Endpoints
```javascript
// Fetch titles with filters
GET /titles?titleType=MOVIE&sort=SORT_BY_POPULARITY

// Search for titles
GET /search?query=Batman

// Get title details
GET /title/{titleId}
```

## 🔐 Authentication

- Simple localStorage-based authentication
- Auth state stored under `auth` key
- Protected routes redirect unauthenticated users to login
- Can be extended with backend authentication

## 🎨 Styling

The project uses **Tailwind CSS** with the Tailwind CSS Vite plugin for:
- Utility-first styling approach
- Responsive design (mobile-first)
- Dark/light mode support (customizable)
- Fast development and optimized production builds

## 📱 Responsive Breakpoints

The design uses Tailwind's standard breakpoints:
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px

## ⚙️ Environment Variables

Currently, no environment variables are required. The API base URL is configured in [src/utils/constants.js](src/utils/constants.js).

To add environment variables later:
```javascript
// .env
VITE_API_BASE_URL=https://api.imdbapi.dev
```

## 🚦 ESLint Configuration

The project uses ESLint with React-specific rules:
- React Hooks linting
- React Refresh support
- Standard JavaScript rules

```bash
npm run lint
```

## 🎬 Usage Examples

### Browse Movies
1. Click "Movies" in the navbar
2. Infinite scroll to load more content
3. Click on any movie card to view details (if detail page is implemented)

### Search
1. Click the search icon in the navbar
2. Type your search query
3. Results update in real-time (debounced)

### Authentication
1. Start at the login page
2. Log in (demo credentials can be added)
3. Access the main application

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| API rate limiting | Check IMDb API limits; cache reduces requests |
| Slow initial load | Check network tab; ensure API is responding |
| Search not working | Verify debounce hook; check API endpoint |
| Images not loading | Verify poster URLs from API; check CORS settings |
| Routing issues | Ensure React Router setup in App.jsx |

## 📈 Performance Tips

1. **Caching**: The API client caches responses for 5 minutes
2. **Debouncing**: Search input is debounced to reduce API calls
3. **Code Splitting**: Consider adding React.lazy() for route-based splitting
4. **Images**: Use Next.js Image or similar for optimized image loading
5. **Virtual Scrolling**: Consider virtualization for very large lists

## 🔮 Future Enhancements

- [ ] Detail page for individual movies/shows
- [ ] User watchlist functionality
- [ ] Ratings and reviews
- [ ] Backend authentication
- [ ] TypeScript migration
- [ ] Unit and integration tests
- [ ] Dark mode toggle
- [ ] Multi-language support
- [ ] Performance monitoring
- [ ] Progressive Web App (PWA) features

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please follow these steps:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 💬 Support

For issues, questions, or suggestions:
1. Open an GitHub issue with a clear description
2. Include reproduction steps for bugs
3. Add screenshots if applicable

## 🙏 Acknowledgments

- **IMDb API** - Free API for movie/TV show data
- **React & Vite** - Amazing libraries and tools
- **Tailwind CSS** - Styling framework
- **Framer Motion** - Animation library
- Netflix - Inspiration for the UI design

---

**Built with ❤️ using React and modern web technologies**
