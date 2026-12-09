import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Clock } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { contactSettings } = useStore();

  return (
    <footer className="bg-[#0B0B0D] text-neutral-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand Summary */}
          <div className="space-y-4">
            <BrandLogo variant="dark" />
            <p className="text-sm text-neutral-400 leading-relaxed max-w-sm">
              {contactSettings.tagline}. Handmade Chicken Rotti, flaky Chicken Patties, and crisp Chicken Cutlets prepared fresh in Bahrain.
            </p>
          </div>

          {/* Site Navigation */}
          <div>
            <h2 className="text-sm font-semibold text-white mb-4">Pages</h2>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-neutral-400 hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/menu" className="text-neutral-400 hover:text-white transition-colors">
                  Menu
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-neutral-400 hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-neutral-400 hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/signin" className="text-neutral-400 hover:text-white transition-colors">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-neutral-400 hover:text-white transition-colors">
                  Register
                </Link>
              </li>
            </ul>
          </div>

          {/* Live Bahrain Contact Details */}
          <div>
            <h2 className="text-sm font-semibold text-white mb-4">Contact & Hours</h2>
            <ul className="space-y-3 text-sm text-neutral-400">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                <a
                  href={`tel:${contactSettings.phoneNumber.replace(/\s+/g, '')}`}
                  className="hover:text-white transition-colors tabular-nums"
                >
                  {contactSettings.phoneNumber}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                <a
                  href={`mailto:${contactSettings.email}`}
                  className="hover:text-white transition-colors"
                >
                  {contactSettings.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                <span>{contactSettings.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
                <span>{contactSettings.openingHours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} {contactSettings.businessName}. All rights reserved.</p>
          <p>Kingdom of Bahrain · Prices in Bahraini Dinar (BHD)</p>
        </div>
      </div>
    </footer>
  );
}
