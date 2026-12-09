import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BRAND_POSTER_IMAGE, HERO_SPREAD_IMAGE } from '../data/defaults';
import { useStore } from '../context/StoreContext';
import { BrandLogo } from '../components/BrandLogo';
import { FoodImage } from '../components/FoodImage';
import { MenuCard } from '../components/MenuCard';
import { formatBhd } from '../lib/validation';

export function HomePage() {
  const { menuItems, contactSettings, loadingMenu, openOrderDrawer } = useStore();

  return (
    <div>
      {/* 1. Welcome Hero Banner */}
      <section className="bg-[#0B0B0D] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-center space-y-6"
            >
              <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-300 tracking-wide">
                <BrandLogo variant="dark" size="sm" />
                <span aria-hidden="true" className="text-neutral-600">·</span>
                <span>Kingdom of Bahrain</span>
              </div>

              <h1 className="font-display font-extrabold text-[clamp(2.25rem,4vw,3.75rem)] leading-[1.08] tracking-tight text-balance">
                Crispy, freshly made chicken snacks in <span className="text-[#FF6B00]">Bahrain</span>.
              </h1>

              <p className="text-base sm:text-lg text-neutral-300 leading-relaxed max-w-xl">
                Welcome to {contactSettings.businessName}. Every piece of our Chicken Rotti, Chicken Pattie, and Chicken Cutlets is prepared fresh daily with warm spices and crisp golden pastry—just{' '}
                <span className="font-mono font-semibold text-white tabular-nums">
                  {formatBhd(0.3)}
                </span>{' '}
                (300 Fils) per piece.
              </p>

              {/* Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openOrderDrawer()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#FF6B00] hover:bg-[#E05D00] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[46px]"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </button>

                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white text-[#0B0B0D] hover:bg-neutral-100 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[46px]"
                >
                  <span>View Menu</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-white/25 text-white hover:bg-white/10 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[46px]"
                >
                  <span>Contact Us</span>
                </Link>
              </div>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-neutral-400">
                <span>{contactSettings.openingHours}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{contactSettings.phoneNumber}</span>
                <span aria-hidden="true">·</span>
                <span>{contactSettings.address}</span>
              </div>
            </motion.div>

            {/* Right Hero Photography */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-white/10 bg-[#151519] min-h-[280px] sm:min-h-[360px]"
            >
              <FoodImage
                src={HERO_SPREAD_IMAGE}
                alt="ZA SNACKS platter of Chicken Rotti, Chicken Patties, and Chicken Cutlets"
                className="lg:h-full"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-neutral-300">Prepared fresh daily</p>
                  <p className="text-base font-bold text-white">
                    Rotti · Patties · Cutlets
                  </p>
                </div>
                <span className="font-mono text-sm font-bold text-white bg-[#FF6B00] px-3 py-1.5 rounded-lg tabular-nums">
                  0.300 BHD / pc
                </span>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Signature Menu Grid */}
      <section className="bg-white py-16 lg:py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-semibold text-[#FF6B00] tracking-wide mb-2">
                Our Menu · Prices in BHD
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight text-balance">
                Freshly made savory favorites
              </h2>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B0B0D] hover:text-[#FF6B00] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore full menu</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loadingMenu && menuItems.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-96 rounded-2xl bg-neutral-100 animate-pulse border border-neutral-200"
                />
              ))}
            </div>
          ) : menuItems.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-10 text-center">
              <p className="text-base font-semibold text-[#0B0B0D]">
                Menu items are being updated
              </p>
              <p className="text-sm text-neutral-600 mt-1">
                Please contact us via WhatsApp for today&apos;s fresh batch availability.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {menuItems.map((item) => (
                <MenuCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. Brand Reference & Story Split */}
      <section className="bg-neutral-50 py-16 lg:py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden bg-[#0B0B0D] border border-neutral-200 shadow-md">
                <img
                  src={BRAND_POSTER_IMAGE}
                  alt="ZA SNACKS official brand illustration featuring Chicken Rotti, Chicken Pattie, and Chicken Cutlet"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <p className="text-xs font-semibold text-[#FF6B00] tracking-wide">
                Crafted in Bahrain
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B0B0D] tracking-tight text-balance">
                Honest street-style snacks made fresh for every table
              </h2>
              <p className="text-base text-neutral-600 leading-relaxed max-w-2xl">
                At ZA SNACKS, we focus on doing three classics right. From pan-seared Chicken Rotti layered with fragrant spiced chicken, to flaky golden Chicken Patties and crunchy breaded Chicken Cutlets, every piece is prepared in small batches for crisp texture and bold flavor.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2">
                <div className="bg-white p-5 rounded-xl border border-neutral-200">
                  <p className="font-mono text-xl font-bold text-[#FF6B00] tabular-nums">
                    0.300 BHD
                  </p>
                  <p className="text-xs text-neutral-600 mt-1">
                    Transparent 300 Fils pricing per piece
                  </p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-neutral-200">
                  <p className="font-display text-xl font-bold text-[#0B0B0D]">
                    Made Daily
                  </p>
                  <p className="text-xs text-neutral-600 mt-1">
                    Freshly filled, crimped, and fried to order
                  </p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-neutral-200">
                  <p className="font-display text-xl font-bold text-[#0B0B0D]">
                    Fast WhatsApp
                  </p>
                  <p className="text-xs text-neutral-600 mt-1">
                    Direct ordering for family &amp; event trays
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B0B0D] hover:text-[#FF6B00] transition-colors"
                >
                  <span>Read our story</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Quick Contact Strip */}
      <section className="bg-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#0B0B0D] text-white p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                Ready to order or planning a gathering in Bahrain?
              </h2>
              <p className="text-sm text-neutral-300 leading-relaxed">
                Reach out directly by phone, email, or WhatsApp for quick pickups, family packs, and party orders.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-4">
              <div className="space-y-1 text-sm text-neutral-300 pr-2">
                <div className="flex items-center gap-2 tabular-nums">
                  <Phone className="w-4 h-4 text-[#FF6B00]" />
                  <span>{contactSettings.phoneNumber}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#FF6B00]" />
                  <span>{contactSettings.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#FF6B00]" />
                  <span>{contactSettings.address}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openOrderDrawer()}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#E05D00] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Order on WhatsApp</span>
                </button>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/25 text-white hover:bg-white/10 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Contact Us</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
