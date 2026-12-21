import { slots, position } from "./scale";

// Generate a fixed, close-grained walnut veneer once, outside the animation loop.
function veneer() {
  const c = document.createElement("canvas");
  c.width = 840;
  c.height = 1200;
  const ctx = c.getContext("2d");
  const data = ctx.createImageData(c.width, c.height);
  let seed = 81;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const { sin, cos } = Math;
  const fibers = Array.from({ length: 1400 }, () => random() * 20 - 10);
  for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++) {
      const u =
        x + 80 + 21 * sin(y / 185 + x / 105) + 7 * cos(y / 102 + x / 46) + 2 * sin(y / 58 + x / 29);
      const ring = sin(u * 0.19 + 2 * sin(u * 0.067) + 1.7 * cos(y / 197 + u * 0.032));
      const shade =
        12 * sin(u * 0.046) +
        5 * sin(u * 0.41) -
        19 * ring ** 12 +
        fibers[Math.floor(u)] +
        16 * random() -
        8;
      data.data.set(
        [130 + shade, 61 + shade * 0.76, 32 + shade * 0.48, 255],
        (y * c.width + x) * 4,
      );
    }
  ctx.putImageData(data, 0, 0);
  return c.toDataURL();
}
function gradient(id, colors, vertical = false) {
  return `<linearGradient id="${id}" ${vertical ? 'x2="0" y2="1"' : ""}>${colors
    .split(" ")
    .map((s, i, a) => `<stop offset="${i / (a.length - 1)}" stop-color="#${s}"/>`)
    .join("")}</linearGradient>`;
}
function screw(x, y, r) {
  return `<g transform="translate(${x} ${y})"><circle r="${r + 1}" fill="#180f09"/><circle r="${r}" fill="url(#brass)"/><path d="M-${r * 0.78} 0H${r * 0.78}" stroke="#533216" stroke-width="${r * 0.28}" transform="rotate(-36)"/></g>`;
}
export function instrument() {
  return `<defs>
<pattern id="wood" width="420" height="600" patternUnits="userSpaceOnUse"><image href="${veneer()}" width="420" height="600"/></pattern>
${gradient("brass", "573613 b07631 fbe8a3 ffffdf e4b45f ad702d fddc8e 6a4019")}
${gradient("edge", "341306 ca7641 6e270c 331506 511e0a be6531 381204", true)}
${gradient("metal", "201812 997344 fffbdc dbb36c 624320")}
${gradient("face", "100e0c 292620 211f1b 191713 0d0b09")}
${gradient("foot", "100b08 504439 231b14 0f0a07")}
${gradient("bevel", "f3c285 964d22 441d0b 1d0e06", true)}
<linearGradient id="light"><stop stop-color="#ffb16b" stop-opacity=".25"/><stop offset=".22" stop-color="#ffd498" stop-opacity=".08"/><stop offset=".62" stop-color="#290700" stop-opacity=".12"/><stop offset="1" stop-color="#190600" stop-opacity=".63"/></linearGradient>
<path id="case" d="M151 22H269L361 547H59Z"/>
</defs>
<g fill="url(#foot)"><rect x="79" y="566" width="47" height="23" rx="7"/><rect x="294" y="566" width="47" height="23" rx="7"/></g>
<g id="winder" fill="url(#brass)" stroke="#492c12"><title>Bell pattern</title>
<rect x="339" y="493" width="44" height="10" fill="url(#bevel)"/>
<rect x="352" y="486" width="9" height="24" rx="3"/>
<path d="M378 495Q366 474 381 466Q400 463 390 487L386 498L391 512Q398 536 381 530Q367 524 378 501Z" stroke-width="1.5"/>
<rect x="372" y="489" width="16" height="18" rx="4"/>
</g>
<use href="#case" fill="url(#wood)" stroke="#391708" stroke-width="3"/>
<use href="#case" fill="url(#light)"/>
<path d="M154 26L64 545M266 26L356 545" fill="none" stroke="#efb07e" opacity=".54" stroke-width="2"/>
<path d="M162 39H258L331 465H89Z" fill="#331608" stroke="#c27c47" stroke-width="2"/>
<path d="M165 42H255L326 461H94Z" fill="url(#face)" stroke="url(#brass)" stroke-width="2"/>
<path d="M169 47H251L320 456H100Z" fill="none" stroke="#98713c"/>
<g fill="#f5d99a" font-family="Georgia,serif" font-size="14" text-anchor="middle">
${slots
  .map((n, i) => {
    const side = i % 2 ? 1 : -1;
    return `<g transform="translate(210 ${position(n)})"><text x="${side * 26}" y="4.6">${n}</text><path d="M${side * 6} 0h${side * 8}" stroke="#ebc176"/></g>`;
  })
  .join("")}
${["ANDANTE", "MODERATO", "ALLEGRO", "PRESTO"].map((name, i) => `<text transform="translate(${[155, 272, 142, 286][i]} ${238 + i * 49}) rotate(${i % 2 ? -81 : -99})" font-size="9" letter-spacing="1.3" >${name}</text>`).join("")}
</g>
<g fill="url(#edge)" stroke="#41200e">
<rect x="146" y="12" width="128" height="19" rx="5"/>
<rect x="141" y="17" width="138" height="9" rx="3"/>
<rect x="54" y="539" width="312" height="17" rx="4"/>
<rect x="48" y="551" width="324" height="23" rx="5"/>
</g>
<path d="M146 27H274M56 548H364M49 563H371" stroke="url(#brass)" stroke-width="2"/>
<path d="M75 477H345" stroke="#381506" stroke-width="3"/>
<path d="M75 479H345" stroke="#ec9e58" opacity=".5"/>
<g transform="translate(210 509)" stroke="url(#brass)" fill="url(#brass)">
<path d="M-81 0H-26M26 0H81" stroke="#dcad63"/>
<path d="M-20 0Q-9 -4 0 -19Q9 -4 20 0Q9 4 0 19Q-9 4 -20 0M-9 0L0 10L9 0L0 -10Z" fill-rule="evenodd"/>
</g>
${screw(95, 508, 5)}${screw(325, 508, 5)}
<g id="arm" style="filter:drop-shadow(3px 4px 3px #0009)">
<rect x="205" y="38" width="10" height="406" rx="3" fill="url(#metal)" stroke="#38200f"/>
<g id="weight">
<path d="M-21 -17H21L26 -11V11L21 17H-21L-26 11V-11Z" stroke="#492705" fill="url(#brass)"/>
<rect x="-27" y="-12" width="54" height="24" rx="3" fill="url(#brass)" stroke="#835623"/>
<path d="M-25 -10H25M-25 10H25" stroke="#fff8bd"/>
<path d="M-26 0H-13M13 0H26" stroke="#513715" stroke-width="2"/>
${screw(0, 0, 7)}
<rect x="-35" y="-26" width="70" height="52" fill="transparent"/>
</g></g>
<circle cx="210" cy="438" r="19" fill="url(#brass)" stroke="#0e0a06" stroke-width="3"/>
<circle cx="210" cy="438" r="14" fill="url(#face)"/>
${screw(210, 438, 10)}`;
}
