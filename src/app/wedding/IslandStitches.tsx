import burda from "../../../public/wedding/hero/pina-burda.webp";
import { vineChart, vineRise, vineStep } from "./burdaVines";

// Blossom centers on the 960 × 224 hem, with optional sizes for shorter stems.
const blossoms = [
  [26, 97], [43, 152], [112, 94], [115, 119], [141, 24, .78], [147, 85, .8],
  [146, 136], [155, 180], [164, 113], [183, 30, .8], [188, 157, .9], [205, 131, .88],
  [209, 49, .8], [218, 149, .9], [241, 53], [243, 74], [275, 53], [306, 78],
  [456, 127, .8], [486, 180], [488, 157], [500, 46], [508, 72], [540, 52],
  [544, 95], [568, 70],
  [651, 95], [678, 78], [686, 104], [703, 141], [709, 85], [732, 104],
  [741, 24, .82], [791, 61, .88], [799, 132], [803, 187], [821, 48], [822, 74],
  [830, 139, .9], [858, 153, .88], [886, 166, .86], [894, 116], [920, 148], [929, 57],
];

// Counted cross-stitch charts. Each x is one crossing of the ivory thread.
const charts = {
  vines: vineChart(blossoms),
  floret: [
    "...x...",
    "..xxx..",
    "xx.x.xx",
    "xxx.xxx",
    ".xx.xx.",
    ".xxxxx.",
    "..x.x..",
  ],
  rose: [
    "....xxx..xxxx...",
    "..xxx..xxxxxxx..",
    ".xxx....xxxxxxx.",
    ".xx..xx....x..x.",
    ".x..xxxxxx...xx.",
    "...xxx..xxx..xxx",
    "xx.xx....xx..xxx",
    "xx.x..xxxxx..xxx",
    "xx....xxxxx..xxx",
    "xxx..xxxxx..xxx.",
    "xxx.........xxx.",
    ".xxx..xxxxx.xx..",
    "..x..xxxxxxx....",
    "....xxxxxxx.....",
    "......xxx.......",
  ],
  bud: [
    ".......x..",
    "xxx...xx..",
    ".xxx.xxxx.",
    ".xxxx.xxxx",
    "..xx.xx.xx",
    "....xxx.x.",
    "...x.xxx..",
    "..x.xxxxx.",
    ".........x",
  ],
  leaf: [
    "xx.....",
    "xxxx...",
    "xx.xxx.",
    ".xx.xxx",
    ".xxx.xx",
    "..xxxxx",
    "....xxx",
    ".......x",
  ],
  smallLeaf: [
    "xx....",
    "xxxx..",
    ".xx.x.",
    ".x.xxx",
    "..xxxx",
    "...xxx",
  ],
  branches: [
    "............x.",
    ".............x",
    ".............x",
    "..x.........x.",
    ".x.........x..",
    "x...........x.",
    "x............x",
    ".x............",
    "..x...........",
  ],
  tendril: [
    "..xxxx.....",
    ".x....x....",
    "x......x...",
    "........x..",
    ".........xx",
  ],
  stem: [
    ".....xxxx",
    "....xxx..",
    "...xxx...",
    "..x......",
    ".x.......",
    "..x......",
    "...x.....",
    "....x....",
    "....x....",
    "....x....",
    "....x....",
    "...x.....",
    "...x.....",
    "..x......",
    ".x.......",
  ],
};

function stitchPath(rows: string[]) {
  return rows.map((row, y) => Array.from(row, (cell, x) =>
    cell === "x" ? `M${x * 10} ${y * 10}l10 10m0-10l-10 10` : ""
  ).join("")).join("");
}

// One diagonal is √(10² + 10²) units. Dot its endpoints like needle holes.
const needleMarks = `.01 ${Math.hypot(10, 10) - .01}`;

// Prepare the paths once, independently of menu and scroll updates.
const patterns = Object.entries(charts).map(([name, rows]) => ({
  name,
  path: stitchPath(rows),
  fine: name === "floret" || name === "vines",
}));

function StitchPatterns() {
  return (
    <svg width="0" height="0">
      <defs>
        {patterns.map(({ name, path, fine }) => (
          <g key={name} id={`thread-${name}`} fill="none" strokeLinecap="round">
            <path id={`crosses-${name}`} d={path} />
            <use href={`#crosses-${name}`} stroke="#805322" strokeOpacity={fine ? .18 : .55} strokeWidth="4" y="1" />
            <use href={`#crosses-${name}`} stroke="#fff4d4" strokeWidth={fine ? 4.6 : 3.4} />
            <use href={`#crosses-${name}`} stroke="#fffef7" strokeWidth="2.1" y="-.5" />
            <use
              href={`#crosses-${name}`}
              stroke="#674015"
              strokeOpacity={fine ? .12 : name === "rose" ? .16 : .36}
              strokeWidth={name === "rose" ? 2.6 : 3.4}
              strokeDasharray={needleMarks}
            />
          </g>
        ))}
        <g id="thread-sprig">
          <use href="#thread-bud" />
          <use href="#thread-stem" x="80" y="40" />
          <use href="#thread-smallLeaf" x="50" y="110" />
          <use href="#thread-smallLeaf" transform="translate(190 80) scale(-1 1)" />
        </g>
        <g id="thread-bloom">
          <use href="#thread-rose" x="20" y="30" />
          <use href="#thread-smallLeaf" />
          <use href="#thread-smallLeaf" x="150" y="150" />
        </g>
        <g id="thread-bouquet">
          <use href="#thread-sprig" x="200" />
          <use href="#thread-bud" transform="translate(480 110) scale(-1 1)" />
          <use href="#thread-leaf" y="80" />
          <use href="#thread-leaf" transform="translate(160 80) scale(-1 1)" />
          <use href="#thread-smallLeaf" transform="translate(20 220) scale(1 -1)" />
          <use href="#thread-rose" x="100" y="140" />
          <use href="#thread-rose" transform="translate(440 200) scale(-1 1)" />
          <use href="#thread-rose" transform="translate(50 450) scale(1 -1)" />
          <use href="#thread-tendril" x="180" y="300" />
          <use href="#thread-smallLeaf" y="250" />
          <use href="#thread-smallLeaf" transform="translate(50 510) scale(1 -1)" />
          <use href="#thread-leaf" transform="translate(220 420) scale(1 -1)" />
          <use href="#thread-branches" x="310" y="300" />
          <use href="#thread-leaf" x="340" y="390" />
          <use href="#thread-leaf" x="450" y="370" />
          <use href="#thread-leaf" transform="translate(510 220) scale(-1 1)" />
        </g>
      </defs>
    </svg>
  );
}

export function Burda() {
  return (
    <svg className="burda" aria-hidden="true">
      <defs>
        <filter id="burda-threads" colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncR type="linear" slope="1.06" />
            <feFuncG type="linear" slope="1.06" />
            <feFuncB type="linear" slope="1.06" />
            <feFuncA type="linear" slope="1.8" intercept="-0.8" />
          </feComponentTransfer>
          <feDropShadow dx="0" dy=".8" stdDeviation="1 .8" floodColor="#633807" floodOpacity=".33" />
        </filter>
        {/* Keep the satin-stitched scallops and the three groups of eyelets. */}
        <clipPath id="burda-edge">
          <path d="M0 135 L48 140 65 155 100 171 114 161 133 175 154 191 185 165 218 178 237 150 269 153 296 156 318 140 326 141 336 155
            356 152 382 152 400 172 433 169 465 182 486 193 511 166 533 177 572 153 610 143 640 142
            686 152 703 155 717 173 760 164 778 185 794 196 820 198 839 162 862 175 894 158 908 157 953 140 960 137
            V224 H0 Z" />
        </clipPath>
        {/* Compensate for the compressed width of the hem so each X stays square. */}
        <g id="burda-flower" transform="scale(.4 .276)">
          <use href="#thread-floret" x="-35" y="-35" />
        </g>
        <g id="burda-tile">
          <image href={burda.src} width="960" height="224"
            clipPath="url(#burda-edge)" filter="url(#burda-threads)" />
          <use href="#thread-vines" transform={`scale(${vineStep / 10} ${vineRise / 10})`} />
          {blossoms.map(([x, y, size = 1]) => (
            <use key={`${x}-${y}`} href="#burda-flower" transform={`translate(${x} ${y}) scale(${size})`} />
          ))}
        </g>
        {/* Center the repeat on the same scallop as the piña fabric mask. */}
        <pattern id="burda-repeat" patternUnits="userSpaceOnUse" x="50%"
          width={`${2144 / 724}em`} height="1em" viewBox="0 0 960 224" preserveAspectRatio="none">
          <use href="#burda-tile" x="-480" />
          <use href="#burda-tile" x="480" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#burda-repeat)" />
    </svg>
  );
}

const sizes = { bouquet: 530, bloom: 210, sprig: 190, bud: 100 };

export default function IslandStitches() {
  return (
    <div className="island-stitches" aria-hidden="true">
      <StitchPatterns />
      {["left", "right"].map(side => (
        <div key={side} className={`flowers-${side}`}>
          {Object.entries(sizes).map(([name, size]) => (
            <svg key={name} className={name} viewBox={`-5 -5 ${size + 10} ${size + 10}`}>
              <use href={`#thread-${name}`} />
            </svg>
          ))}
        </div>
      ))}
    </div>
  );
}
