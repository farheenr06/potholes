export default function Footer() {
  return (
    <footer className="bg-asphalt text-concrete/70 border-t border-white/10">
      <div className="max-w-6xl mx-auto px-6 py-12 grid gap-10 sm:grid-cols-3">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-3 h-3 rounded-full bg-lane" />
            <span className="font-display text-lg tracking-wide text-concrete uppercase">
              PotholeWatch
            </span>
          </div>
          <p className="text-sm leading-relaxed max-w-xs">
            AI-powered road damage detection, built to get potholes fixed
            faster — from photo to repair crew.
          </p>
        </div>

        <div>
          <h4 className="font-display uppercase text-sm tracking-wider text-lane mb-3">
            Navigate
          </h4>
          <ul className="space-y-2 text-sm">
            <li>Detect a pothole</li>
            <li>View the map</li>
            <li>Admin dashboard</li>
          </ul>
        </div>

        <div>
          <h4 className="font-display uppercase text-sm tracking-wider text-lane mb-3">
            Status
          </h4>
          <ul className="space-y-2 text-sm mono-tag">
            <li>Model: YOLOv8 · v1.2</li>
            <li>Uptime: 99.4%</li>
            <li>Avg. detection: 0.8s</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-6 py-4 text-xs text-center mono-tag">
        © 2026 PotholeWatch — built for safer roads.
      </div>
    </footer>
  );
}
