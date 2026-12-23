/*
  Technical line drawing of a CNC-machined chainring (original artwork,
  generated in code). Used as the hero visual until FWF photography exists.
  Labels are descriptive only — no dimensions are claimed.
*/
const C = 300;
const TEETH = 34;
const R_TIP = 232;
const R_ROOT = 214;

function teethPath() {
  const pts = [];
  const steps = TEETH * 4;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const r = i % 4 === 1 || i % 4 === 2 ? R_TIP : R_ROOT;
    pts.push(`${(C + Math.cos(a) * r).toFixed(1)},${(C + Math.sin(a) * r).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

/* Lightening pocket between two angles (annular sector with rounded feel) */
function pocket(a0, a1, r0 = 158, r1 = 196) {
  const p = (a, r) => `${(C + Math.cos(a) * r).toFixed(1)},${(C + Math.sin(a) * r).toFixed(1)}`;
  return `M${p(a0, r0)} L${p(a0, r1)} A${r1},${r1} 0 0 1 ${p(a1, r1)} L${p(a1, r0)} A${r0},${r0} 0 0 0 ${p(a0, r0)}Z`;
}

const deg = (d) => (d * Math.PI) / 180;
const TEETH_PATH = teethPath();
const POCKETS = [0, 90, 180, 270].map((s) => pocket(deg(s + 16), deg(s + 74)));
const BOLTS = [45, 135, 225, 315].map((d) => [C + Math.cos(deg(d)) * 128, C + Math.sin(deg(d)) * 128]);

function ChainringBlueprint({ className = "" }) {
  return (
    <svg className={`mfg-chainring ${className}`} viewBox="0 0 600 600" role="img" aria-label="Technical drawing of a machined chainring">
      {/* construction lines */}
      <g className="mfg-cr-construct">
        <line x1="20" y1={C} x2="580" y2={C} />
        <line x1={C} y1="20" x2={C} y2="580" />
        <circle cx={C} cy={C} r="128" />
        <circle cx={C} cy={C} r="250" />
      </g>

      {/* the part — rotates slowly */}
      <g className="mfg-cr-part">
        <path d={TEETH_PATH} className="mfg-cr-outline" />
        <circle cx={C} cy={C} r="205" className="mfg-cr-thin" />
        {POCKETS.map((d, i) => (
          <path key={i} d={d} className="mfg-cr-outline" />
        ))}
        <circle cx={C} cy={C} r="62" className="mfg-cr-outline" />
        <circle cx={C} cy={C} r="48" className="mfg-cr-thin" />
        {BOLTS.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="11" className="mfg-cr-outline" />
            <circle cx={x} cy={y} r="5" className="mfg-cr-thin" />
          </g>
        ))}
        <path d={`M${C},${C - R_TIP} A${R_TIP},${R_TIP} 0 0 1 ${C + R_TIP * Math.sin(deg(40))},${C - R_TIP * Math.cos(deg(40))}`} className="mfg-cr-accent" />
      </g>

      {/* annotations */}
      <g className="mfg-cr-notes">
        <line x1={C + 150} y1={C - 175} x2="520" y2="70" />
        <line x1="520" y1="70" x2="585" y2="70" />
        <text x="585" y="62" textAnchor="end">34T · NARROW-WIDE</text>
        <line x1={BOLTS[2][0]} y1={BOLTS[2][1]} x2="70" y2="140" />
        <line x1="70" y1="140" x2="15" y2="140" />
        <text x="15" y="132">BOLT CIRCLE</text>
        <line x1={C - 40} y1={C + 40} x2="110" y2="520" />
        <line x1="110" y1="520" x2="15" y2="520" />
        <text x="15" y="512">MACHINED POCKETS</text>
        <text x="585" y="585" textAnchor="end" className="mfg-cr-ref">FWF · DWG-CR-01</text>
      </g>
    </svg>
  );
}

export default ChainringBlueprint;
