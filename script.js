/**
 * CertForge — script.js
 * Professional Online Certificate Generator
 * Pure Vanilla JS — No external dependencies
 */

'use strict';

/* ============================================================
   STATE
   ============================================================ */
const STATE = {
  template:    'corporate',
  font:        'georgia',
  accentColor: '#5B4FE8',
  secondaryColor: '#D4AF37',
  border:      'double',
  showSeal:    true,
  showSignature: true,
  showBgPattern: true,
  logoSrc:     null,
  sigSrc:      null,
  zoom:        1,
  data: {
    recipientName:  '',
    courseTitle:    '',
    orgName:        '',
    issueDate:      '',
    completionDate: '',
    instructorName: '',
    certId:         '',
    description:    '',
  }
};

/* ============================================================
   ELEMENT REFS
   ============================================================ */
const $ = id => document.getElementById(id);

const EL = {
  certCanvas:       $('certCanvas'),
  recipientName:    $('recipientName'),
  courseTitle:      $('courseTitle'),
  orgName:          $('orgName'),
  issueDate:        $('issueDate'),
  completionDate:   $('completionDate'),
  instructorName:   $('instructorName'),
  certId:           $('certId'),
  description:      $('description'),
  charCount:        $('charCount'),
  fontStyle:        $('fontStyle'),
  accentColor:      $('accentColor'),
  accentHex:        $('accentHex'),
  secondaryColor:   $('secondaryColor'),
  secondaryHex:     $('secondaryHex'),
  showSeal:         $('showSeal'),
  showSignature:    $('showSignature'),
  showBgPattern:    $('showBgPattern'),
  logoInput:        $('logoInput'),
  sigInput:         $('sigInput'),
  logoDropZone:     $('logoDropZone'),
  sigDropZone:      $('sigDropZone'),
  logoPreview:      $('logoPreview'),
  sigPreview:       $('sigPreview'),
  logoImg:          $('logoImg'),
  sigImg:           $('sigImg'),
  removeLogo:       $('removeLogo'),
  removeSig:        $('removeSig'),
  saveCertBtn:      $('saveCertBtn'),
  downloadPdfBtn:   $('downloadPdfBtn'),
  downloadPngBtn:   $('downloadPngBtn'),
  resetBtn:         $('resetBtn'),
  genIdBtn:         $('genIdBtn'),
  themeToggle:      $('themeToggle'),
  autoSaveBadge:    $('autoSaveBadge'),
  templateGrid:     $('templateGrid'),
  borderOpts:       $('borderOpts'),
  galleryGrid:      $('galleryGrid'),
  galleryEmpty:     $('galleryEmpty'),
  clearGalleryBtn:  $('clearGalleryBtn'),
  toast:            $('toast'),
  printFrame:       $('printFrame'),
  zoomIn:           $('zoomIn'),
  zoomOut:          $('zoomOut'),
  zoomLabel:        $('zoomLabel'),
};

/* ============================================================
   CERTIFICATE TEMPLATES
   ============================================================ */
const TEMPLATES = {

  /* ---- CORPORATE ---- */
  corporate(s, d, ac, sc) {
    const font = s.font === 'georgia' ? 'Georgia, serif'
               : s.font === 'palatino' ? 'Palatino Linotype, serif'
               : s.font === 'garamond' ? 'Garamond, serif'
               : s.font === 'times'    ? 'Times New Roman, serif'
               : 'Trebuchet MS, sans-serif';

    const bg = s.showBgPattern ? `
      <pattern id="cpat" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
        <circle cx="20" cy="20" r="0.8" fill="${ac}" opacity="0.25"/>
        <path d="M0 20 H40 M20 0 V40" stroke="${ac}" stroke-width="0.3" opacity="0.10"/>
      </pattern>
      <rect width="900" height="636" fill="url(#cpat)"/>
    ` : '';

    const border = borderSVG(s.border, ac, sc, 900, 636);
    const seal = s.showSeal ? sealSVG(855, 520, ac, sc, 'CERTIFIED') : '';
    const sig = s.showSignature ? sigBlock(450, 550, ac, d, s) : '';
    const logo = s.logoSrc ? `<image href="${s.logoSrc}" x="30" y="20" width="90" height="60" preserveAspectRatio="xMidYMid meet"/>` : '';

    return `
    <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="900" height="636" viewBox="0 0 900 636">
      <defs>
        <linearGradient id="cgrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0A1628"/>
          <stop offset="100%" stop-color="#142040"/>
        </linearGradient>
        <linearGradient id="acgrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${ac}"/>
          <stop offset="100%" stop-color="${sc}"/>
        </linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="900" height="636" fill="url(#cgrad)"/>
      ${bg}
      <!-- Accent bars -->
      <rect x="0" y="0" width="900" height="6" fill="url(#acgrad)"/>
      <rect x="0" y="630" width="900" height="6" fill="url(#acgrad)"/>
      <rect x="0" y="0" width="6" height="636" fill="url(#acgrad)"/>
      <rect x="894" y="0" width="6" height="636" fill="url(#acgrad)"/>
      ${border}
      ${logo}
      <!-- Header -->
      <text x="450" y="72" text-anchor="middle" font-family="${font}" font-size="11" fill="${ac}" letter-spacing="6" opacity="0.9">${escXML(d.orgName || 'ORGANIZATION NAME')}</text>
      <line x1="150" y1="82" x2="750" y2="82" stroke="${ac}" stroke-width="0.8" opacity="0.5"/>
      <!-- Title -->
      <text x="450" y="145" text-anchor="middle" font-family="${font}" font-size="44" font-weight="bold" fill="white" filter="url(#glow)">Certificate</text>
      <text x="450" y="185" text-anchor="middle" font-family="${font}" font-size="18" fill="${sc}" letter-spacing="8">OF ACHIEVEMENT</text>
      <!-- Divider ornament -->
      <text x="450" y="225" text-anchor="middle" font-size="16" fill="${sc}" opacity="0.7">⬥ ─────────────────── ⬥</text>
      <!-- Body -->
      <text x="450" y="270" text-anchor="middle" font-family="${font}" font-size="13" fill="rgba(255,255,255,0.65)" letter-spacing="2">THIS CERTIFICATE IS PROUDLY PRESENTED TO</text>
      <text x="450" y="330" text-anchor="middle" font-family="${font}" font-size="38" font-style="italic" fill="white" font-weight="400">${escXML(d.recipientName || 'Recipient Name')}</text>
      <line x1="200" y1="342" x2="700" y2="342" stroke="${sc}" stroke-width="1" opacity="0.6"/>
      <text x="450" y="378" text-anchor="middle" font-family="${font}" font-size="13" fill="rgba(255,255,255,0.65)" letter-spacing="1">IN RECOGNITION OF COMPLETING</text>
      <text x="450" y="415" text-anchor="middle" font-family="${font}" font-size="22" font-weight="bold" fill="${sc}">${escXML(d.courseTitle || 'Course / Achievement Title')}</text>
      <!-- Description -->
      ${d.description ? wrapText(escXML(d.description), 450, 452, 560, font, 12, 'rgba(255,255,255,0.55)', 18) : ''}
      <!-- Footer meta -->
      <text x="80" y="590" font-family="${font}" font-size="10" fill="rgba(255,255,255,0.4)">Issue Date: ${formatDate(d.issueDate)}</text>
      <text x="80" y="606" font-family="${font}" font-size="10" fill="rgba(255,255,255,0.4)">Cert ID: ${escXML(d.certId || '—')}</text>
      ${sig}
      ${seal}
    </svg>`;
  },

  /* ---- ACADEMIC ---- */
  academic(s, d, ac, sc) {
    const font = getFontStack(s.font);
    const bg = s.showBgPattern ? `
      <pattern id="apat" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
        <path d="M30 5 L55 45 H5 Z" fill="none" stroke="${ac}" stroke-width="0.4" opacity="0.12"/>
      </pattern>
      <rect width="900" height="636" fill="url(#apat)"/>
    ` : '';
    const border = borderSVG(s.border, ac, sc, 900, 636);
    const seal = s.showSeal ? sealSVG(840, 510, ac, sc, 'ACADEMIC') : '';
    const sig = s.showSignature ? sigBlock(450, 550, ac, d, s) : '';
    const logo = s.logoSrc ? `<image href="${s.logoSrc}" x="390" y="18" width="120" height="65" preserveAspectRatio="xMidYMid meet"/>` : '';

    return `
    <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="900" height="636" viewBox="0 0 900 636">
      <defs>
        <linearGradient id="agrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FAFEF8"/>
          <stop offset="100%" stop-color="#EFF5EB"/>
        </linearGradient>
        <linearGradient id="ahgrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${ac}"/>
          <stop offset="100%" stop-color="${sc}"/>
        </linearGradient>
      </defs>
      <rect width="900" height="636" fill="url(#agrad)"/>
      ${bg}
      <!-- Side banners -->
      <rect x="0" y="0" width="50" height="636" fill="${ac}" opacity="0.9"/>
      <rect x="850" y="0" width="50" height="636" fill="${ac}" opacity="0.9"/>
      <!-- Side text -->
      <text x="25" y="390" text-anchor="middle" font-family="${font}" font-size="9" fill="white" letter-spacing="4" transform="rotate(-90,25,390)" opacity="0.8">CERTIFICATE OF EXCELLENCE</text>
      <text x="875" y="250" text-anchor="middle" font-family="${font}" font-size="9" fill="white" letter-spacing="4" transform="rotate(90,875,250)" opacity="0.8">ACADEMIC ACHIEVEMENT</text>
      ${logo}
      ${border}
      <!-- Crest / icon if no logo -->
      ${!s.logoSrc ? `<text x="450" y="70" text-anchor="middle" font-size="36">🎓</text>` : ''}
      <text x="450" y="105" text-anchor="middle" font-family="${font}" font-size="10" fill="${ac}" letter-spacing="6">${escXML(d.orgName || 'ACADEMIC INSTITUTION')}</text>
      <line x1="160" y1="114" x2="740" y2="114" stroke="${ac}" stroke-width="1.5"/>
      <text x="450" y="160" text-anchor="middle" font-family="${font}" font-size="40" font-weight="700" fill="${ac}">Certificate</text>
      <text x="450" y="192" text-anchor="middle" font-family="${font}" font-size="16" fill="${sc}" letter-spacing="5">OF COMPLETION</text>
      <path d="M320 205 Q450 195 580 205" fill="none" stroke="${sc}" stroke-width="1.5" opacity="0.8"/>
      <text x="450" y="250" text-anchor="middle" font-family="${font}" font-size="13" fill="#555" letter-spacing="1">This is to certify that</text>
      <text x="450" y="304" text-anchor="middle" font-family="${font}" font-size="36" font-style="italic" fill="${ac}">${escXML(d.recipientName || 'Recipient Name')}</text>
      <line x1="190" y1="316" x2="710" y2="316" stroke="${sc}" stroke-width="0.8" opacity="0.7"/>
      <text x="450" y="352" text-anchor="middle" font-family="${font}" font-size="13" fill="#555">has successfully completed the program of study in</text>
      <text x="450" y="388" text-anchor="middle" font-family="${font}" font-size="22" font-weight="700" fill="${sc}">${escXML(d.courseTitle || 'Field of Study')}</text>
      ${d.description ? wrapText(escXML(d.description), 450, 420, 500, font, 12, '#777', 17) : ''}
      <text x="220" y="596" font-family="${font}" font-size="10" fill="#999">Date: ${formatDate(d.issueDate)}</text>
      <text x="220" y="610" font-family="${font}" font-size="10" fill="#999">Certificate No: ${escXML(d.certId || '—')}</text>
      ${sig}
      ${seal}
    </svg>`;
  },

  /* ---- LUXURY GOLD ---- */
  luxury(s, d, ac, sc) {
    const font = getFontStack(s.font);
    const gold1 = '#C9A227'; const gold2 = '#F5D66B'; const gold3 = '#A07818';
    const bg = s.showBgPattern ? `
      <pattern id="lpat" x="0" y="0" width="80" height="80" patternUnits="userSpaceOnUse">
        <path d="M40 0 L80 40 L40 80 L0 40 Z" fill="none" stroke="${gold2}" stroke-width="0.4" opacity="0.18"/>
        <circle cx="40" cy="40" r="2" fill="${gold2}" opacity="0.12"/>
      </pattern>
      <rect width="900" height="636" fill="url(#lpat)"/>
    ` : '';
    const border = borderSVG(s.border, gold1, gold2, 900, 636);
    const seal = s.showSeal ? sealSVG(840, 500, gold1, gold2, 'LUXURY') : '';
    const sig = s.showSignature ? sigBlock(450, 548, gold1, d, s) : '';
    const logo = s.logoSrc ? `<image href="${s.logoSrc}" x="30" y="20" width="90" height="60" preserveAspectRatio="xMidYMid meet"/>` : '';

    return `
    <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="900" height="636" viewBox="0 0 900 636">
      <defs>
        <linearGradient id="luxbg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1A1000"/>
          <stop offset="50%" stop-color="#2A1C00"/>
          <stop offset="100%" stop-color="#1A1000"/>
        </linearGradient>
        <linearGradient id="luxg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${gold2}"/>
          <stop offset="50%" stop-color="${gold3}"/>
          <stop offset="100%" stop-color="${gold2}"/>
        </linearGradient>
        <radialGradient id="luxcenter" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#3A2800" stop-opacity="0"/>
          <stop offset="100%" stop-color="#0D0800" stop-opacity="0.6"/>
        </radialGradient>
        <filter id="lglow"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="900" height="636" fill="url(#luxbg)"/>
      <rect width="900" height="636" fill="url(#luxcenter)"/>
      ${bg}
      ${logo}
      <!-- Corner ornaments -->
      ${luxCorner(30, 30, 1, 1, gold1)}
      ${luxCorner(870, 30, -1, 1, gold1)}
      ${luxCorner(30, 606, 1, -1, gold1)}
      ${luxCorner(870, 606, -1, -1, gold1)}
      ${border}
      <!-- Top monogram area -->
      ${!s.logoSrc ? `<text x="450" y="60" text-anchor="middle" font-size="28" fill="${gold2}" filter="url(#lglow)" opacity="0.9">✦ ✦ ✦</text>` : ''}
      <text x="450" y="100" text-anchor="middle" font-family="${font}" font-size="9" fill="${gold1}" letter-spacing="8">${escXML(d.orgName || 'PRESTIGE INSTITUTION')}</text>
      <line x1="200" y1="110" x2="700" y2="110" stroke="url(#luxg)" stroke-width="1"/>
      <text x="450" y="162" text-anchor="middle" font-family="${font}" font-size="46" fill="url(#luxg)" filter="url(#lglow)">Certificate</text>
      <text x="450" y="196" text-anchor="middle" font-family="${font}" font-size="14" fill="${gold1}" letter-spacing="8">OF EXCELLENCE</text>
      <text x="450" y="226" text-anchor="middle" font-size="14" fill="${gold2}" opacity="0.6">— ✦ —</text>
      <text x="450" y="268" text-anchor="middle" font-family="${font}" font-size="13" fill="${gold1}" opacity="0.8" letter-spacing="2">THIS CERTIFIES THAT</text>
      <text x="450" y="328" text-anchor="middle" font-family="${font}" font-size="40" font-style="italic" fill="${gold2}" filter="url(#lglow)">${escXML(d.recipientName || 'Recipient Name')}</text>
      <path d="M230 340 Q450 350 670 340" fill="none" stroke="${gold1}" stroke-width="1" opacity="0.8"/>
      <text x="450" y="376" text-anchor="middle" font-family="${font}" font-size="13" fill="${gold1}" opacity="0.8">has been awarded this certificate for outstanding achievement in</text>
      <text x="450" y="412" text-anchor="middle" font-family="${font}" font-size="22" font-weight="bold" fill="${gold2}">${escXML(d.courseTitle || 'Course / Program')}</text>
      ${d.description ? wrapText(escXML(d.description), 450, 444, 520, font, 11.5, gold1, 17) : ''}
      <text x="80" y="598" font-family="${font}" font-size="9.5" fill="${gold3}">Date: ${formatDate(d.issueDate)}  |  Cert ID: ${escXML(d.certId || '—')}</text>
      ${sig}
      ${seal}
    </svg>`;
  },

  /* ---- MODERN CREATIVE ---- */
  creative(s, d, ac, sc) {
    const font = getFontStack(s.font);
    const bg = s.showBgPattern ? `
      <pattern id="crpat" x="0" y="0" width="120" height="120" patternUnits="userSpaceOnUse">
        <circle cx="60" cy="60" r="40" fill="none" stroke="${ac}" stroke-width="0.5" opacity="0.12"/>
        <circle cx="60" cy="60" r="20" fill="none" stroke="${sc}" stroke-width="0.5" opacity="0.12"/>
      </pattern>
      <rect width="900" height="636" fill="url(#crpat)"/>
    ` : '';
    const border = borderSVG(s.border, ac, sc, 900, 636);
    const seal = s.showSeal ? sealSVG(838, 508, ac, sc, 'CREATIVE') : '';
    const sig = s.showSignature ? sigBlock(450, 548, ac, d, s) : '';
    const logo = s.logoSrc ? `<image href="${s.logoSrc}" x="30" y="20" width="90" height="60" preserveAspectRatio="xMidYMid meet"/>` : '';

    return `
    <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="900" height="636" viewBox="0 0 900 636">
      <defs>
        <linearGradient id="crbg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1A0030"/>
          <stop offset="100%" stop-color="#30003A"/>
        </linearGradient>
        <linearGradient id="crg1" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${ac}"/>
          <stop offset="100%" stop-color="${sc}"/>
        </linearGradient>
        <filter id="crglow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="900" height="636" fill="url(#crbg)"/>
      <!-- Big background shape -->
      <ellipse cx="160" cy="130" rx="180" ry="140" fill="${ac}" opacity="0.18"/>
      <ellipse cx="740" cy="500" rx="200" ry="150" fill="${sc}" opacity="0.14"/>
      ${bg}
      ${border}
      ${logo}
      <!-- Left stripe -->
      <rect x="0" y="0" width="10" height="636" fill="url(#crg1)"/>
      <!-- Top accent -->
      <rect x="10" y="0" width="890" height="4" fill="url(#crg1)" opacity="0.5"/>
      <!-- Org name arc -->
      <text x="450" y="62" text-anchor="middle" font-family="${font}" font-size="10" fill="${ac}" letter-spacing="8" opacity="0.9">${escXML(d.orgName || 'CREATIVE INSTITUTE')}</text>
      <!-- Big headline -->
      <text x="450" y="130" text-anchor="middle" font-family="${font}" font-size="52" font-weight="700" fill="white">Certificate</text>
      <text x="450" y="165" text-anchor="middle" font-family="${font}" font-size="13" fill="url(#crg1)" letter-spacing="6">OF CREATIVE EXCELLENCE</text>
      <!-- Glowing line -->
      <line x1="150" y1="180" x2="750" y2="180" stroke="url(#crg1)" stroke-width="2" opacity="0.6" filter="url(#crglow)"/>
      <text x="450" y="230" text-anchor="middle" font-family="${font}" font-size="14" fill="rgba(255,255,255,0.55)">Awarded with distinction to</text>
      <!-- Recipient name — large, coloured -->
      <text x="450" y="292" text-anchor="middle" font-family="${font}" font-size="42" font-style="italic" fill="url(#crg1)" filter="url(#crglow)">${escXML(d.recipientName || 'Your Name Here')}</text>
      <line x1="200" y1="305" x2="700" y2="305" stroke="${sc}" stroke-width="1" opacity="0.5"/>
      <text x="450" y="348" text-anchor="middle" font-family="${font}" font-size="13" fill="rgba(255,255,255,0.6)">for outstanding performance and completion of</text>
      <text x="450" y="390" text-anchor="middle" font-family="${font}" font-size="24" font-weight="700" fill="${sc}">${escXML(d.courseTitle || 'Program Title')}</text>
      ${d.description ? wrapText(escXML(d.description), 450, 422, 560, font, 12, 'rgba(255,255,255,0.5)', 18) : ''}
      <text x="80" y="602" font-family="${font}" font-size="9.5" fill="rgba(255,255,255,0.3)">ID: ${escXML(d.certId || '—')} · Issued: ${formatDate(d.issueDate)}</text>
      ${sig}
      ${seal}
    </svg>`;
  },

  /* ---- TECHNOLOGY ---- */
  tech(s, d, ac, sc) {
    const font = 'Trebuchet MS, system-ui, sans-serif';
    const bg = s.showBgPattern ? `
      <pattern id="tpat" x="0" y="0" width="30" height="30" patternUnits="userSpaceOnUse">
        <path d="M0 15 H30 M15 0 V30" stroke="${ac}" stroke-width="0.3" opacity="0.15"/>
        <rect x="12" y="12" width="6" height="6" fill="none" stroke="${ac}" stroke-width="0.3" opacity="0.2"/>
      </pattern>
      <rect width="900" height="636" fill="url(#tpat)"/>
    ` : '';
    const border = borderSVG(s.border, ac, sc, 900, 636);
    const seal = s.showSeal ? sealSVG(836, 506, ac, sc, 'VERIFIED') : '';
    const sig = s.showSignature ? sigBlock(450, 546, ac, d, s) : '';
    const logo = s.logoSrc ? `<image href="${s.logoSrc}" x="30" y="20" width="90" height="60" preserveAspectRatio="xMidYMid meet"/>` : '';

    return `
    <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="900" height="636" viewBox="0 0 900 636">
      <defs>
        <linearGradient id="tbg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#050D1A"/>
          <stop offset="100%" stop-color="#081828"/>
        </linearGradient>
        <linearGradient id="tcyan" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${ac}"/>
          <stop offset="100%" stop-color="${sc}"/>
        </linearGradient>
        <filter id="tglow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="tglow2"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <rect width="900" height="636" fill="url(#tbg)"/>
      ${bg}
      ${border}
      <!-- HUD-style corner brackets -->
      ${hudCorner(22, 22)} ${hudCorner(878, 22, true, false)} ${hudCorner(22, 614, false, true)} ${hudCorner(878, 614, true, true)}
      <!-- Circuit lines -->
      <path d="M0 60 H60 V120 H120" fill="none" stroke="${ac}" stroke-width="0.8" opacity="0.4"/>
      <path d="M900 576 H840 V516 H780" fill="none" stroke="${sc}" stroke-width="0.8" opacity="0.4"/>
      <circle cx="120" cy="120" r="3" fill="${ac}" opacity="0.6"/>
      <circle cx="780" cy="516" r="3" fill="${sc}" opacity="0.6"/>
      ${logo}
      <!-- Header band -->
      <rect x="0" y="0" width="900" height="3" fill="url(#tcyan)"/>
      <text x="450" y="60" text-anchor="middle" font-family="${font}" font-size="10" fill="${ac}" letter-spacing="8" opacity="0.8">${escXML(d.orgName || 'TECHNOLOGY INSTITUTE')}</text>
      <!-- Verification badge icon -->
      ${!s.logoSrc ? `<text x="450" y="100" text-anchor="middle" font-size="26" fill="${ac}" opacity="0.7" filter="url(#tglow)">⬡</text>` : ''}
      <text x="450" y="${s.logoSrc ? 108 : 148}" text-anchor="middle" font-family="${font}" font-size="42" font-weight="700" fill="white" letter-spacing="-1" filter="url(#tglow)">CERTIFICATE</text>
      <text x="450" y="${s.logoSrc ? 140 : 178}" text-anchor="middle" font-family="${font}" font-size="13" fill="url(#tcyan)" letter-spacing="8">OF PROFICIENCY</text>
      <!-- Separator -->
      <rect x="300" y="${s.logoSrc ? 154 : 192}" width="300" height="2" fill="url(#tcyan)" rx="1" filter="url(#tglow)"/>
      <text x="450" y="${s.logoSrc ? 214 : 252}" text-anchor="middle" font-family="${font}" font-size="12" fill="rgba(255,255,255,0.5)" letter-spacing="2">THIS IS TO CERTIFY THAT</text>
      <text x="450" y="${s.logoSrc ? 270 : 308}" text-anchor="middle" font-family="${font}" font-size="36" font-weight="700" fill="url(#tcyan)" filter="url(#tglow2)">${escXML(d.recipientName || 'Recipient Name')}</text>
      <text x="450" y="${s.logoSrc ? 312 : 352}" text-anchor="middle" font-family="${font}" font-size="13" fill="rgba(255,255,255,0.5)">has demonstrated mastery in</text>
      <text x="450" y="${s.logoSrc ? 350 : 390}" text-anchor="middle" font-family="${font}" font-size="22" font-weight="600" fill="${sc}" filter="url(#tglow)">${escXML(d.courseTitle || 'Technical Discipline')}</text>
      ${d.description ? wrapText(escXML(d.description), 450, s.logoSrc ? 380 : 420, 520, font, 11.5, 'rgba(255,255,255,0.45)', 17) : ''}
      <!-- Footer data -->
      <text x="80" y="598" font-family="${font}" font-size="9" fill="rgba(255,255,255,0.3)" letter-spacing="1">CERT-ID: ${escXML(d.certId || '—')}</text>
      <text x="80" y="612" font-family="${font}" font-size="9" fill="rgba(255,255,255,0.3)" letter-spacing="1">ISSUED: ${formatDate(d.issueDate)}  ·  COMPLETED: ${formatDate(d.completionDate)}</text>
      ${sig}
      ${seal}
    </svg>`;
  },
};

/* ============================================================
   SVG HELPER FUNCTIONS
   ============================================================ */
function escXML(str) {
  return String(str)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&apos;');
}

function getFontStack(key) {
  const map = {
    georgia:  'Georgia, "Times New Roman", serif',
    palatino: '"Palatino Linotype", Palatino, serif',
    garamond: 'Garamond, "Times New Roman", serif',
    times:    '"Times New Roman", Times, serif',
    trebuchet: '"Trebuchet MS", Arial, sans-serif',
  };
  return map[key] || map.georgia;
}

function formatDate(iso) {
  if (!iso) return '—';
  try {
    const d = new Date(iso + 'T12:00:00');
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  } catch { return iso; }
}

function wrapText(text, cx, y, maxW, font, fontSize, fill, lineH) {
  const chars = text.length;
  const lineLen = Math.floor(maxW / (fontSize * 0.52));
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).length > lineLen && cur) {
      lines.push(cur); cur = w;
    } else {
      cur = cur ? cur + ' ' + w : w;
    }
  }
  if (cur) lines.push(cur);
  return lines.map((ln, i) =>
    `<text x="${cx}" y="${y + i * lineH}" text-anchor="middle" font-family="${font}" font-size="${fontSize}" fill="${fill}">${ln}</text>`
  ).join('\n');
}

function borderSVG(style, ac, sc, W, H) {
  if (style === 'none') return '';
  const p = 18;
  if (style === 'minimal') {
    return `<rect x="${p}" y="${p}" width="${W-p*2}" height="${H-p*2}" fill="none" stroke="${ac}" stroke-width="1" opacity="0.4"/>`;
  }
  if (style === 'double') {
    return `
      <rect x="${p}" y="${p}" width="${W-p*2}" height="${H-p*2}" fill="none" stroke="${ac}" stroke-width="1.2" opacity="0.5"/>
      <rect x="${p+6}" y="${p+6}" width="${W-p*2-12}" height="${H-p*2-12}" fill="none" stroke="${sc}" stroke-width="0.7" opacity="0.4"/>`;
  }
  if (style === 'ornate') {
    const cw = 26;
    return `
      <rect x="${p}" y="${p}" width="${W-p*2}" height="${H-p*2}" fill="none" stroke="${ac}" stroke-width="1.2" opacity="0.5"/>
      ${ornateCorners(p, p, W-p, H-p, ac, sc, cw)}`;
  }
  return '';
}

function ornateCorners(x1, y1, x2, y2, ac, sc, s) {
  const corners = [
    [x1, y1, 1, 1], [x2, y1, -1, 1], [x1, y2, 1, -1], [x2, y2, -1, -1]
  ];
  return corners.map(([cx, cy, dx, dy]) => `
    <path d="M${cx+dx*s} ${cy} L${cx} ${cy} L${cx} ${cy+dy*s}" fill="none" stroke="${ac}" stroke-width="2.5" stroke-linecap="square"/>
    <path d="M${cx+dx*(s*0.6)} ${cy+dy*4} L${cx+dx*4} ${cy+dy*4} L${cx+dx*4} ${cy+dy*(s*0.6)}" fill="none" stroke="${sc}" stroke-width="1" opacity="0.7"/>
  `).join('');
}

function sealSVG(cx, cy, ac, sc, label) {
  const r = 42;
  const pts = 16;
  let starPath = '';
  for (let i = 0; i < pts * 2; i++) {
    const angle = (i * Math.PI) / pts - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.78;
    const x = cx + Math.cos(angle) * rad;
    const y = cy + Math.sin(angle) * rad;
    starPath += (i === 0 ? 'M' : 'L') + `${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  starPath += 'Z';
  return `
    <g opacity="0.92">
      <path d="${starPath}" fill="${ac}" opacity="0.9"/>
      <path d="${starPath}" fill="none" stroke="${sc}" stroke-width="1" opacity="0.5"/>
      <circle cx="${cx}" cy="${cy}" r="${r*0.62}" fill="none" stroke="${sc}" stroke-width="1.2" opacity="0.8"/>
      <text x="${cx}" y="${cy-7}" text-anchor="middle" font-family="Georgia,serif" font-size="7.5" fill="white" font-weight="700" letter-spacing="1">${label}</text>
      <text x="${cx}" y="${cy+4}" text-anchor="middle" font-family="Georgia,serif" font-size="9" fill="white">✓</text>
      <text x="${cx}" y="${cy+15}" text-anchor="middle" font-family="Georgia,serif" font-size="6" fill="white" opacity="0.8">SEAL</text>
    </g>`;
}

function sigBlock(cx, y, ac, d, s) {
  const nameText = escXML(d.instructorName || 'Authorized Signatory');
  const dateText = formatDate(d.issueDate);
  const hasSig = s.sigSrc;

  const sigImg = hasSig ? `<image href="${s.sigSrc}" x="${cx-80}" y="${y-50}" width="160" height="44" preserveAspectRatio="xMidYMid meet"/>` : `
    <text x="${cx}" y="${y-12}" text-anchor="middle" font-family="Georgia,serif" font-size="18" font-style="italic" fill="${ac}" opacity="0.9">${nameText.replace(/ /g,'~').replace(/~/g,' ')}</text>`;

  return `
    <g>
      ${sigImg}
      <line x1="${cx-100}" y1="${y}" x2="${cx+100}" y2="${y}" stroke="${ac}" stroke-width="0.8" opacity="0.6"/>
      <text x="${cx}" y="${y+15}" text-anchor="middle" font-family="Georgia,serif" font-size="10" fill="${ac}" font-weight="600">${nameText}</text>
      <text x="${cx}" y="${y+28}" text-anchor="middle" font-family="Georgia,serif" font-size="9" fill="${ac}" opacity="0.65">${escXML(d.orgName || 'Organization')}</text>
      <text x="${cx}" y="${y+41}" text-anchor="middle" font-family="Georgia,serif" font-size="9" fill="${ac}" opacity="0.5">${dateText}</text>
    </g>`;
}

function luxCorner(cx, cy, dx, dy, col) {
  const s = 50;
  return `
    <path d="M${cx} ${cy} L${cx+dx*s} ${cy} M${cx} ${cy} L${cx} ${cy+dy*s}" fill="none" stroke="${col}" stroke-width="2" opacity="0.7"/>
    <circle cx="${cx}" cy="${cy}" r="3" fill="${col}" opacity="0.7"/>
    <path d="M${cx+dx*8} ${cy+dy*4} L${cx+dx*(s-4)} ${cy+dy*4}" fill="none" stroke="${col}" stroke-width="0.7" opacity="0.5"/>
    <path d="M${cx+dx*4} ${cy+dy*8} L${cx+dx*4} ${cy+dy*(s-4)}" fill="none" stroke="${col}" stroke-width="0.7" opacity="0.5"/>`;
}

function hudCorner(cx, cy, flipX = false, flipY = false) {
  const dx = flipX ? -1 : 1;
  const dy = flipY ? -1 : 1;
  const s = 30;
  return `<path d="M${cx+dx*s} ${cy} L${cx} ${cy} L${cx} ${cy+dy*s}" fill="none" stroke="#00C9A7" stroke-width="1.5" opacity="0.7" stroke-linecap="square"/>`;
}

/* ============================================================
   RENDER ENGINE
   ============================================================ */
function buildState() {
  return {
    template:      STATE.template,
    font:          STATE.font,
    accentColor:   STATE.accentColor,
    secondaryColor:STATE.secondaryColor,
    border:        STATE.border,
    showSeal:      STATE.showSeal,
    showSignature: STATE.showSignature,
    showBgPattern: STATE.showBgPattern,
    logoSrc:       STATE.logoSrc,
    sigSrc:        STATE.sigSrc,
  };
}

function renderCert(canvas, switching = false) {
  const d = STATE.data;
  const s = buildState();
  const ac = s.accentColor;
  const sc = s.secondaryColor;

  const fn = TEMPLATES[s.template] || TEMPLATES.corporate;
  const svg = fn(s, d, ac, sc);

  if (switching) {
    canvas.classList.add('switching');
    setTimeout(() => {
      canvas.innerHTML = svg;
      canvas.classList.remove('switching');
    }, 180);
  } else {
    canvas.innerHTML = svg;
  }
}

let renderDebounce;
function scheduleRender(switching = false) {
  clearTimeout(renderDebounce);
  renderDebounce = setTimeout(() => {
    renderCert(EL.certCanvas, switching);
    autoSave();
  }, switching ? 0 : 80);
}

/* ============================================================
   LOCAL STORAGE — AUTO SAVE
   ============================================================ */
const LS_KEY_STATE  = 'certforge_state_v1';
const LS_KEY_GALLERY = 'certforge_gallery_v1';

function autoSave() {
  try {
    const saveData = {
      template: STATE.template,
      font: STATE.font,
      accentColor: STATE.accentColor,
      secondaryColor: STATE.secondaryColor,
      border: STATE.border,
      showSeal: STATE.showSeal,
      showSignature: STATE.showSignature,
      showBgPattern: STATE.showBgPattern,
      data: STATE.data,
      theme: document.documentElement.getAttribute('data-theme'),
    };
    localStorage.setItem(LS_KEY_STATE, JSON.stringify(saveData));
    flashBadge();
  } catch(e) { /* storage full or blocked */ }
}

function loadSavedState() {
  try {
    const raw = localStorage.getItem(LS_KEY_STATE);
    if (!raw) return;
    const saved = JSON.parse(raw);
    STATE.template = saved.template || 'corporate';
    STATE.font     = saved.font || 'georgia';
    STATE.accentColor = saved.accentColor || '#5B4FE8';
    STATE.secondaryColor = saved.secondaryColor || '#D4AF37';
    STATE.border   = saved.border || 'double';
    STATE.showSeal = saved.showSeal !== undefined ? saved.showSeal : true;
    STATE.showSignature = saved.showSignature !== undefined ? saved.showSignature : true;
    STATE.showBgPattern = saved.showBgPattern !== undefined ? saved.showBgPattern : true;
    STATE.data = { ...STATE.data, ...(saved.data || {}) };

    // Apply to UI
    EL.recipientName.value    = STATE.data.recipientName;
    EL.courseTitle.value      = STATE.data.courseTitle;
    EL.orgName.value          = STATE.data.orgName;
    EL.issueDate.value        = STATE.data.issueDate;
    EL.completionDate.value   = STATE.data.completionDate;
    EL.instructorName.value   = STATE.data.instructorName;
    EL.certId.value           = STATE.data.certId;
    EL.description.value      = STATE.data.description;
    EL.fontStyle.value        = STATE.font;
    EL.accentColor.value      = STATE.accentColor;
    EL.accentHex.textContent  = STATE.accentColor;
    EL.secondaryColor.value   = STATE.secondaryColor;
    EL.secondaryHex.textContent = STATE.secondaryColor;
    EL.showSeal.checked       = STATE.showSeal;
    EL.showSignature.checked  = STATE.showSignature;
    EL.showBgPattern.checked  = STATE.showBgPattern;
    updateCharCount();

    // Theme
    if (saved.theme) document.documentElement.setAttribute('data-theme', saved.theme);

    // Template buttons
    document.querySelectorAll('.tpl-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.tpl === STATE.template);
    });

    // Border buttons
    document.querySelectorAll('.border-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.border === STATE.border);
    });
  } catch(e) { /* ignore */ }
}

let badgeTimer;
function flashBadge() {
  EL.autoSaveBadge.classList.add('show');
  clearTimeout(badgeTimer);
  badgeTimer = setTimeout(() => EL.autoSaveBadge.classList.remove('show'), 1800);
}

/* ============================================================
   GALLERY
   ============================================================ */
function getGallery() {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY_GALLERY) || '[]');
  } catch { return []; }
}

function saveGallery(arr) {
  try { localStorage.setItem(LS_KEY_GALLERY, JSON.stringify(arr)); } catch(e) {
    showToast('⚠️ Storage full — older certificates may not save.', 'warn');
  }
}

function saveCertToGallery() {
  const d = STATE.data;
  if (!d.recipientName && !d.courseTitle) {
    showToast('⚠️ Enter at least a name or course title first.'); return;
  }
  const s = buildState();
  const ac = s.accentColor;
  const sc2 = s.secondaryColor;
  const fn = TEMPLATES[s.template] || TEMPLATES.corporate;
  const svgHTML = fn(s, d, ac, sc2);

  const entry = {
    id: Date.now(),
    savedAt: new Date().toISOString(),
    recipientName: d.recipientName,
    courseTitle:   d.courseTitle,
    template:      STATE.template,
    svgHTML,
  };

  const gallery = getGallery();
  gallery.unshift(entry);
  // Keep max 20
  if (gallery.length > 20) gallery.pop();
  saveGallery(gallery);
  renderGallery();
  showToast('✅ Certificate saved to Gallery!');
}

function renderGallery() {
  const gallery = getGallery();
  EL.galleryGrid.innerHTML = '';

  if (gallery.length === 0) {
    EL.galleryEmpty.classList.add('show');
    return;
  }
  EL.galleryEmpty.classList.remove('show');

  gallery.forEach(item => {
    const card = document.createElement('div');
    card.className = 'gallery-card';

    const d = new Date(item.savedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    const tplLabel = { corporate:'Corporate', academic:'Academic', luxury:'Luxury Gold', creative:'Creative', tech:'Technology' }[item.template] || item.template;

    // Thumbnail via mini iframe
    const thumbDiv = document.createElement('div');
    thumbDiv.className = 'gallery-thumb';
    const sf = document.createElement('iframe');
    sf.srcdoc = `<html><body style="margin:0;padding:0;overflow:hidden;background:transparent">${item.svgHTML}</body></html>`;
    sf.setAttribute('sandbox', 'allow-same-origin');
    sf.setAttribute('scrolling', 'no');
    thumbDiv.appendChild(sf);

    card.innerHTML = `
      <div class="gallery-info">
        <div class="gallery-name">${escHTML(item.recipientName || 'No Name')}</div>
        <div class="gallery-course">${escHTML(item.courseTitle || 'No Course')}</div>
        <div class="gallery-meta">
          <span class="gallery-date">${tplLabel} · ${d}</span>
          <div class="gallery-actions">
            <button class="gc-btn" data-action="download" data-id="${item.id}" title="Download PDF">⬇ PDF</button>
            <button class="gc-btn del" data-action="delete" data-id="${item.id}" title="Delete">✕</button>
          </div>
        </div>
      </div>`;

    card.insertBefore(thumbDiv, card.firstChild);
    EL.galleryGrid.appendChild(card);
  });
}

EL.galleryGrid.addEventListener('click', e => {
  const btn = e.target.closest('.gc-btn');
  if (!btn) return;
  const action = btn.dataset.action;
  const id = Number(btn.dataset.id);
  if (action === 'delete') {
    const gallery = getGallery().filter(g => g.id !== id);
    saveGallery(gallery);
    renderGallery();
    showToast('🗑️ Deleted.');
  } else if (action === 'download') {
    const item = getGallery().find(g => g.id === id);
    if (item) printSVG(item.svgHTML, item.recipientName || 'certificate');
  }
});

EL.clearGalleryBtn.addEventListener('click', () => {
  if (!confirm('Clear all saved certificates? This cannot be undone.')) return;
  saveGallery([]);
  renderGallery();
  showToast('🗑️ Gallery cleared.');
});

EL.galleryEmpty.querySelector('[data-tab]')?.addEventListener('click', () => {
  switchTab('builder');
});

/* ============================================================
   DOWNLOAD — PDF (Print)
   ============================================================ */
function printSVG(svgHTML, filename) {
  const frame = EL.printFrame;
  frame.innerHTML = `<div style="width:900px;height:636px;overflow:hidden">${svgHTML}</div>`;

  const style = document.createElement('style');
  style.textContent = `
    @media print {
      @page { size: 900px 636px; margin: 0; }
      body { margin: 0; padding: 0; }
      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    }
  `;
  frame.appendChild(style);

  // Use window.print
  setTimeout(() => {
    window.print();
    setTimeout(() => { frame.innerHTML = ''; }, 1000);
  }, 100);
}

EL.downloadPdfBtn.addEventListener('click', () => {
  const fn = TEMPLATES[STATE.template];
  const svgHTML = fn(buildState(), STATE.data, STATE.accentColor, STATE.secondaryColor);
  printSVG(svgHTML, STATE.data.recipientName || 'certificate');
  showToast('🖨️ Print dialog opened — choose "Save as PDF"');
});

/* ============================================================
   DOWNLOAD — PNG (Canvas)
   ============================================================ */
EL.downloadPngBtn.addEventListener('click', async () => {
  try {
    showToast('⏳ Generating PNG…');
    const fn = TEMPLATES[STATE.template];
    const svgHTML = fn(buildState(), STATE.data, STATE.accentColor, STATE.secondaryColor);

    // Serialize SVG
    const svgBlob = new Blob([svgHTML], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width  = 2700;  // 3x for print quality
      canvas.height = 1908;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, 2700, 1908);
      URL.revokeObjectURL(url);

      canvas.toBlob(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `certificate-${STATE.data.recipientName || 'download'}.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        showToast('✅ PNG downloaded!');
      }, 'image/png');
    };
    img.onerror = () => showToast('⚠️ PNG export failed. Try PDF instead.');
    img.src = url;
  } catch(err) {
    showToast('⚠️ PNG export failed: ' + err.message);
  }
});

/* ============================================================
   FORM INPUTS — Live binding
   ============================================================ */
function bindInput(el, key) {
  el.addEventListener('input', () => {
    STATE.data[key] = el.value;
    if (key === 'description') updateCharCount();
    scheduleRender();
  });
}

bindInput(EL.recipientName,  'recipientName');
bindInput(EL.courseTitle,    'courseTitle');
bindInput(EL.orgName,        'orgName');
bindInput(EL.issueDate,      'issueDate');
bindInput(EL.completionDate, 'completionDate');
bindInput(EL.instructorName, 'instructorName');
bindInput(EL.certId,         'certId');
bindInput(EL.description,    'description');

function updateCharCount() {
  EL.charCount.textContent = `${EL.description.value.length}/250`;
}

EL.fontStyle.addEventListener('change', () => {
  STATE.font = EL.fontStyle.value;
  scheduleRender();
});

EL.accentColor.addEventListener('input', () => {
  STATE.accentColor = EL.accentColor.value;
  EL.accentHex.textContent = EL.accentColor.value;
  scheduleRender();
});

EL.secondaryColor.addEventListener('input', () => {
  STATE.secondaryColor = EL.secondaryColor.value;
  EL.secondaryHex.textContent = EL.secondaryColor.value;
  scheduleRender();
});

EL.showSeal.addEventListener('change', () => { STATE.showSeal = EL.showSeal.checked; scheduleRender(); });
EL.showSignature.addEventListener('change', () => { STATE.showSignature = EL.showSignature.checked; scheduleRender(); });
EL.showBgPattern.addEventListener('change', () => { STATE.showBgPattern = EL.showBgPattern.checked; scheduleRender(); });

/* ---- Template buttons ---- */
EL.templateGrid.addEventListener('click', e => {
  const btn = e.target.closest('.tpl-btn');
  if (!btn) return;
  document.querySelectorAll('.tpl-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  STATE.template = btn.dataset.tpl;
  scheduleRender(true);
});

/* ---- Border buttons ---- */
EL.borderOpts.addEventListener('click', e => {
  const btn = e.target.closest('.border-btn');
  if (!btn) return;
  document.querySelectorAll('.border-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  STATE.border = btn.dataset.border;
  scheduleRender();
});

/* ---- Generate ID ---- */
EL.genIdBtn.addEventListener('click', () => {
  const id = 'CERT-' + new Date().getFullYear() + '-' + Math.floor(100000 + Math.random() * 900000);
  EL.certId.value = id;
  STATE.data.certId = id;
  scheduleRender();
});

/* ---- Reset ---- */
EL.resetBtn.addEventListener('click', () => {
  if (!confirm('Reset all certificate data?')) return;
  Object.keys(STATE.data).forEach(k => STATE.data[k] = '');
  EL.recipientName.value = '';
  EL.courseTitle.value   = '';
  EL.orgName.value       = '';
  EL.issueDate.value     = '';
  EL.completionDate.value = '';
  EL.instructorName.value = '';
  EL.certId.value        = '';
  EL.description.value   = '';
  updateCharCount();
  STATE.logoSrc = null;
  STATE.sigSrc  = null;
  EL.logoPreview.hidden = true;
  EL.sigPreview.hidden  = true;
  document.querySelector('.drop-zone#logoDropZone .drop-inner').style.display = '';
  document.querySelector('.drop-zone#sigDropZone .drop-inner').style.display = '';
  scheduleRender();
  showToast('🔄 Reset complete.');
});

/* ---- Save to Gallery ---- */
EL.saveCertBtn.addEventListener('click', saveCertToGallery);

/* ============================================================
   FILE UPLOADS — Drag & Drop
   ============================================================ */
function setupDropZone(zone, input, previewContainer, imgEl, stateKey, innerEl) {
  zone.addEventListener('click', e => {
    if (!e.target.closest('.drop-remove')) input.click();
  });

  input.addEventListener('change', () => {
    if (input.files[0]) handleFile(input.files[0]);
  });

  zone.addEventListener('dragover', e => {
    e.preventDefault();
    zone.classList.add('drag-over');
  });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag-over'));
  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  });

  function handleFile(file) {
    if (!file.type.startsWith('image/')) { showToast('⚠️ Please upload an image file.'); return; }
    if (file.size > 3 * 1024 * 1024) { showToast('⚠️ File too large (max 3MB).'); return; }

    const reader = new FileReader();
    reader.onload = ev => {
      STATE[stateKey] = ev.target.result;
      imgEl.src = ev.target.result;
      previewContainer.hidden = false;
      innerEl.style.display = 'none';
      scheduleRender();
    };
    reader.readAsDataURL(file);
  }

  // Remove button
  previewContainer.querySelector('.drop-remove').addEventListener('click', e => {
    e.stopPropagation();
    STATE[stateKey] = null;
    imgEl.src = '';
    previewContainer.hidden = true;
    innerEl.style.display = '';
    input.value = '';
    scheduleRender();
  });
}

setupDropZone(
  EL.logoDropZone, EL.logoInput, EL.logoPreview, EL.logoImg, 'logoSrc',
  EL.logoDropZone.querySelector('.drop-inner')
);
setupDropZone(
  EL.sigDropZone, EL.sigInput, EL.sigPreview, EL.sigImg, 'sigSrc',
  EL.sigDropZone.querySelector('.drop-inner')
);

/* ============================================================
   ZOOM
   ============================================================ */
const ZOOM_STEPS = [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2];
let zoomIdx = 6;

function applyZoom() {
  const z = ZOOM_STEPS[zoomIdx];
  STATE.zoom = z;
  EL.certCanvas.style.transform = `scale(${z})`;
  EL.zoomLabel.textContent = Math.round(z * 100) + '%';
}

EL.zoomIn.addEventListener('click', () => {
  if (zoomIdx < ZOOM_STEPS.length - 1) { zoomIdx++; applyZoom(); }
});
EL.zoomOut.addEventListener('click', () => {
  if (zoomIdx > 0) { zoomIdx--; applyZoom(); }
});

/* ============================================================
   THEME TOGGLE
   ============================================================ */
EL.themeToggle.addEventListener('click', () => {
  const html = document.documentElement;
  const current = html.getAttribute('data-theme');
  html.setAttribute('data-theme', current === 'dark' ? 'light' : 'dark');
  autoSave();
});

/* ============================================================
   TAB NAVIGATION
   ============================================================ */
function switchTab(name) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === name));
  const panel = document.getElementById('tab-' + name);
  if (panel) {
    panel.classList.add('active');
    if (name === 'gallery') renderGallery();
  }
}

document.querySelectorAll('[data-tab]').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

/* ============================================================
   RIPPLE EFFECT
   ============================================================ */
document.querySelectorAll('.ripple').forEach(btn => {
  btn.addEventListener('click', function(e) {
    const rect = this.getBoundingClientRect();
    this.style.setProperty('--rx', (e.clientX - rect.left) + 'px');
    this.style.setProperty('--ry', (e.clientY - rect.top) + 'px');
    this.classList.remove('rippling');
    void this.offsetWidth; // reflow
    this.classList.add('rippling');
    setTimeout(() => this.classList.remove('rippling'), 600);
  });
});

/* ============================================================
   TOAST
   ============================================================ */
let toastTimer;
function showToast(msg) {
  EL.toast.textContent = msg;
  EL.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => EL.toast.classList.remove('show'), 3000);
}

/* ============================================================
   HTML ESCAPE (for gallery)
   ============================================================ */
function escHTML(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}

/* ============================================================
   INIT
   ============================================================ */
function init() {
  // Set today's date defaults
  const today = new Date().toISOString().split('T')[0];
  EL.issueDate.value = today;
  STATE.data.issueDate = today;

  // Load saved state
  loadSavedState();

  // Initial render
  scheduleRender();

  // Apply zoom
  applyZoom();

  // Stagger fade-in for orbs
  document.querySelectorAll('.orb').forEach((o, i) => {
    o.style.animationDelay = `${-i * 3}s`;
  });

  // Animate controls in
  setTimeout(() => {
    document.querySelector('.controls-panel').style.opacity = '1';
  }, 100);

  console.log('🏆 CertForge initialized');
}

// Start
document.addEventListener('DOMContentLoaded', init);
