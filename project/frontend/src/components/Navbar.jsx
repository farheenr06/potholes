import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const links = [
  { to: '/', label: 'Home' },
  { to: '/detect', label: 'Detect' },
  { to: '/map', label: 'Map' },
  { to: '/dashboard', label: 'Dashboard' }
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-asphalt/95 backdrop-blur border-b border-white/10">
      <nav className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
        <NavLink to="/" className="flex items-center gap-2 group">
          <span className="w-3 h-3 rounded-full bg-lane group-hover:bg-hazard transition-colors" />
          <span className="font-display text-xl tracking-wide text-concrete uppercase">
            Pothole<span className="text-lane">Watch</span>
          </span>
        </NavLink>

        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `font-display text-sm tracking-wider uppercase focus-ring transition-colors ${
                  isActive ? 'text-lane' : 'text-concrete/70 hover:text-concrete'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
          <NavLink
            to="/detect"
            className="font-display text-sm tracking-wider uppercase bg-hazard text-white px-5 py-2.5 rounded-sm hover:bg-hazard/90 transition-colors focus-ring"
          >
            Report Now
          </NavLink>
        </div>

        <button
          className="md:hidden text-concrete focus-ring p-2"
          aria-label="Toggle menu"
          onClick={() => setOpen(!open)}
        >
          <div className="w-6 h-0.5 bg-current mb-1.5" />
          <div className="w-6 h-0.5 bg-current mb-1.5" />
          <div className="w-6 h-0.5 bg-current" />
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-white/10"
          >
            <div className="flex flex-col px-6 py-4 gap-4">
              {links.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  onClick={() => setOpen(false)}
                  className="font-display text-sm tracking-wider uppercase text-concrete/80"
                >
                  {l.label}
                </NavLink>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
