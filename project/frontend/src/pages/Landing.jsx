import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import MileMarker from '../components/MileMarker.jsx';
import HeroDetectionAnimation from '../components/HeroDetectionAnimation.jsx';

const features = [
  {
    title: 'Instant Detection',
    desc: 'Upload a road photo and YOLOv8 finds every pothole in under a second, with bounding boxes drawn around each one.'
  },
  {
    title: 'Severity Scoring',
    desc: 'Each pothole is classed Small, Medium, or Severe from its bounding-box size — so crews know what to fix first.'
  },
  {
    title: 'One-Tap Reporting',
    desc: 'GPS location is filled in automatically. Add a note, submit, and the report lands on the public map instantly.'
  },
  {
    title: 'Live Status Tracking',
    desc: 'Follow a report from Pending to Under Review to Fixed, color-coded on the map for everyone to see.'
  }
];

const stats = [
  { value: '12,400+', label: 'Potholes Detected' },
  { value: '96%', label: 'Avg. Confidence' },
  { value: '0.8s', label: 'Detection Time' },
  { value: '3,150', label: 'Reports Fixed' }
];

export default function Landing() {
  return (
    <div className="bg-concrete">
      {/* HERO */}
      <section className="relative bg-asphalt overflow-hidden">
        <div className="absolute inset-0 bg-grain" />
        <div className="max-w-6xl mx-auto px-6 pt-16 pb-24 grid lg:grid-cols-2 gap-12 items-center relative">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="mono-tag text-lane text-sm tracking-widest uppercase">
              AI Road Inspection
            </span>
            <h1 className="font-display text-5xl sm:text-6xl uppercase text-concrete leading-[1.05] mt-4">
              Every pothole,
              <br />
              <span className="text-lane">spotted before</span>
              <br />
              it's a hazard.
            </h1>
            <p className="text-concrete/70 text-lg mt-6 max-w-md leading-relaxed">
              Snap a photo of the road. Our YOLOv8 model finds every pothole,
              scores its severity, and puts it on the map — so repair crews
              know exactly where to go.
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              <Link
                to="/detect"
                className="font-display uppercase tracking-wide bg-hazard text-white px-7 py-3.5 rounded-sm hover:bg-hazard/90 transition-colors focus-ring"
              >
                Detect a Pothole
              </Link>
              <Link
                to="/map"
                className="font-display uppercase tracking-wide border border-concrete/30 text-concrete px-7 py-3.5 rounded-sm hover:border-lane hover:text-lane transition-colors focus-ring"
              >
                View the Map
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative"
          >
            <div className="pothole-frame overflow-hidden bg-asphalt-dark">
              <HeroDetectionAnimation />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ABOUT / WORKFLOW as a road journey */}
      <section className="max-w-4xl mx-auto px-6 py-24">
        <span className="mono-tag text-hazard text-sm tracking-widest uppercase">
          How it works
        </span>
        <h2 className="font-display text-3xl sm:text-4xl uppercase text-asphalt mt-3 mb-12">
          The road from photo to fixed
        </h2>
        <MileMarker
          mile="1"
          title="Upload a road image"
          description="Drag and drop a photo, or snap one on the spot. We preview it instantly before anything is sent."
        />
        <MileMarker
          mile="2"
          title="AI detects the damage"
          description="YOLOv8 scans the image, draws bounding boxes around every pothole, and scores confidence and severity."
        />
        <MileMarker
          mile="3"
          title="Submit a report"
          description="Confirm your location — auto-filled from GPS — add a note, and send it in with one tap."
        />
        <MileMarker
          mile="4"
          title="Track it to repair"
          description="Watch the report move from Pending to Under Review to Fixed on the live map."
          isLast
        />
      </section>

      {/* FEATURES */}
      <section className="bg-asphalt-light bg-asphalt py-24">
        <div className="max-w-6xl mx-auto px-6">
          <span className="mono-tag text-lane text-sm tracking-widest uppercase">
            Built for the road
          </span>
          <h2 className="font-display text-3xl sm:text-4xl uppercase text-concrete mt-3 mb-12">
            What PotholeWatch does
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="torn-corner bg-asphalt-light border border-white/10 p-7 hover:border-lane/50 transition-colors"
              >
                <h3 className="font-display uppercase text-lg text-lane mb-2 tracking-wide">
                  {f.title}
                </h3>
                <p className="text-concrete/70 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="py-20 bg-concrete">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {stats.map((s) => (
            <div key={s.label}>
              <div className="font-display text-4xl text-hazard mono-tag">{s.value}</div>
              <div className="text-asphalt/60 text-sm mt-2 uppercase tracking-wide">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-lane py-16">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="font-display text-3xl sm:text-4xl uppercase text-asphalt mb-4">
            Seen a pothole today?
          </h2>
          <p className="text-asphalt/80 mb-8 max-w-md mx-auto">
            It takes less than a minute to detect, confirm, and report it.
          </p>
          <Link
            to="/detect"
            className="font-display uppercase tracking-wide bg-asphalt text-concrete px-8 py-4 rounded-sm hover:bg-asphalt-dark transition-colors inline-block focus-ring"
          >
            Start Detection
          </Link>
        </div>
      </section>
    </div>
  );
}
