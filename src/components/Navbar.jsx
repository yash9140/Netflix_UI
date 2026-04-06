import React, { memo, useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import SearchBar from './SearchBar';
import { NAV_ITEMS, LS_KEYS } from '../utils/constants';

// Check if we're on the search page (which has its own search UI)

/**
 * Navbar — Fixed top navigation with scroll-based background transition,
 * navigation links, search, and logout button.
 */
const Navbar = memo(function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Listen for scroll to toggle background opacity
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem(LS_KEYS.AUTH);
    navigate('/login');
  }, [navigate]);

  // Determine active nav item
  const currentCategory = new URLSearchParams(location.search).get('category');
  const isActive = (item) => {
    if (item.path === '/' && !currentCategory && location.pathname === '/') return true;
    if (item.path.includes('category=') && item.path.includes(currentCategory)) return true;
    return false;
  };

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500
                  ${scrolled ? 'bg-netflix-black/95 backdrop-blur-md shadow-lg' : 'bg-gradient-to-b from-netflix-black/80 to-transparent'}`}
    >
      <div className="flex items-center justify-between px-4 md:px-12 h-16 md:h-[68px]">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3">
          <span className="text-netflix-red text-2xl md:text-3xl font-black tracking-tighter">
            NETFLIX
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-5 ml-8">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.label}
              to={item.path}
              className={`text-sm font-medium transition-colors duration-200 hover:text-white
                         ${isActive(item) ? 'text-white font-semibold' : 'text-netflix-light/70'}`}
            >
              {item.label}
              {isActive(item) && (
                <motion.div
                  layoutId="nav-underline"
                  className="h-0.5 bg-netflix-red rounded-full mt-0.5"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
            </Link>
          ))}
        </div>

        {/* Right Side: Search + User */}
        <div className="flex items-center gap-4">
          {/* Only show expandable SearchBar when NOT on /search page */}
          {location.pathname === '/search' ? (
            <Link
              to="/search"
              className="text-white hover:text-netflix-light transition-colors"
              aria-label="Search"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </Link>
          ) : (
            <SearchBar />
          )}

          {/* User Avatar / Logout */}
          <div className="relative group">
            <button
              className="w-8 h-8 rounded bg-gradient-to-br from-netflix-red to-red-700 
                         flex items-center justify-center text-white text-sm font-bold 
                         hover:ring-2 hover:ring-white/30 transition-all cursor-pointer"
              aria-label="User menu"
              id="user-menu-btn"
            >
              U
            </button>
            <div className="absolute right-0 top-full mt-2 w-36 bg-netflix-dark/95 backdrop-blur-lg
                            border border-netflix-gray/20 rounded-lg shadow-2xl overflow-hidden
                            opacity-0 group-hover:opacity-100 pointer-events-none group-hover:pointer-events-auto
                            transition-all duration-200 translate-y-1 group-hover:translate-y-0">
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2.5 text-sm text-netflix-light hover:bg-white/10 
                           hover:text-white transition-colors text-left cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden text-white cursor-pointer"
            onClick={() => setMobileMenuOpen(prev => !prev)}
            aria-label="Toggle menu"
            id="mobile-menu-btn"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden bg-netflix-black/95 backdrop-blur-md border-t border-netflix-gray/10"
        >
          <div className="px-4 py-3 flex flex-col gap-2">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`py-2 text-sm font-medium transition-colors
                           ${isActive(item) ? 'text-white' : 'text-netflix-light/70 hover:text-white'}`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
});

export default Navbar;
