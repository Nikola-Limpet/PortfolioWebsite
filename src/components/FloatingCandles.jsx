// Position the candles in the empty space above the library copy.
// Each group has its own scroll depth. Wax and flame move independently.
const groups = [
  {
    depth: -0.12,
    candles: [
      [5, 22, 0.52],
      [20, 71, 0.36],
      [28, 41, 0.52],
      [64, 86, 0.44],
      [76, 34, 0.47],
      [96, 78, 0.52],
    ],
  },
  {
    depth: 0.22,
    candles: [
      [12, 50, 0.92],
      [24, 15, 0.69],
      [58, 52, 0.66],
      [71, 119, 0.87],
      [90, 40, 1],
    ],
  },
];

export default function FloatingCandles() {
  return (
    <div className="candles" aria-hidden="true">
      {groups.map(({ depth, candles }) => (
        <div key={depth} data-depth={depth} data-max="22" data-max-narrow="7">
          {candles.map(([x, y, size]) => (
            <i
              key={x}
              style={{
                left: x + "%",
                top: y + "%",
                "--size": size,
                "--delay": -x * 0.37 + "s",
              }}
            >
              <span />
            </i>
          ))}
        </div>
      ))}
    </div>
  );
}
