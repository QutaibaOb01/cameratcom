// Line icons (24×24, stroke = currentColor) and product illustrations for the demo catalog.
const P = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  bag: '<path d="M5.5 7.5h13l1 12.5h-15l1-12.5Z"/><path d="M9 7.5a3 3 0 0 1 6 0"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  moon: '<path d="M20 14.6A8.2 8.2 0 1 1 9.4 4a6.6 6.6 0 0 0 10.6 10.6Z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l.9 12.5h9.2l.9-12.5M10 11v5M14 11v5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13 7 4 4"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  chevl: '<path d="m15 6-6 6 6 6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  back: '<path d="M19 12H5m6-6-6 6 6 6"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  chat: '<path d="M20.5 11.6a8.4 8.4 0 0 1-12.3 7.4L3.5 20.5l1.5-4.4a8.4 8.4 0 1 1 15.5-4.5Z"/><path d="M8.6 11.7h.01M12.1 11.7h.01M15.6 11.7h.01" stroke-width="2.6"/>',
  phone: '<path d="M5 3.5h3.5l1.8 4.6-2.3 1.4a11 11 0 0 0 6.5 6.5l1.4-2.3 4.6 1.8V19a2 2 0 0 1-2.1 2A16.5 16.5 0 0 1 3 5.6a2 2 0 0 1 2-2.1Z"/>',
  pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  truck: '<path d="M2.5 6h11.5v10H2.5zM14 9.5h4l3 3V16h-7"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="17.5" cy="17.5" r="2"/>',
  shield: '<path d="M12 3 5 6v5.8c0 4.4 2.9 7.4 7 9.2 4.1-1.8 7-4.8 7-9.2V6l-7-3Z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14h3.5v6H5.5A1.5 1.5 0 0 1 4 18.5V14ZM20 14h-3.5v6h2a1.5 1.5 0 0 0 1.5-1.5V14Z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="m3 3 18 18M10.5 5.6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-3 3.9M6.6 6.7C4 8.4 2.5 12 2.5 12S6 18.5 12 18.5c1.9 0 3.6-.6 5-1.5"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  logout: '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 8l-4 4 4 4M6 12h10"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9.5 9"/>',
  upload: '<path d="M12 16V4.5m-5 5 5-5 5 5M4 19.5h16"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  box: '<path d="M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4v-9Z"/><path d="M3.5 7.5 12 11.5l8.5-4M12 11.5v9"/>',
  folder: '<path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h4.2l2 2h8.8A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-11Z"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.2 14.2A6.5 6.5 0 0 1 21.5 20"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  store: '<path d="M4 9.5 5.5 4h13L20 9.5M4.5 10v10h15V10"/><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M10 20v-5h4v5"/>',
  tag: '<path d="M3.5 12V4h8l9 9-8 8-9-9Z"/><circle cx="7.8" cy="8.2" r="1.4"/>',
  // category icons
  camera: '<path d="M3 8.5A2 2 0 0 1 5 6.5h2.6L9.2 4h5.6l1.6 2.5H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8.5Z"/><circle cx="12" cy="13" r="3.8"/>',
  lens: '<rect x="6" y="3.5" width="12" height="17" rx="1.6"/><path d="M6 8.5h12M6 11.5h12M6 16.5h12"/>',
  light: '<rect x="4.5" y="3" width="15" height="10" rx="1.6"/><path d="M8 6.2h.01M12 6.2h.01M16 6.2h.01M8 9.8h.01M12 9.8h.01M16 9.8h.01" stroke-width="2.4"/><path d="M12 13v8M8.5 21h7"/>',
  mic: '<rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>',
  tripod: '<rect x="8" y="3" width="8" height="4" rx="1"/><path d="M12 7v5M12 12l-6 9M12 12l6 9M12 12v9"/>',
  gimbal: '<rect x="10" y="3" width="10" height="6" rx="1.3"/><path d="M13 9v2.5H8V15M8 15v6M6 21h4"/><circle cx="8" cy="15" r="1.6"/>',
  drone: '<rect x="9" y="10" width="6" height="4" rx="1.5"/><path d="M9 11 6 8M15 11l3-3M9 13l-3 3M15 13l3 3M2.5 7.5h7M14.5 7.5h7M2.5 16.5h7M14.5 16.5h7"/>',
  rig: '<rect x="4" y="7" width="16" height="11" rx="1.2"/><path d="M8 7V4h8v3M4 11h16M10 18v3"/><circle cx="14" cy="14.3" r="1.8"/>',
  card: '<path d="M6.5 3h8.5l3 3v15h-11.5V3Z"/><path d="M9.5 3v4M12.5 3v4M15.5 4.5V7"/>',
  battery: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10.5v3M7 10.5v3M10.5 10.5v3"/>',
  backpack: '<path d="M6 9a6 6 0 0 1 12 0v10.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19.5V9Z"/><path d="M9.5 3.8h5M9 14h6v4H9z"/>',
  monitor: '<rect x="3" y="5" width="18" height="12" rx="1.6"/><path d="M9 21h6M12 17v4"/>',
};

export const ICON_NAMES = ['camera', 'lens', 'light', 'mic', 'tripod', 'gimbal', 'drone', 'rig', 'card', 'battery', 'backpack', 'monitor', 'box', 'tag'];

export function ic(name, cls = '') {
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.box}</svg>`;
}

// ---- Product illustrations (used for the demo catalog) ----
const G = `<defs><radialGradient id="gl" cx=".38" cy=".34" r=".75"><stop offset="0" stop-color="#7fa3c9"/><stop offset=".35" stop-color="#2c4766"/><stop offset="1" stop-color="#0b0f15"/></radialGradient><linearGradient id="bd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3e44"/><stop offset="1" stop-color="#222428"/></linearGradient><linearGradient id="mt" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d939b"/><stop offset=".5" stop-color="#d5d9de"/><stop offset="1" stop-color="#8d939b"/></linearGradient></defs><ellipse cx="100" cy="174" rx="72" ry="7" fill="#000" opacity=".13"/>`;
const ART = {
  camera: `<path d="M74 60l9-15h40l9 15z" fill="#2c2e33"/><rect x="26" y="58" width="148" height="100" rx="13" fill="url(#bd)"/><rect x="26" y="58" width="148" height="16" rx="8" fill="#45484f"/><rect x="26" y="76" width="34" height="82" rx="11" fill="#1c1e21"/><rect x="138" y="48" width="22" height="10" rx="3" fill="#4a4d54"/><circle cx="154" cy="70" r="4.5" fill="#E3120B"/><circle cx="114" cy="112" r="42" fill="#17191c"/><circle cx="114" cy="112" r="35" fill="#2e3136"/><circle cx="114" cy="112" r="34" fill="none" stroke="#3d4046" stroke-width="3" stroke-dasharray="2 3"/><circle cx="114" cy="112" r="26" fill="url(#gl)"/><circle cx="104" cy="101" r="7" fill="#fff" opacity=".28"/><circle cx="125" cy="122" r="3" fill="#fff" opacity=".18"/><rect x="34" y="62" width="60" height="3" rx="1.5" fill="#fff" opacity=".1"/>`,
  lens: `<rect x="52" y="148" width="96" height="16" rx="4" fill="url(#mt)"/><rect x="58" y="44" width="84" height="108" rx="6" fill="url(#bd)"/><rect x="58" y="60" width="84" height="30" fill="#2a2c30"/><path d="M62 60v30M68 60v30M74 60v30M80 60v30M86 60v30M92 60v30M98 60v30M104 60v30M110 60v30M116 60v30M122 60v30M128 60v30M134 60v30" stroke="#1b1d20" stroke-width="2.4"/><rect x="58" y="104" width="84" height="16" fill="#2a2c30"/><rect x="58" y="132" width="84" height="4" fill="#E3120B"/><rect x="54" y="32" width="92" height="16" rx="5" fill="#1a1c1f"/><ellipse cx="100" cy="34" rx="40" ry="5" fill="url(#gl)" opacity=".9"/><rect x="62" y="48" width="8" height="98" rx="3" fill="#fff" opacity=".07"/>`,
  light: `<defs><radialGradient id="glow" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><path d="M68 172l32-20 32 20" fill="none" stroke="#3a3d43" stroke-width="6" stroke-linecap="round"/><rect x="95" y="118" width="10" height="38" fill="#3a3d43"/><path d="M70 118V96h60v22" fill="none" stroke="#2a2c30" stroke-width="7"/><rect x="34" y="30" width="132" height="90" rx="10" fill="url(#bd)"/><rect x="43" y="39" width="114" height="72" rx="5" fill="#fbf6e9"/><g fill="#efe2bd">${Array.from({ length: 30 }, (_, i) => `<circle cx="${54 + (i % 10) * 10.2}" cy="${51 + Math.floor(i / 10) * 24}" r="3.2"/>`).join('')}</g><rect x="43" y="39" width="114" height="72" rx="5" fill="url(#glow)"/><rect x="146" y="113" width="12" height="4" rx="2" fill="#E3120B"/>`,
  mic: `<path d="M74 110v28h52v-28" fill="none" stroke="#3a3d43" stroke-width="6" stroke-linejoin="round"/><rect x="86" y="138" width="28" height="18" rx="4" fill="#2a2c30"/><rect x="24" y="84" width="128" height="30" rx="15" fill="url(#bd)"/><g fill="#15171a">${Array.from({ length: 8 }, (_, i) => `<rect x="${36 + i * 11}" y="94" width="6" height="10" rx="3"/>`).join('')}</g><rect x="140" y="79" width="38" height="40" rx="9" fill="#1d1f22"/><circle cx="166" cy="99" r="3.6" fill="#E3120B"/><rect x="30" y="87" width="104" height="5" rx="2.5" fill="#fff" opacity=".1"/>`,
  gimbal: `<rect x="88" y="104" width="26" height="66" rx="11" fill="url(#bd)"/><rect x="93" y="118" width="16" height="24" rx="4" fill="#1b1d20"/><circle cx="101" cy="126" r="3.5" fill="#E3120B"/><path d="M101 104V84h42V52" fill="none" stroke="#3a3d43" stroke-width="11" stroke-linejoin="round"/><circle cx="143" cy="52" r="11" fill="#2a2c30"/><path d="M143 52H76" stroke="#3a3d43" stroke-width="9"/><circle cx="76" cy="52" r="9" fill="#2a2c30"/><rect x="32" y="30" width="62" height="42" rx="7" fill="url(#bd)"/><circle cx="57" cy="52" r="15" fill="#17191c"/><circle cx="57" cy="52" r="10" fill="url(#gl)"/><circle cx="53" cy="48" r="3" fill="#fff" opacity=".3"/>`,
  tripod: `<path d="M100 74 52 168M100 74l48 94" stroke="#2a2c30" stroke-width="8" stroke-linecap="round"/><path d="M100 74v96" stroke="#24262a" stroke-width="7" stroke-linecap="round"/><path d="M72 116l4 2M128 116l-4 2" stroke="#E3120B" stroke-width="6" stroke-linecap="round"/><rect x="95" y="56" width="10" height="26" fill="url(#mt)"/><rect x="86" y="40" width="28" height="18" rx="4" fill="#3a3d43"/><rect x="76" y="30" width="48" height="12" rx="4" fill="url(#bd)"/><path d="M114 46l46 10" stroke="#2a2c30" stroke-width="7" stroke-linecap="round"/>`,
  drone: `<path d="M100 100 52 66M100 100l48-34M100 100l-48 34M100 100l48 34" stroke="#2a2c30" stroke-width="10" stroke-linecap="round"/><g fill="#45484f" opacity=".85"><ellipse cx="52" cy="66" rx="30" ry="5"/><ellipse cx="148" cy="66" rx="30" ry="5"/><ellipse cx="52" cy="134" rx="30" ry="5"/><ellipse cx="148" cy="134" rx="30" ry="5"/></g><g fill="#1b1d20"><circle cx="52" cy="66" r="6"/><circle cx="148" cy="66" r="6"/><circle cx="52" cy="134" r="6"/><circle cx="148" cy="134" r="6"/></g><rect x="70" y="80" width="60" height="44" rx="14" fill="url(#bd)"/><rect x="78" y="84" width="44" height="8" rx="4" fill="#fff" opacity=".1"/><circle cx="100" cy="124" r="11" fill="#17191c"/><circle cx="100" cy="124" r="7" fill="url(#gl)"/><circle cx="62" cy="72" r="2.5" fill="#E3120B"/><circle cx="138" cy="72" r="2.5" fill="#E3120B"/>`,
  rig: `<path d="M66 56V34h68v22" fill="none" stroke="#2a2c30" stroke-width="11" stroke-linejoin="round"/><rect x="52" y="72" width="96" height="70" rx="8" fill="#26282c"/><circle cx="112" cy="107" r="22" fill="#17191c"/><circle cx="112" cy="107" r="14" fill="url(#gl)"/><rect x="38" y="56" width="124" height="100" rx="9" fill="none" stroke="#3a3d43" stroke-width="12"/><g fill="#1b1d20">${Array.from({ length: 7 }, (_, i) => `<circle cx="${56 + i * 15}" cy="56" r="2.6"/><circle cx="${56 + i * 15}" cy="156" r="2.6"/>`).join('')}</g><g fill="#E3120B"><circle cx="44" cy="62" r="3"/><circle cx="156" cy="62" r="3"/><circle cx="44" cy="150" r="3"/><circle cx="156" cy="150" r="3"/></g>`,
  card: `<path d="M62 36h62l22 22v112H62z" fill="url(#bd)"/><g fill="#d4b04c">${Array.from({ length: 6 }, (_, i) => `<rect x="${70 + i * 9}" y="42" width="5" height="14" rx="1.5"/>`).join('')}</g><rect x="72" y="86" width="64" height="54" rx="4" fill="#E3120B"/><rect x="80" y="98" width="40" height="7" rx="3.5" fill="#fff" opacity=".9"/><rect x="80" y="112" width="26" height="5" rx="2.5" fill="#fff" opacity=".6"/><rect x="58" y="70" width="6" height="18" rx="2" fill="#9aa0a8"/><rect x="66" y="40" width="4" height="124" rx="2" fill="#fff" opacity=".06"/>`,
  battery: `<rect x="82" y="44" width="36" height="10" rx="3" fill="url(#mt)"/><rect x="48" y="52" width="104" height="112" rx="12" fill="url(#bd)"/><rect x="48" y="52" width="104" height="22" rx="11" fill="#45484f"/><rect x="62" y="92" width="76" height="50" rx="5" fill="#17191c"/><g fill="#E3120B"><rect x="70" y="104" width="14" height="26" rx="2"/><rect x="90" y="104" width="14" height="26" rx="2"/><rect x="110" y="104" width="14" height="26" rx="2" opacity=".35"/></g><rect x="56" y="56" width="52" height="4" rx="2" fill="#fff" opacity=".12"/>`,
};

const cache = {};
export function art(kind) {
  if (!ART[kind]) kind = 'camera';
  if (!cache[kind]) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${G}${ART[kind]}</svg>`;
    cache[kind] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  return cache[kind];
}
export const ART_KINDS = Object.keys(ART);
