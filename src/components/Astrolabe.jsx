// Brass sighting rings around the pilot. One set of engraved marks repeats
// at each of the twelve divisions of the star chart.
export default function Astrolabe() {
  return (
    <svg className="orbit-lines" viewBox="0 0 600 600" fill="none">
      <defs>
        <linearGradient id="brass" x1="0" y1="0" x2=".95" y2=".24">
          <stop stopColor="#dfb780" stopOpacity=".2" />
          <stop offset=".38" stopColor="#efd6a8" stopOpacity=".85" />
          <stop offset=".7" stopColor="#cda466" stopOpacity=".38" />
          <stop offset="1" stopColor="#e3c08f" stopOpacity=".72" />
        </linearGradient>
        <path id="flare" d="M0-13Q1-1 10 0Q1 1 0 13Q-1 1-10 0Q-1-1 0-13" />
        <g id="division" stroke="currentColor" strokeWidth="1">
          <path d="M300 43v-9m0 1 5-7-5-7-5 7 5 7M300 21V9" />
          {[1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              transform={`rotate(${i * 5} 300 300)`}
              d={i === 3 ? "M300 27v11" : "M300 27v5"}
            />
          ))}
        </g>
      </defs>
      <g className="dial" opacity=".63">
        <circle cx="300" cy="300" r="274" stroke="url(#brass)" />
        <circle
          cx="300"
          cy="300"
          r="258"
          stroke="url(#brass)"
          strokeWidth=".75"
        />
        {Array.from({ length: 12 }, (_, i) => (
          <use
            href="#division"
            key={i}
            transform={`rotate(${30 * i} 300 300)`}
          />
        ))}
      </g>
      <g transform="rotate(-25 300 300)" stroke="url(#brass)">
        <ellipse cx="300" cy="300" rx="325" ry="134" />
        <ellipse
          cx="300"
          cy="300"
          rx="338"
          ry="142"
          strokeDasharray="1 8"
          strokeWidth="1.5"
        />
      </g>
      <g fill="#efd09a" className="flares">
        <use href="#flare" transform="translate(99 190) scale(1.1)" />
        <use href="#flare" transform="translate(520 336) scale(.93)" />
        <use href="#flare" transform="translate(477 447) scale(.56)" />
        <use href="#flare" transform="translate(156 467) scale(.88)" />
        <use href="#flare" transform="translate(499 136) scale(.64)" />
      </g>
    </svg>
  );
}
