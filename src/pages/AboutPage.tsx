import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { BRAND_POSTER_IMAGE } from '../data/defaults';
import { useStore } from '../context/StoreContext';

export function AboutPage() {
  const { contactSettings, openOrderDrawer } = useStore();

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="bg-[#0B0B0D] text-white py-14 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 max-w-3xl">
          <p className="text-xs font-semibold text-[#FF6B00] tracking-wide">
            About ZA SNACKS · Bahrain
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-balance">
            Handmade savory chicken snacks, served hot &amp; crisp
          </h1>
          <p className="text-base text-neutral-300 leading-relaxed">
            Built around authentic recipes, quality halal chicken, and simple honest pricing across Bahrain.
          </p>
        </div>
      </section>

      {/* Main Story Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden bg-[#0B0B0D] border border-neutral-200 shadow-lg">
              <img
                src={BRAND_POSTER_IMAGE}
                alt="ZA SNACKS brand mascot and signature dishes"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B0B0D] tracking-tight">
              Three signature recipes perfected every day
            </h2>
            <p className="text-base text-neutral-600 leading-relaxed">
              {contactSettings.businessName} began with a straightforward goal: bring freshly folded Chicken Rotti, flaky hand-crimped Chicken Patties, and crunchy golden Chicken Cutlets to neighborhoods across {contactSettings.address} without compromise on freshness or flavor.
            </p>
            <p className="text-base text-neutral-600 leading-relaxed">
              Whether you are picking up a quick evening tea-time snack or ordering trays for family gatherings and office lunches, every piece is seasoned with balanced aromatics and prepared fresh so it reaches you crisp and warm.
            </p>

            <div className="pt-4 border-t border-neutral-200 space-y-4">
              <div>
                <h3 className="text-base font-bold text-[#0B0B0D]">
                  01. Freshly Prepared Batches
                </h3>
                <p className="text-sm text-neutral-600 mt-1">
                  We cook in focused batches throughout the day so pastries stay flaky and cutlets keep their crunch.
                </p>
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0B0B0D]">
                  02. Clear 0.300 BHD Per-Piece Pricing
                </h3>
                <p className="text-sm text-neutral-600 mt-1">
                  Order 1 piece or 50 pieces—transparent Bahraini Dinar pricing makes sharing easy.
                </p>
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0B0B0D]">
                  03. Direct WhatsApp Convenience
                </h3>
                <p className="text-sm text-neutral-600 mt-1">
                  No complicated checkout apps. Select your snacks and send your order straight to our kitchen on WhatsApp.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-4">
              <button
                type="button"
                onClick={() => openOrderDrawer()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FF6B00] hover:bg-[#E05D00] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order on WhatsApp</span>
              </button>
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-neutral-300 text-[#0B0B0D] hover:bg-neutral-50 text-sm font-semibold transition-colors"
              >
                <span>View Menu</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
