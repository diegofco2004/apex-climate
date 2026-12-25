const AIR = [
  { d: "M206 362V178H110", floor: "upper", color: "#f2b441" },
  { d: "M206 362V264H110", floor: "lower", color: "#f2b441" },
  { d: "M242 362V178h96", floor: "upper", color: "#f8f4ea" },
  { d: "M242 362V264h96", floor: "lower", color: "#f8f4ea" },
];

// Air leaving each vent: the x and y below the vent, and its color.
const VENTS = [
  { x: 110, y: 214, floor: "upper", color: "#f2b441" },
  { x: 110, y: 300, floor: "lower", color: "#f2b441" },
  { x: 338, y: 214, floor: "upper", color: "#2b6673" },
  { x: 338, y: 300, floor: "lower", color: "#2b6673" },
];

// Cutaway of a home: rust ducts carry warm air, teal ducts carry cool air.
export default function HouseDiagram() {
  return (
    <svg
      viewBox="0 0 520 420"
      role="img"
      aria-label="Cutaway drawing of a two-story house with ducts running from a basement furnace and an outdoor AC unit"
      className="w-full"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M0 340h520v80H0z" fill="#cfc4ac" />
      <path d="M40 160 220 36l180 124" fill="#14263d" stroke="#14263d" strokeWidth="14" />
      <path d="M66 160h308v232H66z" fill="#fffdf8" stroke="#14263d" strokeWidth="6" />
      <path d="M66 246h308M66 332h308M224 160v172" stroke="#14263d" strokeWidth="6" />

      <g fill="none" strokeWidth="13">
        <path d="M206 362V178H110" stroke="#b3411a" />
        <path d="M206 264h-96" stroke="#b3411a" />
        <path d="M242 362V178h96" stroke="#2b6673" />
        <path d="M242 264h96" stroke="#2b6673" />
      </g>
      {/* One pass of air on load. Every path starts at the furnace, so the branches stay in step. */}
      <g fill="none" strokeWidth="9">
        {AIR.map(({ d, floor, color }) => (
          <g key={d} stroke={color}>
            <path className={`air air-trail air-${floor}`} d={d} strokeOpacity="0.5" />
            <path className={`air air-${floor}`} d={d} />
          </g>
        ))}
      </g>
      <g strokeWidth="4" fill="none">
        <path d="M98 194v12M110 194v18M122 194v12M98 280v12M110 280v18M122 280v12" stroke="#b3411a" />
        <path d="M326 194v12M338 194v18M350 194v12M326 280v12M338 280v18M350 280v12" stroke="#2b6673" />
      </g>

      <path d="M196 344h56v46h-56z" fill="#f2b441" stroke="#14263d" strokeWidth="5" />
      <path d="M208 358h32M208 368h32M208 378h32" stroke="#14263d" strokeWidth="4" />

      <g stroke="#14263d" strokeWidth="4">
        <path d="M84 306v26M84 318h36v14" fill="none" />
        <path d="M296 332v-20h46v20" fill="#ebe3d1" />
        <path d="M82 230h52v14H82zM290 222h58v22h-58z" fill="#ebe3d1" />
        <circle cx="180" cy="290" r="9" fill="#f2b441" />
      </g>

      <path d="M252 376h140v-14h28" fill="none" stroke="#2b6673" strokeWidth="6" />
      <path d="M416 290h80v52h-80z" fill="#fffdf8" stroke="#14263d" strokeWidth="6" />
      <circle cx="456" cy="316" r="18" fill="#ebe3d1" stroke="#14263d" strokeWidth="4" />
      <path className="fan" d="M456 302v28M442 316h28" stroke="#2b6673" strokeWidth="5" />
      <path d="M420 342v22" stroke="#2b6673" strokeWidth="6" />

      {/* Drawn last, so the air passes in front of the furniture. */}
      <g fill="none" strokeWidth="4">
        {VENTS.map(({ x, y, floor, color }) => (
          <g key={`${x}-${y}`} stroke={color}>
            {[-14, 0, 14].map((offset) => (
              <path
                key={offset}
                className={`puff puff-${floor}`}
                d={`M${x + offset} ${y}q-5 5 0 10t0 10`}
              />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}
