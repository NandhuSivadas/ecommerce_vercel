import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';
import NexoraLogo from '../common/NexoraLogo.jsx';

export default function GuestFooter() {
  const { settings, categories } = useStore();

  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div>
            <NexoraLogo dark />
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              NEXORA is a next-generation multi-category marketplace combining transparent Product Passports,
              live bundle building, and curated lifestyle discovery across India.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 text-blue-400" />
              Demonstration Marketplace • INR (₹)
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/products?category=${cat.slug}`}
                    className="text-slate-400 transition hover:text-white"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Innovative Experiences */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Explore NEXORA
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/lifestyle" className="text-slate-400 hover:text-white">
                  Shop by Lifestyle
                </Link>
              </li>
              <li>
                <Link to="/bundle-builder" className="text-slate-400 hover:text-white">
                  Build Your Own Bundle
                </Link>
              </li>
              <li>
                <Link to="/discover" className="text-slate-400 hover:text-white">
                  Discover Feed
                </Link>
              </li>
              <li>
                <Link to="/compare" className="text-slate-400 hover:text-white">
                  Product Comparison
                </Link>
              </li>
              <li>
                <Link to="/deals" className="text-slate-400 hover:text-white">
                  Deals &amp; Offers
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-400 hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/faq" className="text-slate-400 hover:text-white">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-slate-400 hover:text-white">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">
              Customer Desk
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                <span>{settings.store_address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-blue-400" />
                <span>{settings.contact_number}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-blue-400" />
                <span>{settings.store_email}</span>
              </li>
            </ul>
            <div className="mt-5">
              <Link
                to="/admin/login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-blue-500 hover:text-white"
              >
                <ShieldCheck className="h-4 w-4 text-blue-400" />
                Administrator Login
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.store_name}. All demonstration rights reserved.</p>
          <p>Guest shopping without registration • Prices &amp; Passports shown are demonstration records.</p>
        </div>
      </div>
    </footer>
  );
}
