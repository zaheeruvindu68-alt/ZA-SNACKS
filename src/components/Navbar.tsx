import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAdmin, signOut } = useAuth();
  const { openOrderDrawer, totalCartPieces } = useStore();
  const navigate = useNavigate();

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
      isActive
        ? 'text-[#FF6B00] border-[#FF6B00]'
        : 'text-neutral-700 border-transparent hover:text-[#0B0B0D]'
    }`;

  const handleSignOut = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="whitespace-nowrap shrink-0"
          aria-label="ZA SNACKS Home"
        >
          <BrandLogo variant="light" />
        </Link>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Main navigation">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/menu" className={linkClass}>
            Menu
          </NavLink>
          <NavLink to="/about" className={linkClass}>
            About Us
          </NavLink>
          <NavLink to="/contact" className={linkClass}>
            Contact Us
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin" className={linkClass}>
              Admin Dashboard
            </NavLink>
          )}
          {!user ? (
            <NavLink to="/signin" className={linkClass}>
              Sign In
            </NavLink>
          ) : (
            <button
              type="button"
              onClick={handleSignOut}
              className="text-sm font-medium text-neutral-600 hover:text-[#0B0B0D] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer"
            >
              Sign Out
            </button>
          )}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => openOrderDrawer()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF6B00] hover:bg-[#E05D00] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Order Now</span>
            {totalCartPieces > 0 && (
              <span className="tabular-nums font-mono text-xs bg-[#0B0B0D] text-white px-1.5 py-0.5 rounded">
                {totalCartPieces}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-neutral-200 text-neutral-800 hover:bg-neutral-100 transition-colors cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileOpen && (
        <div className="md:hidden border-t border-neutral-200 bg-white px-4 py-4">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-800 hover:bg-neutral-100"
            >
              Home
            </Link>
            <Link
              to="/menu"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-800 hover:bg-neutral-100"
            >
              Menu
            </Link>
            <Link
              to="/about"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-800 hover:bg-neutral-100"
            >
              About Us
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-800 hover:bg-neutral-100"
            >
              Contact Us
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-semibold text-[#FF6B00] hover:bg-orange-50"
              >
                Admin Dashboard
              </Link>
            )}
            <div className="my-2 border-t border-neutral-200" />
            {!user ? (
              <>
                <Link
                  to="/signin"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-800 hover:bg-neutral-100"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-800 hover:bg-neutral-100"
                >
                  Register
                </Link>
              </>
            ) : (
              <button
                type="button"
                onClick={handleSignOut}
                className="text-left px-3 py-2.5 rounded-lg text-sm font-medium text-neutral-700 hover:bg-neutral-100 cursor-pointer"
              >
                Sign Out ({user.displayName || user.email})
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
