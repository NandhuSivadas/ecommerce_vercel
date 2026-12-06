import { useState } from 'react';
import { ChevronDown, Globe, HelpCircle, Layers, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-12">
      <div className="rounded-3xl bg-slate-950 p-8 text-white sm:p-12">
        <span className="rounded-full bg-blue-500/20 px-3 py-1 text-xs font-bold text-blue-300">
          ABOUT NEXORA
        </span>
        <h1 className="mt-4 font-display text-3xl font-extrabold sm:text-4xl">
          Reimagining Multi-Category Commerce for Modern India
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          NEXORA bridges the breadth of everyday Indian marketplaces with calm editorial curation,
          transparent Product Passports, side-by-side specification comparisons, and multi-category bundle building—all without forcing visitors to create an account.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: 'Guest-First Privacy',
            desc: 'Browse, compare, save wishlists, and check out smoothly without mandatory account registration.',
          },
          {
            icon: Globe,
            title: 'Product Passports',
            desc: 'Every catalog item includes a structured Product Passport detailing origin, materials, care, and warranty.',
          },
          {
            icon: Layers,
            title: 'Lifestyle & Bundle Studio',
            desc: 'Discover cross-category setups instead of hunting through endless isolated lists.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="rounded-2xl border border-slate-200 bg-white p-6">
              <Icon className="h-6 w-6 text-blue-600" />
              <h2 className="mt-3 font-display text-lg font-bold text-slate-950">{card.title}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{card.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function ContactPage() {
  const { settings, showToast } = useStore();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSent(true);
    showToast('Inquiry logged! Our demonstration support desk will respond shortly.');
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <h1 className="font-display text-3xl font-extrabold text-slate-950">Contact Us</h1>
          <p className="text-sm text-slate-600">
            Have questions about an order ID, Product Passport, or bundle discount? Reach our Bengaluru commerce desk.
          </p>

          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <span className="text-slate-700">{settings.store_address}</span>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 shrink-0 text-blue-600" />
              <span className="text-slate-700">{settings.contact_number}</span>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 shrink-0 text-blue-600" />
              <span className="text-slate-700">{settings.store_email}</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {sent ? (
            <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center">
              <h2 className="font-display text-xl font-bold text-emerald-950">Message Received</h2>
              <p className="mt-2 text-sm text-emerald-800">
                Thank you for contacting {settings.store_name}. This demonstration form confirms your message cleanly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setForm({ name: '', email: '', subject: '', message: '' });
                }}
                className="mt-5 rounded-xl bg-slate-950 px-5 py-2.5 text-xs font-bold text-white"
              >
                Send Another Inquiry
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-slate-950">Send a Message</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="Your Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Subject (e.g., Order NXR-... status)"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <textarea
                rows={4}
                required
                placeholder="How can we help?"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="rounded-xl bg-slate-950 px-6 py-3 text-sm font-bold text-white hover:bg-blue-600"
              >
                Submit Inquiry
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

const FAQS = [
  {
    q: 'Do I need to create a customer account to shop on NEXORA?',
    a: 'No! NEXORA is built around frictionless guest shopping. Your cart, wishlist, comparison list, and bundle selections persist automatically in your browser without registration.',
  },
  {
    q: 'Are the Product Passports and Price History charts verified market records?',
    a: 'No—both the Product Passport sustainability/material badges and the 6-month Price History chart are clearly labeled demonstration datasets showcasing how transparent commerce features work.',
  },
  {
    q: 'How are coupon codes and checkout totals validated?',
    a: 'Checkout never relies on frontend prices. When connected to Supabase, our PostgreSQL RPC function validates product prices, active stock, coupon rules, and shipping thresholds directly on the backend.',
  },
  {
    q: 'What payment methods are supported in the demonstration checkout?',
    a: 'You can select UPI, Credit/Debit Card, Net Banking, or Cash on Delivery. Payments use mock confirmation so you can test end-to-end order generation without real charges.',
  },
  {
    q: 'What is NEXORA’s return and warranty policy?',
    a: 'Most items include a 7-day easy replacement/return window along with manufacturer warranty details listed directly on the Product Details page and Product Passport.',
  },
];

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
          <HelpCircle className="h-3.5 w-3.5" />
          Help Center
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-slate-950">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="space-y-3">
        {FAQS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.q} className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(open ? -1 : idx)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left"
              >
                <span className="font-display text-sm font-bold text-slate-950 sm:text-base">
                  {item.q}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-500 transition ${open ? 'rotate-180' : ''}`}
                />
              </button>
              {open && (
                <div className="border-t border-slate-100 px-5 pb-5 pt-3 text-sm leading-relaxed text-slate-600">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
