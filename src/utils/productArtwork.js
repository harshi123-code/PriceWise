import generalArt from "../assets/category-art/general.svg";

const typeMatchers = [
  { match: "earbud", label: "Wireless earbuds", kind: "earbuds" },
  { match: "speaker", label: "Portable speaker", kind: "speaker" },
  { match: "air fryer", label: "Air fryer", kind: "air-fryer" },
  { match: "mixer grinder", label: "Mixer grinder", kind: "mixer-grinder" },
  { match: "air purifier", label: "Air purifier", kind: "air-purifier" },
  { match: "induction cooktop", label: "Induction cooktop", kind: "cooktop" },
  { match: "smart band", label: "Fitness band", kind: "fitness-band" },
  { match: "smartphone", label: "Smartphone", kind: "smartphone" },
  { match: "laptop", label: "Laptop", kind: "laptop" },
  { match: "headphone", label: "Headphones", kind: "headphones" },
  { match: "wearable", label: "Smart watch", kind: "smart-watch" },
  { match: "home", label: "Home appliance", kind: "appliance" },
];

function hashString(value) {
  let hash = 2166136261;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function createProductSvg(kind, seed) {
  const hue = (seed * 137) % 360;
  const primary = `hsl(${hue} 46% 39%)`;
  const accent = `hsl(${(hue + 48) % 360} 78% 72%)`;
  const alternate = `hsl(${(hue + 181) % 360} 45% 55%)`;
  const variant = seed % 5;
  const background = ["#f2f6fc", "#f4f7f5", "#f7f4fb", "#f8f6f1"][seed % 4];
  let product = "";

  switch (kind) {
    case "smartphone":
      product = `
        <ellipse cx="320" cy="320" rx="83" ry="12" fill="#72849a" opacity=".18"/>
        <rect x="250" y="34" width="140" height="284" rx="${variant === 1 ? 25 : 31}" fill="#24354c"/>
        <rect x="258" y="42" width="124" height="268" rx="24" fill="${primary}"/>
        <rect x="264" y="50" width="112" height="252" rx="19" fill="#f7faff"/>
        <path d="M264 215 Q320 ${105 + variant * 12} 376 128 V270 Q318 330 264 268Z" fill="${primary}" opacity=".94"/>
        <circle cx="345" cy="102" r="${28 + variant * 4}" fill="${accent}" opacity=".82"/>
        <path d="M264 252 Q318 213 376 245 V276 Q316 318 264 274Z" fill="${alternate}" opacity=".9"/>
        <rect x="297" y="55" width="46" height="8" rx="4" fill="#18283c"/>
        <circle cx="320" cy="287" r="3" fill="#fff" opacity=".7"/>`;
      break;
    case "laptop":
      if (variant === 0) {
        product = `
          <ellipse cx="320" cy="307" rx="198" ry="13" fill="#72849a" opacity=".2"/>
          <rect x="163" y="48" width="314" height="218" rx="17" fill="#29364a"/>
          <rect x="173" y="58" width="294" height="198" rx="10" fill="${primary}"/>
          <path d="M173 215 Q264 96 467 143 V256 H173Z" fill="${accent}" opacity=".9"/>
          <circle cx="335" cy="133" r="57" fill="${alternate}" opacity=".84"/>
          <path d="M133 272h374l34 26c4 4 1 11-5 11H104c-6 0-9-7-5-11Z" fill="#aab7c8"/>
          <path d="M245 276h150l-9 13h-132Z" fill="#8796a9"/>
          <rect x="187" y="275" width="266" height="7" rx="3.5" fill="#738298" opacity=".65"/>`;
      } else if (variant === 1) {
        product = `
          <ellipse cx="320" cy="311" rx="200" ry="13" fill="#72849a" opacity=".2"/>
          <path d="M206 42h246l-18 205H188Z" fill="#29364a"/>
          <path d="M216 53h226l-15 183H201Z" fill="${primary}"/>
          <path d="M201 195 Q310 82 441 133l-15 103H201Z" fill="${accent}" opacity=".88"/>
          <circle cx="355" cy="120" r="43" fill="${alternate}" opacity=".8"/>
          <path d="M188 250h250l73 45H122Z" fill="#aab7c8"/>
          <path d="M220 258h198l34 22H191Z" fill="#74849a"/>
          <path d="m274 284 76 1" stroke="#718097" stroke-width="5" stroke-linecap="round"/>`;
      } else if (variant === 2) {
        product = `
          <ellipse cx="320" cy="312" rx="205" ry="13" fill="#72849a" opacity=".2"/>
          <rect x="150" y="39" width="340" height="224" rx="13" fill="#202c40"/>
          <rect x="161" y="50" width="318" height="201" rx="7" fill="${primary}"/>
          <path d="M161 204 265 102l73 78 51-61 90 81v51H161Z" fill="${alternate}" opacity=".87"/>
          <path d="M161 226 269 153l75 53 73-43 62 47v41H161Z" fill="${accent}" opacity=".86"/>
          <path d="M116 270h408l42 30H77Z" fill="#9eacbf"/>
          <path d="m189 275 264 1m-244 8h224" stroke="${primary}" stroke-width="4" stroke-linecap="round"/>
          <path d="M278 286h86" stroke="#e9eef5" stroke-width="4" stroke-linecap="round"/>`;
      } else if (variant === 3) {
        product = `
          <ellipse cx="320" cy="312" rx="166" ry="13" fill="#72849a" opacity=".2"/>
          <path d="M228 52h184q17 0 17 17v178H211V69q0-17 17-17Z" fill="#29364a"/>
          <rect x="222" y="63" width="196" height="171" rx="9" fill="${primary}"/>
          <path d="M222 182 Q314 81 418 132v102H222Z" fill="${accent}" opacity=".88"/>
          <circle cx="329" cy="123" r="42" fill="${alternate}" opacity=".85"/>
          <path d="m212 251 54-22h115l53 22-24 42H236Z" fill="#aab7c8"/>
          <path d="m277 246 43-20 43 20m-109 13h134m-119 11h104" stroke="#738298" stroke-width="4" stroke-linecap="round"/>`;
      } else {
        product = `
          <ellipse cx="320" cy="311" rx="202" ry="13" fill="#72849a" opacity=".2"/>
          <path d="M174 70q0-19 20-19h252q20 0 20 19v164q0 17-19 17H193q-19 0-19-17Z" fill="#29364a"/>
          <rect x="186" y="63" width="268" height="156" rx="10" fill="${primary}"/>
          <path d="M186 171 Q298 74 454 131v88H186Z" fill="${accent}" opacity=".86"/>
          <circle cx="337" cy="121" r="40" fill="${alternate}" opacity=".82"/>
          <path d="M141 261h358l42 31q5 7-5 10H103q-10-3-5-10Z" fill="#b5c1d0"/>
          <path d="M228 271h185m-166 12h148" stroke="#8796a9" stroke-width="5" stroke-linecap="round"/>`;
      }
      break;
    case "headphones":
      product = `
        <ellipse cx="320" cy="316" rx="128" ry="12" fill="#72849a" opacity=".2"/>
        <path d="M205 204v-30a115 115 0 0 1 230 0v30" stroke="#24354c" stroke-width="26" stroke-linecap="round"/>
        <path d="M205 184v-14a115 115 0 0 1 230 0v14" stroke="${primary}" stroke-width="13" stroke-linecap="round"/>
        <rect x="177" y="177" width="70" height="${variant === 2 ? 110 : 122}" rx="27" fill="#29384d"/>
        <rect x="187" y="187" width="50" height="${variant === 2 ? 90 : 102}" rx="21" fill="${primary}"/>
        <rect x="393" y="177" width="70" height="${variant === 2 ? 110 : 122}" rx="27" fill="#29384d"/>
        <rect x="403" y="187" width="50" height="${variant === 2 ? 90 : 102}" rx="21" fill="${primary}"/>
        <path d="M197 218h30m176 0h30" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>`;
      break;
    case "earbuds":
      product = `
        <ellipse cx="320" cy="309" rx="133" ry="12" fill="#72849a" opacity=".18"/>
        <rect x="186" y="172" width="268" height="124" rx="${variant === 1 ? 48 : 58}" fill="#26364b"/>
        <rect x="195" y="181" width="250" height="105" rx="${variant === 1 ? 42 : 50}" fill="${primary}"/>
        <path d="M196 228 Q318 ${165 + variant * 7} 444 229v41q-123 47-248 0Z" fill="${accent}" opacity=".54"/>
        <path d="M254 73c-22 0-39 18-39 40v28c0 10 8 18 18 18s18-8 18-18v-24c0-5 4-9 9-9s9 4 9 9v49h25v-49c0-24-17-44-40-44Z" fill="#fff" stroke="${primary}" stroke-width="8"/>
        <path d="M357 73c22 0 39 18 39 40v28c0 10-8 18-18 18s-18-8-18-18v-24c0-5-4-9-9-9s-9 4-9 9v49h-25v-49c0-24 17-44 40-44Z" fill="#fff" stroke="${primary}" stroke-width="8"/>
        <circle cx="320" cy="235" r="7" fill="#fff" opacity=".82"/>`;
      break;
    case "smart-watch":
      product = `
        <ellipse cx="320" cy="314" rx="75" ry="12" fill="#72849a" opacity=".2"/>
        <path d="M280 36h80l18 94h-116Z" fill="${primary}"/>
        <path d="M280 230h80l18 94h-116Z" fill="${primary}"/>
        <rect x="235" y="104" width="170" height="154" rx="45" fill="#28364a"/>
        <rect x="246" y="115" width="148" height="132" rx="36" fill="${primary}"/>
        <rect x="257" y="126" width="126" height="110" rx="29" fill="#f8fbff"/>
        <circle cx="320" cy="181" r="${35 + variant * 3}" fill="none" stroke="${accent}" stroke-width="10"/>
        <path d="M320 181v-24m0 24 20 12" stroke="${alternate}" stroke-width="7" stroke-linecap="round"/>
        <circle cx="320" cy="181" r="5" fill="${primary}"/>
        <rect x="406" y="157" width="10" height="41" rx="5" fill="${alternate}"/>`;
      break;
    case "fitness-band":
      product = `
        <ellipse cx="320" cy="312" rx="70" ry="11" fill="#72849a" opacity=".2"/>
        <path d="M289 29h62l29 101h-120ZM289 229h62l29 101h-120Z" fill="${primary}"/>
        <rect x="256" y="103" width="128" height="159" rx="47" fill="#29384d"/>
        <rect x="267" y="114" width="106" height="137" rx="39" fill="${primary}"/>
        <rect x="277" y="127" width="86" height="111" rx="31" fill="#f8fbff"/>
        <path d="M320 207c-18-12-34-22-34-41 0-12 9-20 20-20 7 0 12 4 14 10 3-6 8-10 15-10 11 0 20 8 20 20 0 19-17 30-35 41Z" fill="${accent}"/>
        <circle cx="320" cy="181" r="49" fill="none" stroke="${alternate}" stroke-width="4" opacity=".55"/>`;
      break;
    case "speaker":
      product = `
        <ellipse cx="320" cy="311" rx="114" ry="12" fill="#72849a" opacity=".2"/>
        ${variant % 2 === 0
          ? `<rect x="206" y="75" width="228" height="218" rx="76" fill="#26364b"/>`
          : `<rect x="221" y="64" width="198" height="232" rx="58" fill="#26364b"/>`}
        <rect x="${variant % 2 === 0 ? 216 : 231}" y="84" width="${variant % 2 === 0 ? 208 : 178}" height="198" rx="52" fill="${primary}"/>
        <circle cx="320" cy="183" r="${variant % 2 === 0 ? 57 : 47}" fill="#26364b" opacity=".8"/>
        <circle cx="320" cy="183" r="${variant % 2 === 0 ? 43 : 35}" fill="${accent}"/>
        <circle cx="320" cy="183" r="17" fill="${primary}"/>
        <path d="M260 105v151m20-160v169m20-174v179m40-179v179m20-174v169m20-160v151" stroke="#fff" stroke-opacity=".23" stroke-width="3"/>`;
      break;
    case "air-fryer":
      product = `
        <ellipse cx="320" cy="316" rx="102" ry="12" fill="#72849a" opacity=".2"/>
        <rect x="226" y="38" width="188" height="270" rx="39" fill="#29384d"/>
        <rect x="242" y="53" width="156" height="67" rx="22" fill="${primary}"/>
        <rect x="256" y="68" width="128" height="36" rx="13" fill="#eaf3fa"/>
        <circle cx="279" cy="86" r="5" fill="${accent}"/><circle cx="298" cy="86" r="5" fill="${alternate}"/>
        <rect x="244" y="132" width="152" height="151" rx="25" fill="#1e2d41"/>
        <rect x="256" y="144" width="128" height="120" rx="18" fill="${primary}" opacity=".9"/>
        <path d="M278 274v16q0 11 12 11h56q12 0 12-11v-16" stroke="#b8c5d5" stroke-width="8" stroke-linecap="round"/>`;
      break;
    case "mixer-grinder":
      product = `
        <ellipse cx="320" cy="316" rx="120" ry="12" fill="#72849a" opacity=".2"/>
        <rect x="216" y="195" width="208" height="104" rx="24" fill="#29384d"/>
        <rect x="230" y="208" width="180" height="74" rx="18" fill="${primary}"/>
        <circle cx="320" cy="245" r="${variant === 1 ? 19 : 15}" fill="#e9f1fb"/>
        <path d="M276 191h88l-9-119h-70Z" fill="#f7fbff" fill-opacity=".85" stroke="${primary}" stroke-width="8"/>
        <path d="M270 80h100l-12-22h-76Z" fill="${alternate}"/>
        <path d="M293 168h54" stroke="${accent}" stroke-width="8" stroke-linecap="round"/>
        <path d="M286 117h68m-64 20h60" stroke="#9eafc0" stroke-width="4" stroke-linecap="round"/>`;
      break;
    case "air-purifier":
      product = `
        <ellipse cx="320" cy="316" rx="94" ry="12" fill="#72849a" opacity=".2"/>
        <path d="M259 292 275 70q2-24 26-24h38q24 0 26 24l16 222q1 14-13 14h-96q-14 0-13-14Z" fill="#29384d"/>
        <path d="M275 278 288 79q1-16 17-16h30q16 0 17 16l13 199q1 13-11 13h-68q-12 0-11-13Z" fill="${primary}"/>
        <circle cx="320" cy="92" r="9" fill="${accent}"/>
        <path d="M294 144h52m-55 16h58m-60 16h62m-64 16h66m-68 16h70m-72 16h74" stroke="#fff" stroke-opacity=".64" stroke-width="4" stroke-linecap="round"/>
        <path d="M306 278v-17m14 17v-17m14 17v-17m14 17v-17" stroke="#24364a" stroke-width="4"/>`;
      break;
    case "cooktop":
      product = `
        <ellipse cx="320" cy="312" rx="178" ry="12" fill="#72849a" opacity=".2"/>
        <rect x="139" y="68" width="362" height="232" rx="28" fill="#29384d"/>
        <rect x="151" y="80" width="338" height="208" rx="20" fill="${primary}"/>
        <rect x="166" y="95" width="308" height="166" rx="15" fill="#202c3c"/>
        <circle cx="319" cy="177" r="${72 + variant * 3}" fill="none" stroke="${accent}" stroke-width="8" opacity=".94"/>
        <circle cx="319" cy="177" r="${51 + variant * 3}" fill="none" stroke="#dce8f4" stroke-width="4" opacity=".78"/>
        <circle cx="319" cy="177" r="31" fill="${primary}" opacity=".65"/>
        <path d="M202 274h25m18 0h25m18 0h25m18 0h25m18 0h25" stroke="#eef4fa" stroke-width="5" stroke-linecap="round"/>`;
      break;
    default:
      product = `
        <ellipse cx="320" cy="311" rx="115" ry="12" fill="#72849a" opacity=".2"/>
        <rect x="214" y="81" width="212" height="214" rx="32" fill="#29384d"/>
        <rect x="229" y="96" width="182" height="184" rx="24" fill="${primary}"/>
        <path d="M244 240 Q310 115 396 145v118H244Z" fill="${accent}" opacity=".84"/>
        <circle cx="320" cy="180" r="32" fill="${alternate}" opacity=".8"/>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 350" fill="none">
    <defs>
      <linearGradient id="canvas" x1="20" y1="0" x2="620" y2="350" gradientUnits="userSpaceOnUse">
        <stop stop-color="#fff"/><stop offset="1" stop-color="${background}"/>
      </linearGradient>
      <radialGradient id="glow" cx="0" cy="0" r="1" gradientTransform="matrix(200 0 0 130 320 178)" gradientUnits="userSpaceOnUse">
        <stop stop-color="${accent}" stop-opacity=".26"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="640" height="350" rx="26" fill="url(#canvas)"/>
    <rect width="640" height="350" rx="26" fill="url(#glow)"/>
    <circle cx="${78 + variant * 15}" cy="60" r="24" fill="${accent}" opacity=".12"/>
    <circle cx="${550 - variant * 12}" cy="285" r="42" fill="${primary}" opacity=".08"/>
    ${product}
    <path d="M28 326h584" stroke="#dbe4ef" stroke-opacity=".55"/>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function getProductArtworkInfo(category = "", productName = "", productId = "", brand = "") {
  const searchText = `${category} ${productName}`.toLowerCase();
  const artwork = typeMatchers.find(({ match }) => searchText.includes(match)) || {
    label: "Product",
    kind: "product",
  };
  const idNumber = Number(String(productId).match(/\d+/)?.[0]);
  const seed = Number.isFinite(idNumber) && idNumber > 0
    ? idNumber
    : hashString(`${productId}|${brand}|${productName}|${category}`);

  return {
    image: createProductSvg(artwork.kind, seed),
    fallback: generalArt,
    altText: `Original ${artwork.label.toLowerCase()} sample illustration${productId ? ` for ${productId}` : ""}; not an exact product photo`,
    caption: `Original ${artwork.label.toLowerCase()} illustration · sample model`,
  };
}
