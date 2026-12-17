window.renderLessonDiagram = function(lesson, stepIndex) {
  const step = lesson.steps[stepIndex] || lesson.steps[0];
  const active = new Set(step.activeNodes || [0]);
  const maxActive = Math.max(0, ...Array.from(active));
  const d = lesson.diagram || { type: 'ipo', nodes: ['ورودی', 'پردازش', 'حافظه', 'خروجی'] };

  function nodeClass(idx) {
    if (active.has(idx)) return 'svg-node is-active';
    if (idx < maxActive) return 'svg-node is-done';
    return 'svg-node';
  }

  function esc(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  // Large, rich shape-oriented centerpiece artwork (centered at x=340, height ~130px)
  function bigShapeArt(kind, type) {
    const k = kind || type;
    switch (k) {
      case 'keyboard':
        return `<g transform="translate(185,12)">
          <rect x="0" y="8" width="310" height="106" rx="14" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.4"/>
          <rect x="16" y="22" width="32" height="20" rx="4" fill="var(--border-strong)"/><rect x="54" y="22" width="32" height="20" rx="4" fill="var(--border-strong)"/>
          <rect x="92" y="22" width="32" height="20" rx="4" fill="var(--border-strong)"/><rect x="130" y="22" width="32" height="20" rx="4" fill="var(--border-strong)"/>
          <rect x="168" y="22" width="32" height="20" rx="4" fill="var(--border-strong)"/><rect x="206" y="22" width="32" height="20" rx="4" fill="var(--border-strong)"/>
          <rect x="244" y="22" width="50" height="20" rx="4" fill="var(--emerald)"/>
          <rect x="16" y="48" width="44" height="20" rx="4" fill="var(--border-strong)"/><rect x="66" y="48" width="32" height="20" rx="4" fill="var(--border-strong)"/>
          <rect x="104" y="48" width="32" height="20" rx="4" fill="var(--border-strong)"/><rect x="142" y="48" width="32" height="20" rx="4" fill="var(--border-strong)"/>
          <rect x="180" y="48" width="32" height="20" rx="4" fill="var(--border-strong)"/><rect x="218" y="48" width="76" height="20" rx="4" fill="var(--accent)"/>
          <rect x="64" y="76" width="182" height="20" rx="5" fill="var(--border-strong)"/>
        </g>`;
      case 'mouse':
        return `<g transform="translate(285,8)">
          <rect x="0" y="6" width="110" height="114" rx="52" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.6"/>
          <line x1="0" y1="52" x2="110" y2="52" stroke="var(--border-strong)" stroke-width="2"/>
          <line x1="55" y1="6" x2="55" y2="52" stroke="var(--border-strong)" stroke-width="2"/>
          <rect x="47" y="18" width="16" height="26" rx="8" fill="var(--emerald)"/>
          <circle cx="55" cy="82" r="10" fill="var(--accent)" opacity="0.35"/>
        </g>`;
      case 'trackball':
        return `<g transform="translate(250,10)">
          <rect x="0" y="18" width="180" height="96" rx="28" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.4"/>
          <circle cx="90" cy="56" r="36" fill="var(--accent)" stroke="var(--svg-text)" stroke-width="2"/>
          <circle cx="78" cy="44" r="9" fill="#ffffff" opacity="0.45"/>
          <rect x="18" y="84" width="32" height="14" rx="5" fill="var(--emerald)"/>
          <rect x="130" y="84" width="32" height="14" rx="5" fill="var(--emerald)"/>
        </g>`;
      case 'scanner':
        return `<g transform="translate(215,10)">
          <rect x="0" y="42" width="250" height="68" rx="10" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.4"/>
          <polygon points="16,42 234,42 260,8 42,8" fill="var(--bg-soft)" stroke="var(--border-strong)" stroke-width="2"/>
          <rect x="26" y="60" width="198" height="10" rx="4" fill="var(--emerald)" class="packet-pulse"/>
          <rect x="58" y="18" width="130" height="16" rx="3" fill="var(--accent)" opacity="0.35"/>
        </g>`;
      case 'touchpad':
        return `<g transform="translate(220,10)">
          <rect x="0" y="4" width="240" height="114" rx="14" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.4"/>
          <rect x="16" y="16" width="208" height="68" rx="8" fill="var(--bg)" stroke="var(--border-strong)"/>
          <circle cx="120" cy="50" r="20" fill="var(--accent)" opacity="0.28"/>
          <circle cx="120" cy="50" r="8" fill="var(--emerald)"/>
          <rect x="16" y="92" width="100" height="16" rx="4" fill="var(--border-strong)"/>
          <rect x="124" y="92" width="100" height="16" rx="4" fill="var(--border-strong)"/>
        </g>`;
      case 'lightpen':
        return `<g transform="translate(215,10)">
          <rect x="0" y="10" width="175" height="102" rx="10" fill="var(--svg-node-bg)" stroke="var(--border-strong)" stroke-width="2.4"/>
          <rect x="14" y="22" width="147" height="78" rx="5" fill="var(--bg)"/>
          <circle cx="118" cy="58" r="11" fill="var(--emerald)" class="packet-pulse"/>
          <path d="M132,54 L236,16 L246,32 L142,68 Z" fill="var(--accent)"/>
          <polygon points="132,54 118,60 142,68" fill="var(--amber)"/>
        </g>`;
      case 'joystick':
        return `<g transform="translate(250,6)">
          <rect x="0" y="80" width="180" height="36" rx="10" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.4"/>
          <line x1="90" y1="80" x2="108" y2="24" stroke="var(--text-dim)" stroke-width="11" stroke-linecap="round"/>
          <circle cx="110" cy="22" r="18" fill="var(--rose)"/>
          <circle cx="34" cy="96" r="8" fill="var(--emerald)"/>
          <circle cx="146" cy="96" r="8" fill="var(--amber)"/>
        </g>`;
      case 'camera':
        return `<g transform="translate(230,10)">
          <rect x="0" y="22" width="220" height="92" rx="16" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.4"/>
          <rect x="150" y="6" width="46" height="16" rx="5" fill="var(--amber)"/>
          <circle cx="102" cy="68" r="36" fill="var(--bg)" stroke="var(--accent)" stroke-width="3"/>
          <circle cx="102" cy="68" r="20" fill="var(--accent)" opacity="0.35"/>
          <circle cx="102" cy="68" r="8" fill="var(--emerald)"/>
        </g>`;
      case 'webcam':
        return `<g transform="translate(270,8)">
          <circle cx="70" cy="48" r="44" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.6"/>
          <circle cx="70" cy="48" r="24" fill="var(--bg)" stroke="var(--emerald)" stroke-width="2.6"/>
          <circle cx="70" cy="48" r="9" fill="var(--accent)"/>
          <path d="M26,112 L114,112 L96,94 L44,94 Z" fill="var(--border-strong)"/>
        </g>`;
      case 'mic':
        return `<g transform="translate(285,6)">
          <rect x="34" y="6" width="42" height="66" rx="21" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.6"/>
          <line x1="34" y1="30" x2="76" y2="30" stroke="var(--border-strong)" stroke-width="2"/>
          <line x1="34" y1="45" x2="76" y2="45" stroke="var(--border-strong)" stroke-width="2"/>
          <path d="M18,48 A37,37 0 0,0 92,48" fill="none" stroke="var(--emerald)" stroke-width="3.5"/>
          <line x1="55" y1="85" x2="55" y2="112" stroke="var(--text-dim)" stroke-width="4"/>
          <line x1="25" y1="112" x2="85" y2="112" stroke="var(--accent)" stroke-width="5" stroke-linecap="round"/>
        </g>`;
      case 'monitor':
        return `<g transform="translate(215,6)">
          <rect x="0" y="0" width="250" height="96" rx="10" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.8"/>
          <rect x="12" y="12" width="226" height="72" rx="5" fill="var(--bg)"/>
          <rect x="28" y="24" width="90" height="44" rx="6" fill="var(--accent)" opacity="0.25" stroke="var(--accent)"/>
          <rect x="132" y="24" width="88" height="20" rx="5" fill="var(--emerald)" opacity="0.35"/>
          <rect x="132" y="50" width="88" height="18" rx="5" fill="var(--amber)" opacity="0.35"/>
          <rect x="106" y="96" width="38" height="16" fill="var(--border-strong)"/>
          <rect x="76" y="112" width="98" height="8" rx="4" fill="var(--text-dim)"/>
        </g>`;
      case 'printer':
        return `<g transform="translate(225,8)">
          <rect x="52" y="0" width="126" height="32" rx="4" fill="#e2e8f0" stroke="var(--border-strong)"/>
          <rect x="12" y="30" width="206" height="54" rx="12" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.5"/>
          <rect x="54" y="70" width="122" height="44" rx="4" fill="#ffffff" stroke="var(--border-strong)"/>
          <line x1="72" y1="86" x2="158" y2="86" stroke="#334155" stroke-width="3"/>
          <line x1="72" y1="98" x2="136" y2="98" stroke="#64748b" stroke-width="3"/>
          <circle cx="192" cy="48" r="6" fill="var(--emerald)"/>
        </g>`;
      case 'plotter':
        return `<g transform="translate(195,8)">
          <rect x="0" y="20" width="290" height="38" rx="9" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.5"/>
          <rect x="34" y="54" width="222" height="58" fill="#ffffff" stroke="var(--border-strong)"/>
          <path d="M56,94 L106,68 L156,98 L216,66" fill="none" stroke="var(--accent-strong)" stroke-width="3.5"/>
          <rect x="116" y="10" width="26" height="24" rx="5" fill="var(--amber)"/>
        </g>`;
      case 'speaker':
        return `<g transform="translate(260,6)">
          <rect x="14" y="0" width="132" height="114" rx="16" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.5"/>
          <circle cx="80" cy="34" r="16" fill="var(--bg)" stroke="var(--emerald)" stroke-width="2.5"/>
          <circle cx="80" cy="80" r="26" fill="var(--bg)" stroke="var(--accent)" stroke-width="2.5"/>
          <circle cx="80" cy="80" r="10" fill="var(--accent)"/>
        </g>`;
      case 'smartboard':
        return `<g transform="translate(195,8)">
          <rect x="0" y="0" width="290" height="108" rx="10" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.8"/>
          <rect x="14" y="14" width="262" height="80" rx="5" fill="var(--bg)"/>
          <path d="M40,70 Q95,22 150,65 T245,38" fill="none" stroke="var(--emerald)" stroke-width="4"/>
          <circle cx="242" cy="72" r="8" fill="var(--amber)"/>
        </g>`;
      case 'diskette':
        return `<g transform="translate(275,6)">
          <rect x="0" y="0" width="130" height="114" rx="8" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.5"/>
          <rect x="34" y="0" width="60" height="38" rx="3" fill="#cbd5e1"/>
          <rect x="68" y="6" width="16" height="26" fill="#1e293b"/>
          <rect x="20" y="56" width="90" height="48" rx="5" fill="#f8fafc"/>
          <line x1="34" y1="74" x2="96" y2="74" stroke="#64748b" stroke-width="3"/>
          <line x1="34" y1="88" x2="82" y2="88" stroke="#94a3b8" stroke-width="3"/>
        </g>`;
      case 'hdd':
        return `<g transform="translate(265,6)">
          <rect x="0" y="0" width="150" height="114" rx="12" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.5"/>
          <circle cx="68" cy="56" r="42" fill="#cbd5e1" stroke="#475569" stroke-width="3"/>
          <circle cx="68" cy="56" r="12" fill="#1e293b"/>
          <path d="M132,96 L82,62" stroke="var(--amber)" stroke-width="6" stroke-linecap="round"/>
          <circle cx="132" cy="96" r="8" fill="var(--emerald)"/>
        </g>`;
      case 'zip':
        return `<g transform="translate(270,6)">
          <rect x="0" y="0" width="140" height="114" rx="10" fill="#1d4ed8" stroke="#93c5fd" stroke-width="2.5"/>
          <rect x="34" y="0" width="72" height="26" fill="#cbd5e1"/>
          <rect x="22" y="46" width="96" height="50" rx="6" fill="#f8fafc"/>
          <text x="70" y="76" text-anchor="middle" fill="#1e3a8a" font-size="14" font-weight="800">ZIP 250</text>
        </g>`;
      case 'optical':
      case 'dvd':
        return `<g transform="translate(278,4)">
          <circle cx="62" cy="60" r="54" fill="#cbd5e1" stroke="var(--accent)" stroke-width="2.6"/>
          <circle cx="62" cy="60" r="22" fill="var(--bg)" stroke="#64748b" stroke-width="2.5"/>
          <circle cx="62" cy="60" r="10" fill="var(--svg-node-bg)"/>
          <line x1="62" y1="6" x2="76" y2="40" stroke="var(--rose)" stroke-width="4" class="packet-pulse"/>
        </g>`;
      case 'flash':
        return `<g transform="translate(220,24)">
          <rect x="0" y="16" width="54" height="52" rx="5" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
          <rect x="14" y="25" width="14" height="10" fill="#1e293b"/>
          <rect x="14" y="48" width="14" height="10" fill="#1e293b"/>
          <rect x="54" y="4" width="184" height="76" rx="14" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.6"/>
          <rect x="86" y="22" width="110" height="40" rx="7" fill="var(--emerald-soft)" stroke="var(--emerald)" stroke-width="2"/>
          <text x="141" y="47" text-anchor="middle" fill="var(--emerald)" font-size="13" font-weight="800">NAND FLASH</text>
        </g>`;
      case 'gpu':
      case 'tv':
      case 'capture':
      case 'sound':
      case 'nic':
      case 'modem':
        return `<g transform="translate(200,14)">
          <rect x="0" y="8" width="280" height="84" rx="12" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.5"/>
          <circle cx="76" cy="50" r="28" fill="var(--bg)" stroke="var(--emerald)" stroke-width="2.5"/>
          <circle cx="152" cy="50" r="28" fill="var(--bg)" stroke="var(--accent)" stroke-width="2.5"/>
          <rect x="200" y="28" width="58" height="44" rx="6" fill="var(--amber-soft)" stroke="var(--amber)"/>
          <rect x="40" y="92" width="170" height="12" rx="3" fill="var(--amber)"/>
        </g>`;
      case 'cpu':
      case 'cpu-parts':
        return `<g transform="translate(250,8)">
          <rect x="24" y="10" width="132" height="96" rx="14" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.8"/>
          <rect x="42" y="26" width="44" height="28" rx="5" fill="var(--accent-soft)" stroke="var(--accent)"/>
          <text x="64" y="44" text-anchor="middle" fill="var(--svg-text)" font-size="11" font-weight="800">CU</text>
          <rect x="94" y="26" width="44" height="28" rx="5" fill="var(--emerald-soft)" stroke="var(--emerald)"/>
          <text x="116" y="44" text-anchor="middle" fill="var(--svg-text)" font-size="11" font-weight="800">ALU</text>
          <rect x="42" y="62" width="96" height="28" rx="5" fill="var(--amber-soft)" stroke="var(--amber)"/>
          <text x="90" y="80" text-anchor="middle" fill="var(--svg-text)" font-size="11" font-weight="700">Cache &amp; Registers</text>
        </g>`;
      case 'memory':
      case 'units':
        return `<g transform="translate(200,18)">
          <rect x="0" y="12" width="280" height="68" rx="10" fill="var(--svg-node-bg)" stroke="var(--emerald)" stroke-width="2.5"/>
          <rect x="18" y="24" width="46" height="40" rx="4" fill="var(--accent-soft)" stroke="var(--accent)"/>
          <rect x="74" y="24" width="46" height="40" rx="4" fill="var(--accent-soft)" stroke="var(--accent)"/>
          <rect x="130" y="24" width="46" height="40" rx="4" fill="var(--accent-soft)" stroke="var(--accent)"/>
          <rect x="186" y="24" width="46" height="40" rx="4" fill="var(--accent-soft)" stroke="var(--accent)"/>
          <rect x="24" y="80" width="232" height="12" rx="3" fill="var(--amber)"/>
        </g>`;
      case 'dikw':
      case 'hierarchy':
        return `<g transform="translate(230,6)">
          <polygon points="110,6 210,112 10,112" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.5"/>
          <line x1="65" y1="54" x2="155" y2="54" stroke="var(--emerald)" stroke-width="2"/>
          <line x1="38" y1="84" x2="182" y2="84" stroke="var(--amber)" stroke-width="2"/>
          <text x="110" y="42" text-anchor="middle" fill="var(--svg-text)" font-size="11" font-weight="800">دانش / اوج</text>
          <text x="110" y="74" text-anchor="middle" fill="var(--svg-text)" font-size="11" font-weight="700">اطلاعات / میانی</text>
          <text x="110" y="104" text-anchor="middle" fill="var(--svg-text)" font-size="11" font-weight="700">داده / پایه</text>
        </g>`;
      case 'security':
      case 'legal':
        return `<g transform="translate(275,6)">
          <path d="M65,6 L118,26 L118,64 C118,92 65,112 65,112 C65,112 12,92 12,64 L12,26 Z" fill="var(--emerald-soft)" stroke="var(--emerald)" stroke-width="2.8"/>
          <rect x="46" y="48" width="38" height="30" rx="6" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2"/>
          <path d="M53,48 L53,36 A12,12 0 0,1 77,36 L77,48" fill="none" stroke="var(--amber)" stroke-width="3"/>
        </g>`;
      case 'network':
        return `<g transform="translate(215,10)">
          <circle cx="125" cy="54" r="44" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.4"/>
          <ellipse cx="125" cy="54" rx="20" ry="44" fill="none" stroke="var(--accent)" stroke-width="1.6"/>
          <line x1="81" y1="54" x2="169" y2="54" stroke="var(--accent)" stroke-width="1.6"/>
          <circle cx="28" cy="54" r="14" fill="var(--emerald-soft)" stroke="var(--emerald)" stroke-width="2"/>
          <circle cx="222" cy="54" r="14" fill="var(--amber-soft)" stroke="var(--amber)" stroke-width="2"/>
          <line x1="42" y1="54" x2="81" y2="54" stroke="var(--emerald)" stroke-width="2.5" stroke-dasharray="5 3"/>
          <line x1="169" y1="54" x2="208" y2="54" stroke="var(--amber)" stroke-width="2.5" stroke-dasharray="5 3"/>
        </g>`;
      case 'disk':
      case 'cluster':
        return `<g transform="translate(220,14)">
          <rect x="0" y="10" width="240" height="86" rx="12" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.4"/>
          <rect x="16" y="24" width="96" height="58" rx="8" fill="var(--accent-soft)" stroke="var(--accent)"/>
          <text x="64" y="58" text-anchor="middle" fill="var(--svg-text)" font-size="13" font-weight="800">C: سیستم</text>
          <rect x="128" y="24" width="96" height="58" rx="8" fill="var(--emerald-soft)" stroke="var(--emerald)"/>
          <text x="176" y="58" text-anchor="middle" fill="var(--svg-text)" font-size="13" font-weight="800">D: فایل‌ها</text>
        </g>`;
      default:
        return `<g transform="translate(220,10)">
          <rect x="0" y="8" width="240" height="96" rx="14" fill="var(--svg-node-bg)" stroke="var(--accent)" stroke-width="2.4"/>
          <rect x="20" y="24" width="200" height="52" rx="7" fill="var(--bg)"/>
          <circle cx="120" cy="50" r="18" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>
          <rect x="76" y="86" width="88" height="10" rx="5" fill="var(--emerald)"/>
        </g>`;
    }
  }

  // Motherboard schematic (RTL-friendly)
  if (d.type === 'motherboard') {
    const hl = d.highlight || 'all';
    const box = (key, x, y, w, h, label, sub) => {
      const isLit = hl === 'all' || hl === key;
      const stroke = isLit ? 'var(--accent)' : 'var(--svg-node-border)';
      const fill = isLit ? 'var(--svg-active-bg)' : 'var(--svg-node-bg)';
      return `<g class="${isLit ? 'packet-pulse' : ''}">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="${isLit ? 2.6 : 1.5}"/>
        <text x="${x + w / 2}" y="${y + h / 2 - 4}" text-anchor="middle" fill="var(--svg-text)" font-size="12.5" font-weight="800">${esc(label)}</text>
        <text x="${x + w / 2}" y="${y + h / 2 + 13}" text-anchor="middle" fill="var(--svg-sub)" font-size="10.5">${esc(sub)}</text>
      </g>`;
    };
    return `<svg viewBox="0 0 680 320" xmlns="http://www.w3.org/2000/svg">
      <rect x="24" y="14" width="632" height="292" rx="16" fill="var(--svg-node-bg)" stroke="var(--border-strong)" stroke-width="2"/>
      <text x="340" y="38" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="800">معماری مادربرد (جریان راست به چپ)</text>
      ${box('socket', 455, 56, 175, 92, 'سوکت CPU', 'LGA / PGA Socket')}
      ${box('ram', 255, 56, 175, 92, 'اسلات‌های RAM', 'DDR4 / DDR5 DIMM')}
      ${box('power', 50, 56, 180, 62, 'کنترلر برق', '24-Pin ATX + VRM')}
      ${box('jumper', 50, 128, 180, 48, 'Jumper & BIOS', 'Clear CMOS / UEFI')}
      ${box('slots', 370, 174, 260, 62, 'اسلات کارت توسعه (PCIe)', 'Graphic / Sound / NIC')}
      ${box('battery', 235, 174, 118, 62, 'باتری CMOS', 'CR2032 3V')}
      ${box('chips', 50, 190, 165, 92, 'تراشه‌های Onboard', 'Audio / LAN / USB')}
      <rect x="235" y="250" width="395" height="32" rx="8" fill="var(--svg-done-bg)" stroke="var(--emerald)" stroke-width="1.8"/>
      <text x="432" y="270" text-anchor="middle" fill="var(--svg-text)" font-size="11.5" font-weight="700">گذرگاه‌ها: Data Bus ⇄ Address Bus ← Control Bus</text>
    </svg>`;
  }

  // Three Buses RTL Diagram (CPU on Right -> RAM & I/O on Left)
  if (d.type === 'buses') {
    const ab = d.activeBus || 'data';
    const busLine = (key, y, color, label, dir) => {
      const lit = ab === key;
      return `<g>
        <line x1="180" y1="${y}" x2="500" y2="${y}" stroke="${lit ? color : 'var(--svg-node-border)'}" stroke-width="${lit ? 5 : 2.5}" stroke-dasharray="${lit ? '10 6' : 'none'}"/>
        <polygon points="184,${y - 6} 172,${y} 184,${y + 6}" fill="${lit ? color : 'var(--svg-node-border)'}"/>
        <rect x="235" y="${y - 18}" width="210" height="34" rx="9" fill="${lit ? 'var(--svg-active-bg)' : 'var(--svg-node-bg)'}" stroke="${lit ? color : 'var(--svg-node-border)'}" stroke-width="${lit ? 2.2 : 1.2}"/>
        <text x="340" y="${y + 4}" text-anchor="middle" fill="var(--svg-text)" font-size="12" font-weight="700">${esc(label)} ${dir}</text>
      </g>`;
    };
    return `<svg viewBox="0 0 680 280" xmlns="http://www.w3.org/2000/svg">
      <rect x="505" y="40" width="145" height="200" rx="14" fill="var(--svg-active-bg)" stroke="var(--accent)" stroke-width="2.4"/>
      <text x="577" y="134" text-anchor="middle" fill="var(--svg-text)" font-size="16" font-weight="800">CPU</text>
      <text x="577" y="156" text-anchor="middle" fill="var(--svg-sub)" font-size="11.5">مبدأ پردازش (راست)</text>
      <rect x="30" y="40" width="145" height="200" rx="14" fill="var(--svg-done-bg)" stroke="var(--emerald)" stroke-width="2.4"/>
      <text x="102" y="134" text-anchor="middle" fill="var(--svg-text)" font-size="15" font-weight="800">RAM &amp; I/O</text>
      <text x="102" y="156" text-anchor="middle" fill="var(--svg-sub)" font-size="11.5">حافظه و پورت‌ها (چپ)</text>
      ${busLine('address', 78, 'var(--amber)', 'Address Bus', '← یک‌طرفه')}
      ${busLine('data', 140, 'var(--accent)', 'Data Bus', '⇄ دوطرفه')}
      ${busLine('control', 202, 'var(--emerald)', 'Control Bus', '⇄ فرمان')}
    </svg>`;
  }

  // Ergonomics Desk Visual (RTL: steps on RIGHT, desk figure on LEFT)
  if (d.type === 'ergonomics') {
    const nodes = d.nodes || [];
    return `<svg viewBox="0 0 680 295" xmlns="http://www.w3.org/2000/svg">
      <rect x="18" y="12" width="644" height="270" rx="14" fill="var(--svg-node-bg)" stroke="var(--border-strong)"/>
      <!-- Step tags on RIGHT -->
      ${nodes.map((n, i) => `
        <g class="${nodeClass(i)}">
          <rect x="440" y="${26 + i * 60}" width="205" height="46" rx="10" fill="var(--svg-node-bg)" stroke="var(--svg-node-border)" stroke-width="1.6"/>
          <text x="542" y="${54 + i * 60}" text-anchor="middle" fill="var(--svg-text)" font-size="11.5" font-weight="700">${esc(n)}</text>
        </g>`).join('')}
      <!-- Desk & Person on LEFT -->
      <line x1="60" y1="176" x2="295" y2="176" stroke="var(--text-dim)" stroke-width="6" stroke-linecap="round"/>
      <rect x="92" y="76" width="18" height="82" rx="4" fill="var(--accent)"/>
      <rect x="86" y="158" width="46" height="14" rx="3" fill="var(--border-strong)"/>
      <rect x="150" y="164" width="64" height="10" rx="3" fill="var(--emerald)"/>
      <line x1="110" y1="86" x2="345" y2="86" stroke="var(--accent)" stroke-dasharray="6 4" stroke-width="1.8"/>
      <text x="225" y="76" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="700">فاصله ۵۰-۷۰cm | هم‌سطح چشم</text>
      <circle cx="362" cy="86" r="17" fill="var(--svg-active-bg)" stroke="var(--svg-text)" stroke-width="2.5"/>
      <line x1="362" y1="103" x2="362" y2="184" stroke="var(--svg-text)" stroke-width="4.5" stroke-linecap="round"/>
      <polyline points="362,122 300,158 214,168" fill="none" stroke="var(--emerald)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <polyline points="362,184 290,192 290,252" fill="none" stroke="var(--amber)" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
      <line x1="276" y1="254" x2="306" y2="254" stroke="var(--amber)" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M385,118 L385,196 L318,196" fill="none" stroke="var(--accent)" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="350" y1="196" x2="350" y2="254" stroke="var(--text-dim)" stroke-width="4"/>
    </svg>`;
  }

  // Analog vs Digital Signal Visualizer (RTL: Analog on RIGHT, Digital on LEFT, steps Right->Left)
  if (d.type === 'signal') {
    const nodes = d.nodes || [];
    const count = nodes.length || 4;
    const cardW = 148;
    const gap = 16;
    return `<svg viewBox="0 0 680 285" xmlns="http://www.w3.org/2000/svg">
      <rect x="352" y="14" width="304" height="122" rx="12" fill="var(--svg-node-bg)" stroke="${active.has(0) ? 'var(--accent)' : 'var(--svg-node-border)'}" stroke-width="2.2"/>
      <text x="504" y="38" text-anchor="middle" fill="var(--amber)" font-size="12.5" font-weight="800">۱. سیگنال آنالوگ (موج پیوسته)</text>
      <path d="M376,86 Q406,38 436,86 T496,86 T556,86 T616,86" fill="none" stroke="var(--amber)" stroke-width="3.2"/>
      <rect x="24" y="14" width="304" height="122" rx="12" fill="var(--svg-node-bg)" stroke="${active.has(1) ? 'var(--emerald)' : 'var(--svg-node-border)'}" stroke-width="2.2"/>
      <text x="176" y="38" text-anchor="middle" fill="var(--emerald)" font-size="12.5" font-weight="800">۲. سیگنال دیجیتال (گسسته ۰ و ۱)</text>
      <polyline points="48,106 80,106 80,60 120,60 120,106 160,106 160,60 200,60 200,106 240,106 240,60 296,60" fill="none" stroke="var(--emerald)" stroke-width="3.2"/>
      ${nodes.map((n, i) => {
        // RTL order: index 0 on rightmost!
        const rtlIndex = count - 1 - i;
        const x = 20 + rtlIndex * (cardW + gap);
        return `<g class="${nodeClass(i)}">
          <rect x="${x}" y="166" width="${cardW}" height="78" rx="10" fill="var(--svg-node-bg)" stroke="var(--svg-node-border)" stroke-width="1.8"/>
          <text x="${x + cardW / 2}" y="210" text-anchor="middle" fill="var(--svg-text)" font-size="11.5" font-weight="700">${esc(n)}</text>
        </g>`;
      }).join('')}
    </svg>`;
  }

  // Main RTL Multi-Node Pipeline with Large Shape Art at Top
  const nodes = d.nodes || d.layers || ['گام ۱', 'گام ۲', 'گام ۳', 'گام ۴'];
  const count = nodes.length;
  const topOffset = 140;
  const cardW = Math.min(148, Math.floor(610 / count) - 14);
  const gap = Math.floor((640 - count * cardW) / (count + 1));

  // Position of node i in RTL: i=0 is RIGHTMOST, i=count-1 is LEFTMOST
  const getX = (i) => {
    const rtlIdx = count - 1 - i;
    return 20 + gap + rtlIdx * (cardW + gap);
  };

  let linesSvg = '';
  for (let i = 0; i < count - 1; i++) {
    const xRight = getX(i); // left edge of node i
    const xLeft = getX(i + 1) + cardW; // right edge of node i+1
    const y = topOffset + 48;
    const isLit = active.has(i) || active.has(i + 1);
    const strokeCol = isLit ? 'var(--accent)' : 'var(--svg-node-border)';
    linesSvg += `<line x1="${xRight}" y1="${y}" x2="${xLeft + 8}" y2="${y}" stroke="${strokeCol}" stroke-width="${isLit ? 3.2 : 2}" stroke-dasharray="${isLit ? '6 4' : 'none'}"/>`;
    // Arrowhead pointing LEFT (RTL direction)
    linesSvg += `<polygon points="${xLeft + 10},${y - 5} ${xLeft},${y} ${xLeft + 10},${y + 5}" fill="${strokeCol}"/>`;
    if (isLit) {
      linesSvg += `<circle cx="${(xRight + xLeft) / 2}" cy="${y}" r="5.5" fill="var(--emerald)" class="packet-pulse"/>`;
    }
  }

  const cardsSvg = nodes.map((label, i) => {
    const x = getX(i);
    const y = topOffset;
    const isAct = active.has(i);
    const isDone = !isAct && i < maxActive;
    const words = esc(label).split(' ');
    const mid = Math.ceil(words.length / 2);
    const line1 = words.slice(0, mid).join(' ');
    const line2 = words.slice(mid).join(' ');
    const badgeFill = isAct ? 'var(--accent)' : isDone ? 'var(--emerald)' : 'var(--bg-soft)';
    const badgeText = (isAct || isDone) ? '#06121f' : 'var(--svg-sub)';
    return `<g class="${nodeClass(i)}">
      <rect x="${x}" y="${y}" width="${cardW}" height="96" rx="12" fill="var(--svg-node-bg)" stroke="var(--svg-node-border)" stroke-width="1.8"/>
      <circle cx="${x + cardW / 2}" cy="${y + 20}" r="11" fill="${badgeFill}" stroke="var(--svg-node-border)"/>
      <text x="${x + cardW / 2}" y="${y + 24}" text-anchor="middle" fill="${badgeText}" font-size="11" font-weight="800">${i + 1}</text>
      <text x="${x + cardW / 2}" y="${y + 52}" text-anchor="middle" fill="var(--svg-text)" font-size="11.5" font-weight="700">${line1}</text>
      ${line2 ? `<text x="${x + cardW / 2}" y="${y + 71}" text-anchor="middle" fill="var(--svg-sub)" font-size="10.5">${line2}</text>` : ''}
    </g>`;
  }).join('');

  return `<svg viewBox="0 0 680 288" xmlns="http://www.w3.org/2000/svg">
    ${bigShapeArt(d.device, d.type)}
    ${linesSvg}
    ${cardsSvg}
    <rect x="44" y="250" width="592" height="30" rx="8" fill="var(--svg-node-bg)" stroke="var(--border-strong)"/>
    <text x="340" y="269" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="700">◀ مسیر جریان راست به چپ | فاز فعال: ${esc(step.phase)} · ${esc(step.action)}</text>
  </svg>`;
};
