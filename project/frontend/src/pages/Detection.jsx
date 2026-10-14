import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { detectPotholes, assetUrl } from '../api.js';

const severityColor = {
  Small: 'text-signal border-signal',
  Medium: 'text-lane border-lane',
  Severe: 'text-hazard border-hazard'
};

export default function Detection() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [status, setStatus] = useState('idle'); // idle | detecting | done | error
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  const handleFile = useCallback((f) => {
    if (!f || !f.type.startsWith('image/')) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setStatus('idle');
    setResult(null);
    setError(null);
  }, []);

  const onDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const runDetection = async () => {
    setStatus('detecting');
    setError(null);
    try {
      const data = await detectPotholes(file);
      setResult(data);
      setStatus('done');
    } catch (err) {
      setError(
        err.code === 'ERR_NETWORK'
          ? "Can't reach the detection server. Is the Flask backend running on port 5000?"
          : err.response?.data?.error || 'Detection failed. Please try again.'
      );
      setStatus('error');
    }
  };

  return (
    <div className="bg-concrete min-h-[80vh]">
      <section className="max-w-4xl mx-auto px-6 py-16">
        <span className="mono-tag text-hazard text-sm tracking-widest uppercase">
          Step 1 of 4
        </span>
        <h1 className="font-display text-4xl uppercase text-asphalt mt-3 mb-2">
          Detect a pothole
        </h1>
        <p className="text-asphalt/70 mb-10 max-w-lg">
          Upload a clear photo of the road surface. The model works best
          with daylight shots taken from a few metres back.
        </p>

        {!preview && (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className={`torn-corner border-2 border-dashed cursor-pointer transition-colors flex flex-col items-center justify-center text-center py-24 px-6 ${
              dragActive
                ? 'border-hazard bg-hazard/5'
                : 'border-asphalt/30 hover:border-asphalt/60 bg-white'
            }`}
          >
            <div className="w-16 h-16 rounded-full bg-asphalt flex items-center justify-center mb-4">
              <span className="w-3 h-3 rounded-full bg-lane" />
            </div>
            <p className="font-display uppercase tracking-wide text-asphalt text-lg">
              Drag and drop a road image
            </p>
            <p className="text-asphalt/60 mt-1">or click to browse — JPG, PNG up to 10MB</p>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </div>
        )}

        {preview && (
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-display uppercase text-sm tracking-wider text-asphalt/60 mb-3">
                Uploaded image
              </h3>
              <div className="torn-corner overflow-hidden bg-asphalt">
                <img src={preview} alt="Uploaded road" className="w-full h-72 object-cover" />
              </div>
              <div className="flex gap-3 mt-4">
                {(status === 'idle' || status === 'error') && (
                  <button
                    onClick={runDetection}
                    className="font-display uppercase tracking-wide bg-hazard text-white px-6 py-3 rounded-sm hover:bg-hazard/90 transition-colors focus-ring"
                  >
                    Detect
                  </button>
                )}
                <button
                  onClick={() => {
                    setFile(null);
                    setPreview(null);
                    setStatus('idle');
                    setResult(null);
                    setError(null);
                  }}
                  className="font-display uppercase tracking-wide border border-asphalt/30 text-asphalt px-6 py-3 rounded-sm hover:border-asphalt transition-colors focus-ring"
                >
                  Replace
                </button>
              </div>
              {error && (
                <p className="mt-3 text-sm text-caution border-l-4 border-caution pl-3">
                  {error}
                </p>
              )}
            </div>

            <div>
              <h3 className="font-display uppercase text-sm tracking-wider text-asphalt/60 mb-3">
                Detection result
              </h3>

              <AnimatePresence mode="wait">
                {status === 'detecting' && (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="torn-corner bg-asphalt h-72 flex flex-col items-center justify-center gap-4"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                      className="w-10 h-10 border-4 border-lane border-t-transparent rounded-full"
                    />
                    <span className="mono-tag text-concrete/70 text-sm">
                      Running YOLOv8 inference…
                    </span>
                  </motion.div>
                )}

                {(status === 'idle' || status === 'error') && !result && (
                  <div className="torn-corner bg-asphalt/5 border border-asphalt/20 h-72 flex items-center justify-center text-asphalt/40 text-sm text-center px-6">
                    Click "Detect" to run the model
                  </div>
                )}

                {status === 'done' && result && (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {result.demo_mode && (
                      <p className="mono-tag text-xs text-hazard mb-2 uppercase tracking-wide">
                        Demo mode — no trained model found, showing sample output
                      </p>
                    )}
                    <div className="torn-corner overflow-hidden bg-asphalt relative">
                      <img
                        src={assetUrl(result.processed_image)}
                        alt="Detected potholes with bounding boxes"
                        className="w-full h-72 object-cover"
                      />
                      <div className="absolute inset-0 border-4 border-hazard/60 pointer-events-none" />
                    </div>

                    <div className="grid grid-cols-3 gap-3 mt-4">
                      <div className="bg-white torn-corner px-4 py-3 text-center">
                        <div className="font-display text-2xl text-hazard mono-tag">
                          {result.count}
                        </div>
                        <div className="text-xs uppercase text-asphalt/60 mt-1">Detected</div>
                      </div>
                      <div className="bg-white torn-corner px-4 py-3 text-center">
                        <div className="font-display text-2xl text-signal mono-tag">
                          {result.confidence}%
                        </div>
                        <div className="text-xs uppercase text-asphalt/60 mt-1">Confidence</div>
                      </div>
                      <div className="bg-white torn-corner px-4 py-3 text-center">
                        <div className="font-display text-2xl text-asphalt mono-tag">
                          {result.time_seconds}s
                        </div>
                        <div className="text-xs uppercase text-asphalt/60 mt-1">Time</div>
                      </div>
                    </div>

                    <ul className="mt-4 space-y-2">
                      {result.potholes.map((p) => (
                        <li
                          key={p.id}
                          className={`flex items-center justify-between border-l-4 pl-3 py-1.5 ${severityColor[p.severity]}`}
                        >
                          <span className="font-display uppercase text-sm tracking-wide text-asphalt">
                            Pothole {p.id} · {p.severity}
                          </span>
                          <span className="mono-tag text-sm">{p.confidence}%</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      onClick={() => navigate('/report', { state: result })}
                      className="mt-6 w-full font-display uppercase tracking-wide bg-signal text-white px-6 py-3.5 rounded-sm hover:bg-signal/90 transition-colors focus-ring"
                    >
                      Report These Potholes
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
