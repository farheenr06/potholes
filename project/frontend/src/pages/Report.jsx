import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { submitReport, assetUrl } from '../api.js';

const severityRank = { Small: 1, Medium: 2, Severe: 3 };

function worstSeverity(potholes = []) {
  return potholes.reduce(
    (worst, p) => (severityRank[p.severity] > severityRank[worst] ? p.severity : worst),
    'Small'
  );
}

export default function Report() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    description: ''
  });
  const [locating, setLocating] = useState(false);
  const [coords, setCoords] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState(null);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const useMyLocation = () => {
    setLocating(true);
    if (!navigator.geolocation) {
      setLocating(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ latitude, longitude });
        setForm((f) => ({ ...f, location: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}` }));
        setLocating(false);
      },
      () => setLocating(false),
      { timeout: 6000 }
    );
  };

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await submitReport({
        ...form,
        latitude: coords?.latitude,
        longitude: coords?.longitude,
        confidence: state?.confidence,
        severity: state?.potholes ? worstSeverity(state.potholes) : undefined,
        processed_image: state?.processed_image
      });
      setSubmitted(true);
      setTimeout(() => navigate('/map'), 1800);
    } catch (err) {
      setError(
        err.code === 'ERR_NETWORK'
          ? "Can't reach the server. Is the Flask backend running?"
          : err.response?.data?.error || 'Could not submit the report. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-concrete min-h-[80vh] relative">
      <section className="max-w-4xl mx-auto px-6 py-16">
        <span className="mono-tag text-hazard text-sm tracking-widest uppercase">
          Step 3 of 4
        </span>
        <h1 className="font-display text-4xl uppercase text-asphalt mt-3 mb-2">
          File the report
        </h1>
        <p className="text-asphalt/70 mb-10 max-w-lg">
          A few details and we'll get this on the map for the repair crew to
          find.
        </p>

        <div className="grid md:grid-cols-2 gap-10">
          <form onSubmit={submit} className="space-y-5">
            <div>
              <label className="block font-display uppercase text-xs tracking-wider text-asphalt/60 mb-1.5">
                Name
              </label>
              <input
                required
                value={form.name}
                onChange={update('name')}
                className="w-full bg-white border border-asphalt/20 px-4 py-3 rounded-sm focus-ring focus:border-hazard"
                placeholder="Your name"
              />
            </div>
            <div>
              <label className="block font-display uppercase text-xs tracking-wider text-asphalt/60 mb-1.5">
                Email
              </label>
              <input
                required
                type="email"
                value={form.email}
                onChange={update('email')}
                className="w-full bg-white border border-asphalt/20 px-4 py-3 rounded-sm focus-ring focus:border-hazard"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label className="block font-display uppercase text-xs tracking-wider text-asphalt/60 mb-1.5">
                Phone <span className="normal-case text-asphalt/40">(optional)</span>
              </label>
              <input
                value={form.phone}
                onChange={update('phone')}
                className="w-full bg-white border border-asphalt/20 px-4 py-3 rounded-sm focus-ring focus:border-hazard"
                placeholder="+91 98765 43210"
              />
            </div>
            <div>
              <label className="block font-display uppercase text-xs tracking-wider text-asphalt/60 mb-1.5">
                Location
              </label>
              <div className="flex gap-2">
                <input
                  required
                  value={form.location}
                  onChange={update('location')}
                  className="w-full bg-white border border-asphalt/20 px-4 py-3 rounded-sm focus-ring focus:border-hazard"
                  placeholder="Road, area"
                />
                <button
                  type="button"
                  onClick={useMyLocation}
                  className="shrink-0 font-display uppercase text-xs tracking-wide border border-asphalt/30 px-4 rounded-sm hover:border-lane focus-ring"
                >
                  {locating ? '...' : 'GPS'}
                </button>
              </div>
            </div>
            <div>
              <label className="block font-display uppercase text-xs tracking-wider text-asphalt/60 mb-1.5">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={update('description')}
                rows={4}
                className="w-full bg-white border border-asphalt/20 px-4 py-3 rounded-sm focus-ring focus:border-hazard resize-none"
                placeholder="Anything the repair crew should know"
              />
            </div>

            {error && (
              <p className="text-sm text-caution border-l-4 border-caution pl-3">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full font-display uppercase tracking-wide bg-hazard text-white px-6 py-3.5 rounded-sm hover:bg-hazard/90 transition-colors focus-ring disabled:opacity-60"
            >
              {submitting ? 'Submitting…' : 'Submit Report'}
            </button>
          </form>

          <div>
            <h3 className="font-display uppercase text-sm tracking-wider text-asphalt/60 mb-3">
              Attached image
            </h3>
            <div className="torn-corner overflow-hidden bg-asphalt">
              <img
                src={
                  state?.processed_image
                    ? assetUrl(state.processed_image)
                    : 'https://images.unsplash.com/photo-1601058268499-e52658b8bb88?w=900'
                }
                alt="Pothole to report"
                className="w-full h-64 object-cover"
              />
            </div>
            {state?.potholes && (
              <p className="mono-tag text-sm text-asphalt/70 mt-3">
                {state.potholes.length} pothole(s) · up to {state.confidence}% confidence
              </p>
            )}
          </div>
        </div>
      </section>

      <AnimatePresence>
        {submitted && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-8 right-8 bg-signal text-white px-6 py-4 rounded-sm shadow-lg font-display uppercase tracking-wide text-sm"
          >
            Report submitted — redirecting to the map
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
