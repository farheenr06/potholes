import { motion } from 'framer-motion';

export default function MileMarker({ mile, title, description, isLast }) {
  return (
    <div className="flex gap-6">
      <div className="flex flex-col items-center">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.4 }}
          className="w-12 h-12 shrink-0 rounded-full bg-asphalt border-2 border-lane flex items-center justify-center font-display text-lane text-lg"
        >
          {mile}
        </motion.div>
        {!isLast && <div className="lane-line flex-1 min-h-[3rem]" />}
      </div>
      <div className="pb-12">
        <h3 className="font-display uppercase text-xl tracking-wide text-asphalt mb-1">
          {title}
        </h3>
        <p className="text-asphalt/70 max-w-md leading-relaxed">{description}</p>
      </div>
    </div>
  );
}
