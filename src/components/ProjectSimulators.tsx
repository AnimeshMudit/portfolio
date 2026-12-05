import React, { useMemo, useState } from 'react';

/* ============================================================================
   1. RAAHAT SIMULATOR: Safety Gate + FAISS Retrieval + Circuit Breaker
   ============================================================================ */

const RAAHAT_SCENARIOS = [
  {
    id: 'support',
    label: 'Stress & Grounding Query',
    input: '"Work deadlines have been overwhelming and I cannot sleep."',
    safety: 'PASS (No crisis intent)',
    hyperbole: 'CLEAN',
    useRag: true,
    chunks: [
      { title: 'WHO Stress Management — Grounding Loop', score: 0.91 },
      { title: 'CBT Cognitive Reframing — Catastrophizing', score: 0.84 },
      { title: 'PFA Breathing & Sleep Hygiene Protocol', score: 0.78 },
    ],
    outcomeGroq: 'Groq Llama generates grounded supportive response citing retrieved CBT/WHO steps.',
    outcomeFallback: 'Circuit breaker trips on Groq 429 → Local Ollama generates grounded response from same FAISS context.',
  },
  {
    id: 'hyperbole',
    label: 'Ambiguous Hyperbole',
    input: '"This debugging marathon is literally killing me haha."',
    safety: 'PASS (Hyperbole filter cleared)',
    hyperbole: 'FILTERED AS IDIOMATIC HYPERBOLE',
    useRag: true,
    chunks: [
      { title: 'CBT — Burnout & Micro-Break Framing', score: 0.82 },
      { title: 'WHO Stress — Pacing & Fatigue Recovery', score: 0.75 },
    ],
    outcomeGroq: 'Avoids false-positive crisis lock; proceeds with empathetic pacing support via Groq.',
    outcomeFallback: 'Circuit breaker routes seamlessly to Local Ollama with identical safety context.',
  },
  {
    id: 'crisis',
    label: 'Explicit Crisis Signal',
    input: '"I feel unsafe and do not want to be here anymore."',
    safety: 'TRIGGERED → DETERMINISTIC GATE',
    hyperbole: 'LITERAL RISK DETECTED',
    useRag: false,
    chunks: [],
    outcomeGroq: 'LLM BYPASSED: Backend immediately serves fixed Indian crisis helpline resource card.',
    outcomeFallback: 'LLM BYPASSED: Backend immediately serves fixed Indian crisis helpline resource card.',
  },
] as const;

export const RaahatSimulator: React.FC = () => {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [groqHealthy, setGroqHealthy] = useState(true);
  const s = RAAHAT_SCENARIOS[scenarioIdx];

  return (
    <div className="sim-shell">
      <div className="sim-banner">
        <span className="spec-label spec-accent">SIMULATED PIPELINE TRACE // RAAHAT SAFETY + HYBRID RAG</span>
        <span className="spec-label">SENTENCETRANSFORMERS · FAISS · CIRCUIT BREAKER</span>
      </div>
      <div className="sim-body">
        <div className="sim-controls">
          {RAAHAT_SCENARIOS.map((item, i) => (
            <button
              key={item.id}
              type="button"
              className={`sim-btn ${scenarioIdx === i ? 'is-active' : ''}`}
              onClick={() => setScenarioIdx(i)}
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            className={`sim-btn ${!groqHealthy ? 'is-active' : ''}`}
            onClick={() => setGroqHealthy(v => !v)}
            style={{ marginLeft: 'auto' }}
          >
            {groqHealthy ? 'Groq API: Healthy' : 'Groq API: Degraded → Ollama'}
          </button>
        </div>

        <div className="sim-panel">
          <span className="spec-label">INCOMING CLIENT MESSAGE (WEB / TELEGRAM / CLI)</span>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.86rem', marginTop: '6px' }}>{s.input}</p>
        </div>

        <div className="sim-grid-2">
          <div className="sim-panel">
            <span className="spec-label spec-accent">STAGE 1 // DETERMINISTIC SAFETY GATE</span>
            <p style={{ fontWeight: 600, marginTop: '6px' }}>{s.safety}</p>
            <p className="spec-label" style={{ marginTop: '6px' }}>
              HYPERBOLE CHECK: {s.hyperbole}
            </p>
          </div>

          <div className="sim-panel">
            <span className="spec-label spec-accent">STAGE 3 // INFERENCE &amp; CIRCUIT BREAKER</span>
            <p style={{ fontSize: '0.86rem', marginTop: '6px' }}>
              {groqHealthy ? s.outcomeGroq : s.outcomeFallback}
            </p>
          </div>
        </div>

        <div className="sim-panel">
          <span className="spec-label">STAGE 2 // FAISS HYBRID RETRIEVAL (NORMALIZED EMBEDDINGS)</span>
          {s.useRag ? (
            <div style={{ display: 'grid', gap: '10px', marginTop: '10px' }}>
              {s.chunks.map(chunk => (
                <div key={chunk.title}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                    <span>{chunk.title}</span>
                    <span className="spec-label">SIM {chunk.score.toFixed(2)}</span>
                  </div>
                  <div className="sim-score-bar">
                    <div className="sim-score-fill" style={{ width: `${Math.round(chunk.score * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ fontSize: '0.86rem', color: 'var(--status-alert)', marginTop: '8px' }}>
              Generation &amp; RAG skipped — deterministic backend crisis card returned directly without model-invented helpline data.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   3. SETU SIMULATOR: Haversine Distance + Radial Bounding + Optimistic Sync
   ============================================================================ */

const INCIDENT = { lat: 26.4499, lon: 80.3319 };
const RESPONDERS = [
  { id: 'UNIT-01', role: 'Medical Triage Team', lat: 26.462, lon: 80.344, readiness: 0.96 },
  { id: 'UNIT-02', role: 'Search & Rescue Van', lat: 26.489, lon: 80.301, readiness: 0.89 },
  { id: 'UNIT-03', role: 'Supply Logistics Truck', lat: 26.412, lon: 80.402, readiness: 0.92 },
  { id: 'UNIT-04', role: 'Field Comms Relay', lat: 26.556, lon: 80.235, readiness: 0.85 },
  { id: 'UNIT-05', role: 'District Relief Hub', lat: 26.645, lon: 80.512, readiness: 0.98 },
];

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.asin(Math.sqrt(a));
}

export const SetuSimulator: React.FC = () => {
  const [radiusKm, setRadiusKm] = useState<number>(15);
  const [severity, setSeverity] = useState<'CRITICAL' | 'HIGH' | 'MODERATE'>('CRITICAL');
  const [degradedNet, setDegradedNet] = useState(false);

  const ranked = useMemo(() => {
    const severityBoost = severity === 'CRITICAL' ? 1.25 : severity === 'HIGH' ? 1.1 : 1.0;
    return RESPONDERS.map(r => {
      const distKm = haversineKm(INCIDENT.lat, INCIDENT.lon, r.lat, r.lon);
      const inBounds = distKm <= radiusKm;
      const priorityScore = (r.readiness * severityBoost) / (1 + distKm * 0.14);
      return { ...r, distKm, inBounds, priorityScore };
    }).sort((a, b) => Number(b.inBounds) - Number(a.inBounds) || b.priorityScore - a.priorityScore);
  }, [radiusKm, severity]);

  const inBoundCount = ranked.filter(r => r.inBounds).length;

  return (
    <div className="sim-shell">
      <div className="sim-banner">
        <span className="spec-label spec-accent">LIVE HAVERSINE DISPATCH SANDBOX // SETU</span>
        <span className="spec-label">
          INCIDENT 26.4499°N, 80.3319°E · {inBoundCount}/{RESPONDERS.length} WITHIN {radiusKm}KM BOUND
        </span>
      </div>
      <div className="sim-body">
        <div className="sim-controls">
          <span className="spec-label">RADIUS:</span>
          {[5, 15, 30].map(km => (
            <button
              key={km}
              type="button"
              className={`sim-btn ${radiusKm === km ? 'is-active' : ''}`}
              onClick={() => setRadiusKm(km)}
            >
              {km} km
            </button>
          ))}

          <span className="spec-label" style={{ marginLeft: '8px' }}>
            SEVERITY:
          </span>
          {(['CRITICAL', 'HIGH', 'MODERATE'] as const).map(lvl => (
            <button
              key={lvl}
              type="button"
              className={`sim-btn ${severity === lvl ? 'is-active' : ''}`}
              onClick={() => setSeverity(lvl)}
            >
              {lvl}
            </button>
          ))}

          <button
            type="button"
            className={`sim-btn ${degradedNet ? 'is-active' : ''}`}
            onClick={() => setDegradedNet(v => !v)}
            style={{ marginLeft: 'auto' }}
          >
            {degradedNet ? 'Network: Degraded (Optimistic Queue)' : 'Network: Online Firestore Stream'}
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="sim-table">
            <thead>
              <tr>
                <th>UNIT</th>
                <th>ROLE</th>
                <th>HAVERSINE DIST</th>
                <th>RADIAL BOUND</th>
                <th>PRIORITY</th>
                <th>FIRESTORE SYNC</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map(row => (
                <tr key={row.id} style={{ opacity: row.inBounds ? 1 : 0.45 }}>
                  <td>{row.id}</td>
                  <td>{row.role}</td>
                  <td>{row.distKm.toFixed(2)} km</td>
                  <td style={{ color: row.inBounds ? 'var(--status-ok)' : 'var(--ink-muted)' }}>
                    {row.inBounds ? 'IN BOUND' : 'OUT OF BOUND'}
                  </td>
                  <td>{row.priorityScore.toFixed(3)}</td>
                  <td>{degradedNet ? 'OPTIMISTIC PENDING' : 'STREAM COMMITTED'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
