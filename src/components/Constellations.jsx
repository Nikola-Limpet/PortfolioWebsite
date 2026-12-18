import {
  FiArrowUpRight,
  FiCode,
  FiDatabase,
  FiUploadCloud,
} from "react-icons/fi";

// Each constellation: stars in a 360x260 field, edges as index pairs. Every
// figure is a closed ring drawn around its own label, so the words sit inside
// the constellation they name. `bright` stars get a four-point flare.
const ring = (n) => Array.from({ length: n }, (_, i) => [i, (i + 1) % n]);
const groups = [
  {
    id: "interfaces",
    title: "Interfaces",
    tools: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
    Icon: FiCode,
    // An open browser frame.
    stars: [
      [22, 42],
      [118, 18],
      [242, 26],
      [338, 46],
      [346, 150],
      [320, 236],
      [196, 248],
      [72, 234],
      [14, 140],
    ],
    bright: [1, 4, 6],
    edges: ring(9),
  },
  {
    id: "systems",
    title: "Systems",
    tools: ["Node.js", "NestJS", "PostgreSQL", "MongoDB"],
    Icon: FiDatabase,
    // A stacked data store: a ring with a waist line.
    stars: [
      [34, 56],
      [112, 22],
      [204, 36],
      [302, 18],
      [342, 112],
      [302, 214],
      [212, 244],
      [118, 226],
      [32, 194],
      [14, 120],
    ],
    bright: [0, 3, 6],
    edges: ring(10),
  },
  {
    id: "infrastructure",
    title: "Infrastructure",
    tools: ["AWS", "Docker", "CI/CD", "Vercel"],
    Icon: FiUploadCloud,
    // A cloud crown.
    stars: [
      [20, 194],
      [28, 112],
      [88, 56],
      [170, 16],
      [252, 46],
      [324, 92],
      [346, 182],
      [282, 244],
      [162, 250],
      [62, 238],
    ],
    bright: [3, 6, 0],
    edges: ring(10),
  },
];

function Flare({ x, y }) {
  return (
    <path
      className="star-flare"
      d={`M${x} ${y - 9}L${x + 1.6} ${y - 1.6}L${x + 9} ${y}L${x + 1.6} ${y + 1.6}L${x} ${y + 9}L${x - 1.6} ${y + 1.6}L${x - 9} ${y}L${x - 1.6} ${y - 1.6}Z`}
    />
  );
}

export default function Constellations({ credential }) {
  return (
    <div className="constellations" id="skills">
      <h3 className="constellations-title">Technical toolkit</h3>
      <ul className="constellation-list">
        {groups.map(
          ({ id, title, tools, Icon, stars, bright, edges }, index) => (
            <li
              className={`constellation constellation-${id}`}
              key={id}
              data-reveal="0.5"
            >
              <svg
                className="constellation-figure"
                viewBox="0 0 360 260"
                aria-hidden="true"
                focusable="false"
              >
                {edges.map(([a, b]) => (
                  <line
                    key={`${a}-${b}`}
                    className="constellation-line"
                    x1={stars[a][0]}
                    y1={stars[a][1]}
                    x2={stars[b][0]}
                    y2={stars[b][1]}
                    pathLength="1"
                  />
                ))}
                {stars.map(([x, y], i) =>
                  bright.includes(i) ? (
                    <g
                      key={i}
                      className="star"
                      style={{ "--twinkle": `${(i * 0.7 + index) % 3}s` }}
                    >
                      <circle cx={x} cy={y} r="7" className="star-halo" />
                      <Flare x={x} y={y} />
                    </g>
                  ) : (
                    <circle
                      key={i}
                      className="star star-small"
                      cx={x}
                      cy={y}
                      r="2.4"
                      style={{ "--twinkle": `${(i * 0.9 + index) % 3}s` }}
                    />
                  ),
                )}
              </svg>
              <div className="constellation-label">
                <Icon aria-hidden="true" />
                <h4>{title}</h4>
                <p>{tools.join(", ")}</p>
                {id === "infrastructure" && credential && (
                  <a
                    className="credential-star"
                    href={credential.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <svg viewBox="-10 -10 20 20" aria-hidden="true">
                      <Flare x={0} y={0} />
                    </svg>
                    <span>
                      {credential.name} <FiArrowUpRight aria-hidden="true" />
                    </span>
                  </a>
                )}
              </div>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
