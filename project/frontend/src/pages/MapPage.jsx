import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { fetchReports, assetUrl } from '../api.js';
import { mockReports } from '../data/mockData.js';

const statusColor = {
  Pending: '#C33C3C',
  'Under Review': '#F4B324',
  Fixed: '#3A8F6D'
};

function Legend() {
  return (
    <div className="absolute z-[1000] top-4 right-4 bg-asphalt/95 text-concrete torn-corner px-4 py-3 text-sm space-y-2">
      {Object.entries(statusColor).map(([label, color]) => (
        <div key={label} className="flex items-center gap-2">
          <span
            className="w-3 h-3 rounded-full inline-block"
            style={{ backgroundColor: color }}
          />
          <span className="mono-tag text-xs uppercase">{label}</span>
        </div>
      ))}
    </div>
  );
}

export default function MapPage() {
  const center = [19.2183, 72.9781];
  const [reports, setReports] = useState([]);
  const [usingSampleData, setUsingSampleData] = useState(false);

  useEffect(() => {
    fetchReports()
      .then((data) => {
        const withCoords = data.filter((r) => r.latitude != null && r.longitude != null);
        if (withCoords.length === 0) {
          setReports(mockReports);
          setUsingSampleData(true);
        } else {
          setReports(
            withCoords.map((r) => ({
              id: r.id,
              image: assetUrl(r.image_path),
              location: r.location,
              lat: r.latitude,
              lng: r.longitude,
              date: r.created_at?.slice(0, 10),
              status: r.status,
              severity: r.severity
            }))
          );
        }
      })
      .catch(() => {
        setReports(mockReports);
        setUsingSampleData(true);
      });
  }, []);

  return (
    <div className="bg-concrete">
      <section className="max-w-6xl mx-auto px-6 pt-16 pb-8">
        <span className="mono-tag text-hazard text-sm tracking-widest uppercase">
          Step 4 of 4
        </span>
        <h1 className="font-display text-4xl uppercase text-asphalt mt-3 mb-2">
          Reported potholes
        </h1>
        <p className="text-asphalt/70 max-w-lg">
          Every report on one map — colour-coded by status, from freshly
          reported to fully fixed.
        </p>
        {usingSampleData && (
          <p className="mono-tag text-xs text-hazard mt-3 uppercase tracking-wide">
            Showing sample data — connect the backend and submit a report to see it here
          </p>
        )}
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="relative torn-corner overflow-hidden border border-asphalt/10" style={{ height: 520 }}>
          <Legend />
          <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {reports.map((r) => (
              <CircleMarker
                key={r.id}
                center={[r.lat, r.lng]}
                radius={10}
                pathOptions={{
                  color: statusColor[r.status],
                  fillColor: statusColor[r.status],
                  fillOpacity: 0.85,
                  weight: 2
                }}
              >
                <Popup>
                  <div className="w-48">
                    <img
                      src={r.image}
                      alt={r.location}
                      className="w-full h-24 object-cover rounded-sm mb-2"
                    />
                    <div className="font-semibold text-sm">{r.location}</div>
                    <div className="text-xs text-gray-500 mono-tag">{r.date}</div>
                    <div className="flex items-center justify-between mt-1.5 text-xs">
                      <span
                        className="px-2 py-0.5 rounded-sm font-medium"
                        style={{
                          backgroundColor: `${statusColor[r.status]}20`,
                          color: statusColor[r.status]
                        }}
                      >
                        {r.status}
                      </span>
                      <span className="mono-tag text-gray-500">{r.severity}</span>
                    </div>
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
        </div>
      </section>
    </div>
  );
}
