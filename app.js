/* ================= 0. LOAD EXPORT LIBRARIES (HTML2CANVAS & JSPDF) ================= */
(function loadExportLibs() {
  const libs = [
    "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"
  ];
  libs.forEach(src => {
    if (!document.querySelector(`script[src="${src}"]`)) {
      const s = document.createElement("script");
      s.src = src;
      document.head.appendChild(s);
    }
  });
})();

/* ================= 0.5 INJECT GALLERY + EDITOR + EXPORT MODAL STYLES ================= */
(function injectAllStyles() {
  const style = document.createElement("style");
  style.textContent = `
    /* ---------- GALLERY ---------- */
    .template-grid {
      width: 100%; max-width: 1200px;
      display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
      gap: 24px; padding-bottom: 60px;
    }
    .tpl-card {
      background: var(--glass-bg); border: 1.5px solid var(--glass-border);
      border-radius: 20px; padding: 14px; backdrop-filter: blur(20px);
      transition: transform 0.25s, border-color 0.25s, box-shadow 0.25s;
      cursor: pointer; display: flex; flex-direction: column; gap: 12px;
    }
    .tpl-card:hover { transform: translateY(-6px); border-color: var(--accent-1); box-shadow: 0 20px 45px rgba(56,189,248,0.22); }
    .tpl-card.selected { border-color: var(--accent-1); box-shadow: 0 0 0 3px rgba(56,189,248,0.35); }
    .tpl-preview {
      width: 100%; aspect-ratio: 1 / 1.41; background: #fff; border-radius: 10px;
      overflow: hidden; box-shadow: 0 8px 22px rgba(0,0,0,0.3); position: relative;
      pointer-events: none;
    }
    .tpl-mini-scale {
      width: 794px; min-height: 1123px; transform-origin: top left;
      transform: scale(0.28); position: absolute; top: 0; left: 0;
    }
    .tpl-meta { display: flex; justify-content: space-between; align-items: center; padding: 0 4px; }
    .tpl-name { font-size: 14px; font-weight: 700; color: var(--text); }
    .tpl-badge { font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 999px; background: var(--hover-bg); color: var(--accent-1); }
    .edit-tpl-btn {
      width: 100%; padding: 11px; border: none; border-radius: 12px;
      background: linear-gradient(135deg, var(--accent-1), var(--accent-2));
      color: #fff; font-size: 13.5px; font-weight: 700; cursor: pointer;
    }
    .edit-tpl-btn:hover { opacity: 0.92; }

    /* ---------- EDITOR SCREEN ---------- */
    #screenEditor { padding: 80px 18px 30px; align-items: stretch; justify-content: flex-start; }
    .editor-topbar {
      width: 100%; max-width: 1440px; margin: 0 auto 16px;
      display: flex; flex-wrap: wrap; gap: 10px; justify-content: space-between; align-items: center;
      padding: 12px 18px; border-radius: 16px;
    }
    .editor-actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
    .ed-btn {
      padding: 9px 16px; border-radius: 10px; border: 1px solid var(--glass-border);
      background: var(--input-bg); color: var(--text); font-weight: 600; font-size: 13px; cursor: pointer;
    }
    .ed-btn:hover { border-color: var(--accent-1); }
    .ed-btn-pdf {
      background: linear-gradient(135deg, #16a34a, #059669); border: none; color: #fff;
      padding: 10px 20px; border-radius: 10px; font-weight: 700; font-size: 13.5px; cursor: pointer;
      box-shadow: 0 8px 20px rgba(22,163,74,0.35); transition: transform 0.2s;
    }
    .ed-btn-pdf:hover { transform: translateY(-1px); }

    .editor-layout {
      width: 100%; max-width: 1440px; margin: 0 auto;
      display: grid; grid-template-columns: 420px 1fr; gap: 22px; align-items: start;
    }
    .editor-sidebar {
      border-radius: 20px; padding: 18px; max-height: calc(100vh - 165px);
      overflow-y: auto; display: flex; flex-direction: column; gap: 14px;
    }
    .ed-section {
      background: var(--input-bg); border: 1px solid var(--glass-border);
      border-radius: 14px; padding: 14px;
    }
    .ed-sec-title {
      font-size: 13px; font-weight: 700; color: var(--accent-1);
      text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 10px;
      display: flex; justify-content: space-between; align-items: center;
    }
    .ed-field { margin-bottom: 10px; }
    .ed-field:last-child { margin-bottom: 0; }
    .ed-field label { display: block; font-size: 12px; color: var(--muted); margin-bottom: 4px; font-weight: 600; }
    .ed-field input[type="text"], .ed-field input[type="email"], .ed-field textarea, .ed-field select {
      width: 100%; padding: 9px 11px; border-radius: 9px;
      border: 1px solid var(--glass-border); background: rgba(15,23,42,0.35);
      color: var(--text); font-size: 13px; outline: none; font-family: inherit;
    }
    :root[data-theme="light"] .ed-field input[type="text"],
    :root[data-theme="light"] .ed-field textarea,
    :root[data-theme="light"] .ed-field select { background: #fff; }
    .ed-field textarea { min-height: 70px; resize: vertical; }
    .ed-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }

    .color-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
    .color-picker-wrap { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--muted); }
    .color-picker-wrap input[type="color"] { width: 32px; height: 28px; border: none; border-radius: 6px; cursor: pointer; background: transparent; }
    .swatch { width: 22px; height: 22px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.5); cursor: pointer; }

    .preview-stage {
      border-radius: 20px; padding: 24px; min-height: calc(100vh - 165px);
      display: flex; justify-content: center; align-items: flex-start; overflow-x: auto;
    }

    /* ---------- A4 CV PAPER ---------- */
    .cv-paper {
      width: 794px; min-height: 1123px; background: #ffffff; color: #1e293b;
      box-shadow: 0 25px 65px rgba(0,0,0,0.45); overflow: hidden;
      font-size: var(--cv-size, 13px); font-family: var(--cv-font, 'Outfit', sans-serif);
      line-height: 1.5; position: relative; flex-shrink: 0;
    }
    .cv-photo { width: 115px; height: 115px; object-fit: cover; background: #cbd5e1; display: block; }
    .shape-circle  { border-radius: 50%; }
    .shape-square  { border-radius: 6px; }
    .shape-diamond { clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%); }
    .shape-hexagon { clip-path: polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0% 50%); }

    .cv-ul { padding-left: 16px; margin-top: 4px; }
    .cv-ul li { margin-bottom: 4px; }
    .cv-pre { white-space: pre-line; }

    /* ---------- EXPORT MODAL ---------- */
    .export-overlay {
      position: fixed; inset: 0; z-index: 200;
      background: rgba(2, 6, 23, 0.72); backdrop-filter: blur(10px);
      display: none; align-items: center; justify-content: center; padding: 20px;
    }
    .export-overlay.open { display: flex; animation: fadeInScreen 0.25s ease; }
    .export-modal {
      width: 100%; max-width: 460px; border-radius: 24px; padding: 26px;
      color: var(--text); position: relative;
    }
    .exp-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
    .exp-header h3 { font-size: 20px; font-weight: 800; }
    .exp-close {
      background: transparent; border: none; color: var(--muted);
      font-size: 20px; cursor: pointer; padding: 4px 8px;
    }
    .exp-label { font-size: 12.5px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 8px; display: block; }
    .exp-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 18px; }
    .exp-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 22px; }
    .exp-choice {
      background: var(--input-bg); border: 1.5px solid var(--glass-border);
      border-radius: 14px; padding: 12px 10px; text-align: center; cursor: pointer;
      color: var(--text); transition: 0.2s;
    }
    .exp-choice strong { display: block; font-size: 14px; margin-top: 4px; }
    .exp-choice small { display: block; font-size: 11px; color: var(--muted); margin-top: 2px; }
    .exp-choice.active {
      border-color: var(--accent-1); background: var(--hover-bg);
      box-shadow: 0 0 0 3px rgba(56,189,248,0.22);
    }
    .exp-status { text-align: center; font-size: 13px; color: var(--accent-1); margin-top: 12px; min-height: 18px; font-weight: 600; }

    @media (max-width: 1020px) {
      .editor-layout { grid-template-columns: 1fr; }
      .editor-sidebar { max-height: none; }
      .preview-stage { padding: 12px; justify-content: flex-start; }
    }
  `;
  document.head.appendChild(style);
})();

/* ================= 1. THEME & TYPING ================= */
function initTheme() {
  const saved = localStorage.getItem("dila_cv_theme") || "dark";
  document.documentElement.setAttribute("data-theme", saved);
  updateThemeBtn(saved);
}
function toggleTheme() {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("dila_cv_theme", next);
  updateThemeBtn(next);
}
function updateThemeBtn(theme) {
  document.getElementById("themeIcon").textContent = theme === "dark" ? "☀️" : "🌙";
  document.getElementById("themeText").textContent = theme === "dark" ? "Light" : "Dark";
}

function runTypingAnimation() {
  const el = document.getElementById("typedText");
  const cursor = document.getElementById("typingCursor");
  const card = document.getElementById("countryCard");
  const text = "Welcome to International Free CV Maker";
  el.textContent = "";
  let i = 0;
  const timer = setInterval(() => {
    el.textContent += text.charAt(i++);
    if (i >= text.length) {
      clearInterval(timer);
      setTimeout(() => {
        cursor.classList.add("done");
        card.classList.remove("hidden-up");
        card.classList.add("show-card");
      }, 300);
    }
  }, 40);
}

/* ================= 2. COUNTRIES & STANDARDS ================= */
const COUNTRY_STANDARDS = {
  SOUTH_ASIA: { label: "South Asia Standard", rule: "Includes Photo, NIC/DOB, O/L & A/L Education, and Non-Related Referees.", showPhoto: true, showPersonal: true, showVisa: false, showReferees: true },
  ATS_WEST:   { label: "ATS Pro (No Photo / DOB)", rule: "Strictly No Photo, No DOB/NIC — Clean ATS-Friendly layout.", showPhoto: false, showPersonal: false, showVisa: false, showReferees: false },
  EUROPE:     { label: "European / Europass Style", rule: "Includes Photo, Nationality, and CEFR Language Levels (A1–C2).", showPhoto: true, showPersonal: true, showVisa: false, showReferees: false },
  GULF:       { label: "Middle East / Gulf Standard", rule: "Highlights Photo, Visa Status, Nationality & Driving License.", showPhoto: true, showPersonal: true, showVisa: true, showReferees: true },
  GLOBAL:     { label: "International Standard", rule: "Balanced modern CV layout for global applications.", showPhoto: true, showPersonal: false, showVisa: false, showReferees: true }
};

const SOUTH_ASIA_CODES = new Set(["LK","IN","PK","BD","NP","MV","BT"]);
const ATS_WEST_CODES   = new Set(["GB","US","CA","AU","NZ","IE"]);
const EUROPE_CODES     = new Set(["DE","FR","IT","ES","NL","BE","AT","CH","SE","NO","DK","FI","PL","PT","CZ","HU","RO","GR","HR","SK","SI","BG","EE","LV","LT","LU","MT","CY"]);
const GULF_CODES       = new Set(["AE","QA","SA","KW","OM","BH"]);

const getFlag = c => c.toUpperCase().replace(/./g, ch => String.fromCodePoint(127397 + ch.charCodeAt(0)));
const getStdKey = c => SOUTH_ASIA_CODES.has(c) ? "SOUTH_ASIA" : ATS_WEST_CODES.has(c) ? "ATS_WEST" : EUROPE_CODES.has(c) ? "EUROPE" : GULF_CODES.has(c) ? "GULF" : "GLOBAL";

const RAW_COUNTRIES = [
  "AF:Afghanistan","AL:Albania","DZ:Algeria","AD:Andorra","AO:Angola","AR:Argentina","AM:Armenia","AU:Australia","AT:Austria","AZ:Azerbaijan",
  "BH:Bahrain","BD:Bangladesh","BY:Belarus","BE:Belgium","BT:Bhutan","BO:Bolivia","BA:Bosnia","BR:Brazil","BN:Brunei","BG:Bulgaria",
  "KH:Cambodia","CA:Canada","CL:Chile","CN:China","CO:Colombia","CR:Costa Rica","HR:Croatia","CU:Cuba","CY:Cyprus","CZ:Czech Republic",
  "DK:Denmark","DO:Dominican Republic","EC:Ecuador","EG:Egypt","EE:Estonia","ET:Ethiopia","FJ:Fiji","FI:Finland","FR:France",
  "GE:Georgia","DE:Germany","GH:Ghana","GR:Greece","GT:Guatemala","HU:Hungary","IS:Iceland","IN:India","ID:Indonesia","IR:Iran","IQ:Iraq","IE:Ireland","IL:Israel","IT:Italy",
  "JM:Jamaica","JP:Japan","JO:Jordan","KZ:Kazakhstan","KE:Kenya","KR:South Korea","KW:Kuwait","LA:Laos","LV:Latvia","LB:Lebanon","LT:Lithuania","LU:Luxembourg",
  "MY:Malaysia","MV:Maldives","MT:Malta","MX:Mexico","MD:Moldova","MN:Mongolia","MA:Morocco","MM:Myanmar","NP:Nepal","NL:Netherlands","NZ:New Zealand","NG:Nigeria","NO:Norway","OM:Oman",
  "PK:Pakistan","PA:Panama","PY:Paraguay","PE:Peru","PH:Philippines","PL:Poland","PT:Portugal","QA:Qatar","RO:Romania","RU:Russia",
  "SA:Saudi Arabia","RS:Serbia","SG:Singapore","SK:Slovakia","SI:Slovenia","ZA:South Africa","ES:Spain","LK:Sri Lanka","SE:Sweden","CH:Switzerland",
  "TW:Taiwan","TH:Thailand","TN:Tunisia","TR:Turkey","UA:Ukraine","AE:United Arab Emirates","GB:United Kingdom","US:United States","UY:Uruguay","UZ:Uzbekistan","VE:Venezuela","VN:Vietnam","ZW:Zimbabwe"
];

const ALL_COUNTRIES = RAW_COUNTRIES.map(item => {
  const [code, name] = item.split(":");
  const stdKey = getStdKey(code);
  return { code, name, flag: getFlag(code), stdKey, std: COUNTRY_STANDARDS[stdKey] };
});

/* ================= 3. ALL 16 PRO TEMPLATES ================= */
const TEMPLATES = [
  { id: "slate-exec",    name: "Slate Executive",    badge: "Classic Pro",  layout: "sidebar", primary: "#253142", accent: "#0ea5e9", shape: "square",  font: "Georgia, serif" },
  { id: "gold-diamond",  name: "Black & Gold Luxury",badge: "Diamond Photo",layout: "sidebar", primary: "#141414", accent: "#c59b27", shape: "diamond", font: "'Outfit', sans-serif" },
  { id: "maroon-pro",    name: "Deep Maroon Classic",badge: "Sri Lanka Fav",layout: "sidebar", primary: "#5b0606", accent: "#b91c1c", shape: "circle",  font: "Georgia, serif" },
  { id: "teal-banner",   name: "Teal Corporate",     badge: "Modern Wave",  layout: "sidebar", primary: "#0e6b88", accent: "#06b6d4", shape: "square",  font: "'Outfit', sans-serif" },
  { id: "dark-studio",   name: "Full Dark Creative", badge: "Dark Mode CV", layout: "dark",    primary: "#111111", accent: "#4b5563", shape: "square",  font: "'Space Grotesk', sans-serif" },
  { id: "teal-ribbon",   name: "Teal & Gold Ribbon", badge: "Executive",    layout: "ribbon",  primary: "#1a434e", accent: "#c5a059", shape: "circle",  font: "'Outfit', sans-serif" },
  { id: "hex-modern",    name: "Hexagon Modern",     badge: "Creative Pro", layout: "hex",     primary: "#1f2428", accent: "#0d9488", shape: "hexagon", font: "'Outfit', sans-serif" },
  { id: "exec-navy",     name: "Executive Navy",     badge: "Most Popular", layout: "header",  primary: "#1e3a8a", accent: "#38bdf8", shape: "circle",  font: "'Outfit', sans-serif" },
  { id: "modern-split",  name: "Emerald Split",      badge: "2-Column",     layout: "sidebar", primary: "#047857", accent: "#10b981", shape: "circle",  font: "'Outfit', sans-serif" },
  { id: "ats-clean",     name: "Minimalist ATS",     badge: "ATS 100%",     layout: "ats",     primary: "#0f172a", accent: "#2563eb", shape: "circle",  font: "'Outfit', sans-serif" },
  { id: "royal-corp",    name: "Royal Corporate",    badge: "Corporate",    layout: "border",  primary: "#1d4ed8", accent: "#3b82f6", shape: "square",  font: "'Outfit', sans-serif" },
  { id: "creative-pro",  name: "Creative Studio",    badge: "Modern",       layout: "header",  primary: "#0e7490", accent: "#22d3ee", shape: "circle",  font: "'Outfit', sans-serif" },
  { id: "europass-pro",  name: "Europass Pro",       badge: "EU Standard",  layout: "sidebar", primary: "#4338ca", accent: "#818cf8", shape: "circle",  font: "'Outfit', sans-serif" },
  { id: "tech-dark",     name: "Tech Developer",     badge: "IT & Tech",    layout: "header",  primary: "#6d28d9", accent: "#c084fc", shape: "square",  font: "'Space Grotesk', sans-serif" },
  { id: "elegant-serif", name: "Elegant Classic",    badge: "Academic",     layout: "ats",     primary: "#9f1239", accent: "#e11d48", shape: "circle",  font: "Georgia, serif" },
  { id: "compact-grid",  name: "Amber Executive",    badge: "1-Page Fit",   layout: "sidebar", primary: "#b45309", accent: "#f59e0b", shape: "square",  font: "'Outfit', sans-serif" }
];

/* ================= 4. CV DATA STATE ================= */
const DEFAULT_AVATAR = "data:image/svg+xml;utf8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#cbd5e1"/><circle cx="60" cy="44" r="22" fill="#64748b"/><path d="M20 112c4-24 22-36 40-36s36 12 40 36" fill="#64748b"/></svg>`);

let selectedCountry = ALL_COUNTRIES.find(c => c.code === "LK");
let currentTpl = TEMPLATES[0];
let exportFormat = "pdf";
let exportQuality = "high";

let cvData = {
  photo: DEFAULT_AVATAR,
  showPhoto: true,
  photoShape: "square",
  primaryColor: "#253142",
  accentColor: "#0ea5e9",
  fontFamily: "'Outfit', sans-serif",
  fontSize: 13,
  name: "KAMAL PERERA",
  role: "Software Engineering Undergraduate",
  phone: "+94 77 123 4567",
  email: "kamal.perera@email.com",
  address: "45/2, Galle Road, Colombo 04, Sri Lanka",
  linkedin: "linkedin.com/in/kamalperera",
  dob: "15/04/2001",
  nic: "200110501234",
  nationality: "Sri Lankan",
  civilStatus: "Single",
  visaStatus: "Employment Visa / Ready to Relocate",
  summary: "Motivated and detail-oriented professional with strong problem-solving skills and hands-on experience in modern projects. Passionate about delivering high-quality work in fast-paced international environments.",
  experience: "Software Intern — TechNova Solutions (2024 – Present)\n• Built responsive web applications and automated client workflows.\n• Collaborated with senior engineers to improve performance by 30%.\n\nJunior Designer — Creative Studio (2022 – 2024)\n• Designed brand identities, UI prototypes, and marketing assets.",
  education: "BSc (Hons) in Software Engineering (2022 – 2026)\nState University of Technology\n\nG.C.E. Advanced Level & Ordinary Level\nNational College, Kurunegala",
  skills: "JavaScript, Python, HTML & CSS, UI/UX Design, Project Management, Communication",
  languages: "English (Fluent), Sinhala (Native), German (Basic A1)",
  referees: "Dr. Nuwan Silva — Senior Lecturer\nState University of Technology | Tel: +94 77 111 2222\n\nMr. Sanjeewa Perera — Software Architect\nTechNova Solutions | Tel: +94 77 333 4444"
};

/* ================= 5. RENDER CV HTML ENGINE ================= */
function renderCVPaperHTML(tpl, data, std) {
  const P = data.primaryColor || tpl.primary;
  const A = data.accentColor || tpl.accent;
  const showPic = data.showPhoto;
  const shapeCls = "shape-" + (data.photoShape || tpl.shape);
  const skillsArr = data.skills.split(",").map(s => s.trim()).filter(Boolean);
  const langsArr = data.languages.split(",").map(s => s.trim()).filter(Boolean);

  const personalHTML = std.showPersonal ? `
    <div style="margin-top:12px;">
      <div style="font-weight:800; letter-spacing:1px; font-size:0.9em; border-bottom:1px solid rgba(255,255,255,0.25); padding-bottom:4px; margin-bottom:6px;">PERSONAL INFO</div>
      <div style="font-size:0.88em; opacity:0.92;">
        ${data.dob ? `<div><strong>DOB:</strong> ${data.dob}</div>` : ""}
        ${data.nic ? `<div><strong>NIC:</strong> ${data.nic}</div>` : ""}
        ${data.nationality ? `<div><strong>Nationality:</strong> ${data.nationality}</div>` : ""}
        ${data.civilStatus ? `<div><strong>Status:</strong> ${data.civilStatus}</div>` : ""}
        ${std.showVisa && data.visaStatus ? `<div><strong>Visa:</strong> ${data.visaStatus}</div>` : ""}
      </div>
    </div>` : "";

  const refBlock = std.showReferees && data.referees ? `
    <div style="margin-top:16px;">
      <div style="font-weight:800; color:${P}; letter-spacing:1px; border-bottom:2px solid ${A}; padding-bottom:3px; margin-bottom:8px;">REFERENCES</div>
      <div class="cv-pre" style="font-size:0.9em;">${data.referees}</div>
    </div>` : "";

  if (tpl.layout === "hex") {
    return `
      <div style="min-height:1123px; background:#f8fafc; display:flex; flex-direction:column;">
        <div style="background:${P}; color:#fff; padding:32px 36px 55px; text-align:center; clip-path: polygon(0 0, 100% 0, 100% 78%, 50% 100%, 0 78%);">
          <div style="font-size:2.1em; font-weight:800; letter-spacing:2px;">${data.name}</div>
          <div style="font-size:1em; color:${A}; letter-spacing:2px; text-transform:uppercase; margin-top:4px;">${data.role}</div>
        </div>
        ${showPic ? `<div style="margin:-58px auto 10px; z-index:2; background:#fff; padding:5px;" class="${shapeCls}"><img src="${data.photo}" class="cv-photo ${shapeCls}" style="width:125px;height:125px;"></div>` : `<div style="height:18px;"></div>`}
        <div style="text-align:center; font-size:0.88em; color:#475569; margin-bottom:18px;">
          📍 ${data.address} &nbsp;|&nbsp; 📞 ${data.phone} &nbsp;|&nbsp; ✉️ ${data.email}
        </div>
        <div style="display:grid; grid-template-columns:1.25fr 1fr; gap:28px; padding:10px 36px 36px;">
          <div>
            <div style="font-weight:800; color:${A}; letter-spacing:1px; border-bottom:2px solid ${A}; padding-bottom:4px; margin-bottom:8px;">PROFILE</div>
            <div class="cv-pre" style="margin-bottom:16px;">${data.summary}</div>
            <div style="font-weight:800; color:${A}; letter-spacing:1px; border-bottom:2px solid ${A}; padding-bottom:4px; margin-bottom:8px;">EXPERIENCE</div>
            <div class="cv-pre" style="margin-bottom:16px;">${data.experience}</div>
            ${refBlock}
          </div>
          <div>
            <div style="font-weight:800; color:${A}; letter-spacing:1px; border-bottom:2px solid ${A}; padding-bottom:4px; margin-bottom:8px;">EDUCATION</div>
            <div class="cv-pre" style="margin-bottom:16px;">${data.education}</div>
            <div style="font-weight:800; color:${A}; letter-spacing:1px; border-bottom:2px solid ${A}; padding-bottom:4px; margin-bottom:8px;">SKILLS</div>
            ${skillsArr.map(s => `<div style="margin-bottom:8px;"><div style="font-size:0.9em;font-weight:600;">${s}</div><div style="height:6px;background:#e2e8f0;border-radius:4px;margin-top:3px;"><div style="width:82%;height:100%;background:${A};border-radius:4px;"></div></div></div>`).join("")}
            <div style="font-weight:800; color:${A}; letter-spacing:1px; border-bottom:2px solid ${A}; padding-bottom:4px; margin:16px 0 8px;">LANGUAGES</div>
            ${langsArr.map(l => `<div style="font-size:0.9em;margin-bottom:4px;">• ${l}</div>`).join("")}
          </div>
        </div>
      </div>`;
  }

  if (tpl.layout === "dark") {
    return `
      <div style="min-height:1123px; background:${P}; color:#f8fafc; display:grid; grid-template-columns:280px 1fr;">
        <div style="padding:32px 24px; border-right:1px solid rgba(255,255,255,0.12);">
          ${showPic ? `<img src="${data.photo}" class="cv-photo ${shapeCls}" style="width:155px;height:155px;margin:0 auto 24px;border:3px solid ${A};">` : ""}
          <div style="background:${A}; color:#fff; padding:5px 10px; font-weight:800; letter-spacing:1px; margin-bottom:10px;">ABOUT ME</div>
          <div class="cv-pre" style="font-size:0.88em; color:#cbd5e1; margin-bottom:20px;">${data.summary}</div>
          <div style="background:${A}; color:#fff; padding:5px 10px; font-weight:800; letter-spacing:1px; margin-bottom:10px;">SKILLS</div>
          <ul class="cv-ul" style="font-size:0.88em; color:#e2e8f0; margin-bottom:20px;">${skillsArr.map(s => `<li>${s}</li>`).join("")}</ul>
          <div style="background:${A}; color:#fff; padding:5px 10px; font-weight:800; letter-spacing:1px; margin-bottom:10px;">CONTACT</div>
          <div style="font-size:0.85em; color:#cbd5e1;">📞 ${data.phone}<br>✉️ ${data.email}<br>📍 ${data.address}</div>
          ${personalHTML}
        </div>
        <div style="padding:36px 32px; background:rgba(255,255,255,0.03);">
          <div style="font-size:2.4em; font-weight:800; letter-spacing:1px;">${data.name}</div>
          <div style="font-size:1.05em; color:#94a3b8; margin-bottom:24px;">${data.role}</div>
          <div style="background:#fff; color:#0f172a; padding:6px 14px; font-weight:800; letter-spacing:1px; margin-bottom:10px;">EXPERIENCE</div>
          <div class="cv-pre" style="color:#e2e8f0; margin-bottom:22px;">${data.experience}</div>
          <div style="background:#fff; color:#0f172a; padding:6px 14px; font-weight:800; letter-spacing:1px; margin-bottom:10px;">EDUCATION</div>
          <div class="cv-pre" style="color:#e2e8f0; margin-bottom:22px;">${data.education}</div>
          <div style="background:#fff; color:#0f172a; padding:6px 14px; font-weight:800; letter-spacing:1px; margin-bottom:10px;">LANGUAGES</div>
          <div style="color:#e2e8f0; margin-bottom:22px;">${langsArr.join("  •  ")}</div>
          ${std.showReferees && data.referees ? `<div style="background:#fff; color:#0f172a; padding:6px 14px; font-weight:800; letter-spacing:1px; margin-bottom:10px;">REFERENCES</div><div class="cv-pre" style="color:#e2e8f0;">${data.referees}</div>` : ""}
        </div>
      </div>`;
  }

  if (tpl.layout === "ribbon") {
    return `
      <div style="min-height:1123px; background:#fff; display:flex; flex-direction:column;">
        <div style="background:${P}; color:#fff; padding:28px 34px; display:flex; gap:24px; align-items:center; border-bottom:8px solid ${A};">
          ${showPic ? `<img src="${data.photo}" class="cv-photo ${shapeCls}" style="width:125px;height:125px;border:4px solid ${A};">` : ""}
          <div>
            <div style="font-size:2.2em; font-weight:800; color:${A}; letter-spacing:1.5px;">${data.name}</div>
            <div style="font-size:1.05em; opacity:0.9; margin-bottom:8px;">${data.role}</div>
            <div class="cv-pre" style="font-size:0.88em; opacity:0.88;">${data.summary}</div>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:255px 1fr; flex:1;">
          <div style="background:${P}; color:#fff; padding:24px 20px;">
            <div style="font-size:0.86em; margin-bottom:18px; line-height:1.7;">📞 ${data.phone}<br>✉️ ${data.email}<br>📍 ${data.address}<br>🔗 ${data.linkedin}</div>
            <div style="border:2px solid ${A}; border-radius:999px; text-align:center; padding:4px; font-weight:800; letter-spacing:1px; margin-bottom:10px;">SKILLS</div>
            <ul class="cv-ul" style="font-size:0.88em; margin-bottom:18px;">${skillsArr.map(s => `<li>${s}</li>`).join("")}</ul>
            <div style="border:2px solid ${A}; border-radius:999px; text-align:center; padding:4px; font-weight:800; letter-spacing:1px; margin-bottom:10px;">LANGUAGES</div>
            <ul class="cv-ul" style="font-size:0.88em;">${langsArr.map(l => `<li>${l}</li>`).join("")}</ul>
            ${personalHTML}
          </div>
          <div style="padding:26px 30px;">
            <div style="background:${A}; color:#fff; border-radius:999px; text-align:center; padding:6px; font-weight:800; letter-spacing:1.5px; margin-bottom:12px;">EXPERIENCE</div>
            <div class="cv-pre" style="margin-bottom:22px;">${data.experience}</div>
            <div style="background:${A}; color:#fff; border-radius:999px; text-align:center; padding:6px; font-weight:800; letter-spacing:1.5px; margin-bottom:12px;">EDUCATION</div>
            <div class="cv-pre" style="margin-bottom:22px;">${data.education}</div>
            ${refBlock}
          </div>
        </div>
      </div>`;
  }

  if (tpl.layout === "header") {
    return `
      <div style="min-height:1123px; background:#fff; display:flex; flex-direction:column;">
        <div style="background:linear-gradient(135deg,${P},${A}); color:#fff; padding:34px 40px; display:flex; gap:24px; align-items:center;">
          ${showPic ? `<img src="${data.photo}" class="cv-photo ${shapeCls}" style="width:110px;height:110px;border:3px solid rgba(255,255,255,0.85);">` : ""}
          <div>
            <div style="font-size:2.3em; font-weight:800; letter-spacing:1px;">${data.name}</div>
            <div style="font-size:1.1em; opacity:0.92; margin-top:2px;">${data.role}</div>
            <div style="font-size:0.88em; opacity:0.88; margin-top:8px;">📞 ${data.phone} &nbsp;•&nbsp; ✉️ ${data.email} &nbsp;•&nbsp; 📍 ${data.address}</div>
          </div>
        </div>
        <div style="padding:30px 40px;">
          <div style="font-weight:800; color:${P}; letter-spacing:1px; border-bottom:2px solid ${A}; padding-bottom:4px; margin-bottom:8px;">PROFILE SUMMARY</div>
          <div class="cv-pre" style="margin-bottom:18px;">${data.summary}</div>
          <div style="font-weight:800; color:${P}; letter-spacing:1px; border-bottom:2px solid ${A}; padding-bottom:4px; margin-bottom:8px;">WORK EXPERIENCE</div>
          <div class="cv-pre" style="margin-bottom:18px;">${data.experience}</div>
          <div style="font-weight:800; color:${P}; letter-spacing:1px; border-bottom:2px solid ${A}; padding-bottom:4px; margin-bottom:8px;">EDUCATION</div>
          <div class="cv-pre" style="margin-bottom:18px;">${data.education}</div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:24px;">
            <div>
              <div style="font-weight:800; color:${P}; letter-spacing:1px; border-bottom:2px solid ${A}; padding-bottom:4px; margin-bottom:8px;">SKILLS</div>
              <div style="display:flex; flex-wrap:wrap; gap:6px;">${skillsArr.map(s => `<span style="background:#f1f5f9;color:${P};padding:3px 9px;border-radius:5px;font-weight:600;font-size:0.88em;">${s}</span>`).join("")}</div>
            </div>
            <div>
              <div style="font-weight:800; color:${P}; letter-spacing:1px; border-bottom:2px solid ${A}; padding-bottom:4px; margin-bottom:8px;">LANGUAGES</div>
              <div>${langsArr.join(" • ")}</div>
            </div>
          </div>
          ${refBlock}
        </div>
      </div>`;
  }

  if (tpl.layout === "ats" || tpl.layout === "border") {
    const borderLeft = tpl.layout === "border" ? `border-left:14px solid ${P};` : "";
    return `
      <div style="min-height:1123px; padding:38px 44px; ${borderLeft}">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2.5px solid ${P}; padding-bottom:16px; margin-bottom:18px;">
          <div>
            <div style="font-size:2.2em; font-weight:800; color:${P};">${data.name}</div>
            <div style="font-size:1.1em; color:${A}; font-weight:600;">${data.role}</div>
            <div style="font-size:0.88em; color:#475569; margin-top:6px;">${data.phone} &nbsp;•&nbsp; ${data.email} &nbsp;•&nbsp; ${data.address}</div>
          </div>
          ${showPic ? `<img src="${data.photo}" class="cv-photo ${shapeCls}" style="width:95px;height:95px;border:2px solid ${A};">` : ""}
        </div>
        <div style="font-weight:800; color:${P}; letter-spacing:1px; margin-bottom:6px;">PROFESSIONAL SUMMARY</div>
        <div class="cv-pre" style="margin-bottom:18px;">${data.summary}</div>
        <div style="font-weight:800; color:${P}; letter-spacing:1px; border-bottom:1px solid #cbd5e1; padding-bottom:3px; margin-bottom:8px;">WORK EXPERIENCE</div>
        <div class="cv-pre" style="margin-bottom:18px;">${data.experience}</div>
        <div style="font-weight:800; color:${P}; letter-spacing:1px; border-bottom:1px solid #cbd5e1; padding-bottom:3px; margin-bottom:8px;">EDUCATION</div>
        <div class="cv-pre" style="margin-bottom:18px;">${data.education}</div>
        <div style="font-weight:800; color:${P}; letter-spacing:1px; border-bottom:1px solid #cbd5e1; padding-bottom:3px; margin-bottom:8px;">SKILLS & LANGUAGES</div>
        <div style="margin-bottom:6px;"><strong>Skills:</strong> ${skillsArr.join(" • ")}</div>
        <div><strong>Languages:</strong> ${langsArr.join(" • ")}</div>
        ${refBlock}
      </div>`;
  }

  const isGold = tpl.id === "gold-diamond";
  const isTeal = tpl.id === "teal-banner";
  const headBg = isTeal ? `background:linear-gradient(90deg,${P},${A}); color:#fff; padding:24px 30px; margin:-30px -30px 20px;` : `margin-bottom:20px; border-bottom:2px solid ${A}; padding-bottom:12px;`;
  const sideHeadingColor = isGold ? A : "#ffffff";

  return `
    <div style="min-height:1123px; display:grid; grid-template-columns:260px 1fr;">
      <div style="background:${P}; color:#f8fafc; padding:30px 22px; border-right:${isGold ? `4px solid ${A}` : "none"};">
        ${showPic ? `<div style="display:flex;justify-content:center;margin-bottom:22px;"><img src="${data.photo}" class="cv-photo ${shapeCls}" style="width:128px;height:128px;border:3px solid ${A};"></div>` : ""}
        <div style="font-weight:800; color:${sideHeadingColor}; letter-spacing:1px; border-bottom:1px solid rgba(255,255,255,0.25); padding-bottom:4px; margin-bottom:8px;">CONTACT</div>
        <div style="font-size:0.86em; line-height:1.65; margin-bottom:16px;">
          <div>📍 ${data.address}</div>
          <div>📞 ${data.phone}</div>
          <div>✉️ ${data.email}</div>
          ${data.linkedin ? `<div>🔗 ${data.linkedin}</div>` : ""}
        </div>
        ${personalHTML}
        <div style="font-weight:800; color:${sideHeadingColor}; letter-spacing:1px; border-bottom:1px solid rgba(255,255,255,0.25); padding-bottom:4px; margin:16px 0 8px;">SKILLS</div>
        <ul class="cv-ul" style="font-size:0.88em;">${skillsArr.map(s => `<li>${s}</li>`).join("")}</ul>
        <div style="font-weight:800; color:${sideHeadingColor}; letter-spacing:1px; border-bottom:1px solid rgba(255,255,255,0.25); padding-bottom:4px; margin:16px 0 8px;">LANGUAGES</div>
        <ul class="cv-ul" style="font-size:0.88em;">${langsArr.map(l => `<li>${l}</li>`).join("")}</ul>
      </div>
      <div style="padding:30px; background:#ffffff;">
        <div style="${headBg}">
          <div style="font-size:2.1em; font-weight:800; letter-spacing:1.2px; color:${isTeal ? "#fff" : P};">${data.name}</div>
          <div style="font-size:1.05em; color:${isTeal ? "#e0f2fe" : A}; font-weight:600; margin-top:2px;">${data.role}</div>
        </div>
        <div style="font-weight:800; color:${isGold ? A : P}; letter-spacing:1px; border-bottom:2px solid ${A}; padding-bottom:3px; margin-bottom:8px;">PROFILE SUMMARY</div>
        <div class="cv-pre" style="margin-bottom:18px;">${data.summary}</div>
        <div style="font-weight:800; color:${isGold ? A : P}; letter-spacing:1px; border-bottom:2px solid ${A}; padding-bottom:3px; margin-bottom:8px;">WORK EXPERIENCE</div>
        <div class="cv-pre" style="margin-bottom:18px;">${data.experience}</div>
        <div style="font-weight:800; color:${isGold ? A : P}; letter-spacing:1px; border-bottom:2px solid ${A}; padding-bottom:3px; margin-bottom:8px;">EDUCATION</div>
        <div class="cv-pre" style="margin-bottom:18px;">${data.education}</div>
        ${refBlock}
      </div>
    </div>`;
}

/* ================= 6. CREATE EDITOR + EXPORT MODAL IN DOM ================= */
(function buildEditorDOM() {
  const sec = document.createElement("section");
  sec.id = "screenEditor";
  sec.className = "screen";
  sec.innerHTML = `
    <div class="editor-topbar liquid-glass-sm">
      <div class="editor-actions">
        <button class="ed-btn" onclick="backToGallery()">← Templates</button>
        <select id="edTplSwitch" class="ed-btn" onchange="switchTemplateLive(this.value)"></select>
      </div>
      <div class="editor-actions">
        <span id="edCountryTag" style="font-size:13px; font-weight:700; color:var(--accent-1);"></span>
        <button class="ed-btn-pdf" onclick="openExportModal()">⬇ Export CV (PDF / JPG / PNG)</button>
      </div>
    </div>

    <div class="editor-layout">
      <div class="editor-sidebar liquid-glass">

        <div class="ed-section">
          <div class="ed-sec-title">🎨 Design &amp; Colors</div>
          <div class="color-row" style="margin-bottom:10px;">
            <label class="color-picker-wrap">Primary <input type="color" id="inPrimary" oninput="updateStyle('primaryColor', this.value)"></label>
            <label class="color-picker-wrap">Accent <input type="color" id="inAccent" oninput="updateStyle('accentColor', this.value)"></label>
            <span class="swatch" style="background:#253142" onclick="applyPreset('#253142','#0ea5e9')"></span>
            <span class="swatch" style="background:#141414" onclick="applyPreset('#141414','#c59b27')"></span>
            <span class="swatch" style="background:#5b0606" onclick="applyPreset('#5b0606','#b91c1c')"></span>
            <span class="swatch" style="background:#0e6b88" onclick="applyPreset('#0e6b88','#06b6d4')"></span>
            <span class="swatch" style="background:#1a434e" onclick="applyPreset('#1a434e','#c5a059')"></span>
          </div>
          <div class="ed-row">
            <div class="ed-field">
              <label>Font Style</label>
              <select id="inFont" onchange="updateStyle('fontFamily', this.value)">
                <option value="'Outfit', sans-serif">Modern Sans (Outfit)</option>
                <option value="Georgia, serif">Classic Serif (Georgia)</option>
                <option value="'Space Grotesk', sans-serif">Tech Modern</option>
              </select>
            </div>
            <div class="ed-field">
              <label>Photo Shape</label>
              <select id="inShape" onchange="updateStyle('photoShape', this.value)">
                <option value="circle">Circle</option>
                <option value="square">Square</option>
                <option value="diamond">Diamond</option>
                <option value="hexagon">Hexagon</option>
              </select>
            </div>
          </div>
          <div class="ed-row" style="align-items:center; margin-top:6px;">
            <div class="ed-field">
              <label>Upload Photo</label>
              <input type="file" accept="image/*" onchange="uploadPhoto(event)" style="font-size:11px; color:var(--muted);">
            </div>
            <div class="ed-field">
              <label><input type="checkbox" id="inShowPhoto" onchange="updateStyle('showPhoto', this.checked)"> Show Photo</label>
            </div>
          </div>
        </div>

        <div class="ed-section">
          <div class="ed-sec-title">👤 Basic Details</div>
          <div class="ed-field"><label>Full Name</label><input type="text" id="inName" oninput="updateField('name', this.value)"></div>
          <div class="ed-field"><label>Job Title / Role</label><input type="text" id="inRole" oninput="updateField('role', this.value)"></div>
          <div class="ed-row">
            <div class="ed-field"><label>Phone</label><input type="text" id="inPhone" oninput="updateField('phone', this.value)"></div>
            <div class="ed-field"><label>Email</label><input type="text" id="inEmail" oninput="updateField('email', this.value)"></div>
          </div>
          <div class="ed-field"><label>Address</label><input type="text" id="inAddress" oninput="updateField('address', this.value)"></div>
          <div class="ed-field"><label>LinkedIn / Website</label><input type="text" id="inLinkedin" oninput="updateField('linkedin', this.value)"></div>
        </div>

        <div class="ed-section" id="secPersonal">
          <div class="ed-sec-title">🪪 Personal / Country Fields</div>
          <div class="ed-row">
            <div class="ed-field"><label>Date of Birth</label><input type="text" id="inDob" oninput="updateField('dob', this.value)"></div>
            <div class="ed-field"><label>NIC / ID No</label><input type="text" id="inNic" oninput="updateField('nic', this.value)"></div>
          </div>
          <div class="ed-row">
            <div class="ed-field"><label>Nationality</label><input type="text" id="inNat" oninput="updateField('nationality', this.value)"></div>
            <div class="ed-field"><label>Civil Status</label><input type="text" id="inCivil" oninput="updateField('civilStatus', this.value)"></div>
          </div>
          <div class="ed-field"><label>Visa Status (For Gulf/Abroad)</label><input type="text" id="inVisa" oninput="updateField('visaStatus', this.value)"></div>
        </div>

        <div class="ed-section">
          <div class="ed-sec-title">📝 Content Sections</div>
          <div class="ed-field"><label>Profile Summary</label><textarea id="inSummary" oninput="updateField('summary', this.value)"></textarea></div>
          <div class="ed-field"><label>Work Experience</label><textarea id="inExp" style="min-height:110px;" oninput="updateField('experience', this.value)"></textarea></div>
          <div class="ed-field"><label>Education (O/L, A/L, Degree)</label><textarea id="inEdu" oninput="updateField('education', this.value)"></textarea></div>
          <div class="ed-field"><label>Skills (Comma separated)</label><input type="text" id="inSkills" oninput="updateField('skills', this.value)"></div>
          <div class="ed-field"><label>Languages (Comma separated)</label><input type="text" id="inLangs" oninput="updateField('languages', this.value)"></div>
          <div class="ed-field"><label>References</label><textarea id="inRef" oninput="updateField('referees', this.value)"></textarea></div>
        </div>

      </div>

      <div class="preview-stage liquid-glass">
        <div id="liveCvPaper" class="cv-paper"></div>
      </div>
    </div>

    <!-- PRO EXPORT MODAL -->
    <div id="exportOverlay" class="export-overlay" onclick="if(event.target===this) closeExportModal()">
      <div class="export-modal liquid-glass">
        <div class="exp-header">
          <h3>⬇ Export Your CV</h3>
          <button class="exp-close" onclick="closeExportModal()">✕</button>
        </div>

        <span class="exp-label">1. Select Format</span>
        <div class="exp-grid-3">
          <div class="exp-choice active" id="fmt-pdf" onclick="selectExpFormat('pdf')">
            📄<strong>PDF</strong><small>Single A4 Page</small>
          </div>
          <div class="exp-choice" id="fmt-png" onclick="selectExpFormat('png')">
            🖼️<strong>PNG</strong><small>Crisp Image</small>
          </div>
          <div class="exp-choice" id="fmt-jpg" onclick="selectExpFormat('jpg')">
            📷<strong>JPG</strong><small>Small Size</small>
          </div>
        </div>

        <span class="exp-label">2. Select Quality</span>
        <div class="exp-grid-2">
          <div class="exp-choice active" id="qual-high" onclick="selectExpQuality('high')">
            ✨<strong>High Quality</strong><small>Print Ready (HD)</small>
          </div>
          <div class="exp-choice" id="qual-medium" onclick="selectExpQuality('medium')">
            ⚡<strong>Medium Quality</strong><small>Fast / Web Share</small>
          </div>
        </div>

        <button id="runExportBtn" class="primary-btn" onclick="runExport()">
          <span>Download Now</span>
        </button>
        <div id="expStatus" class="exp-status"></div>
      </div>
    </div>
  `;
  document.body.appendChild(sec);
})();

/* ================= 7. PRO EXPORT ENGINE (SINGLE A4 PDF + PNG + JPG) ================= */
function openExportModal() {
  document.getElementById("expStatus").textContent = "";
  document.getElementById("exportOverlay").classList.add("open");
}

function closeExportModal() {
  document.getElementById("exportOverlay").classList.remove("open");
}

function selectExpFormat(fmt) {
  exportFormat = fmt;
  ["pdf", "png", "jpg"].forEach(f => document.getElementById("fmt-" + f).classList.toggle("active", f === fmt));
}

function selectExpQuality(q) {
  exportQuality = q;
  ["high", "medium"].forEach(x => document.getElementById("qual-" + x).classList.toggle("active", x === q));
}

async function runExport() {
  const statusEl = document.getElementById("expStatus");
  const btn = document.getElementById("runExportBtn");
  const paper = document.getElementById("liveCvPaper");

  if (typeof window.html2canvas === "undefined" || (exportFormat === "pdf" && typeof window.jspdf === "undefined")) {
    statusEl.textContent = "⏳ Loading export engine, please try again in 2 seconds...";
    return;
  }

  btn.disabled = true;
  statusEl.textContent = "⏳ Generating your CV... please wait";

  try {
    const scaleVal = exportQuality === "high" ? 3 : 1.5;
    const jpgQual  = exportQuality === "high" ? 0.96 : 0.78;
    const safeName = (cvData.name || "Dila_Net_CV").trim().replace(/[^a-zA-Z0-9]+/g, "_");

    const canvas = await window.html2canvas(paper, {
      scale: scaleVal,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      width: paper.scrollWidth,
      height: paper.scrollHeight,
      windowWidth: 794
    });

    if (exportFormat === "png" || exportFormat === "jpg") {
      const mime = exportFormat === "png" ? "image/png" : "image/jpeg";
      const dataUrl = canvas.toDataURL(mime, jpgQual);
      const link = document.createElement("a");
      link.download = `${safeName}_CV.${exportFormat}`;
      link.href = dataUrl;
      link.click();
    } else {
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation: "p", unit: "mm", format: "a4" });
      const pdfW = 210;
      const pdfH = 297;

      // Exact Single-Page A4 Fit (Never splits into 3 pages!)
      const imgRatio = canvas.width / canvas.height;
      const a4Ratio  = pdfW / pdfH;
      let renderW = pdfW;
      let renderH = pdfW / imgRatio;
      let offsetX = 0;

      if (renderH > pdfH) {
        renderH = pdfH;
        renderW = pdfH * imgRatio;
        offsetX = (pdfW - renderW) / 2;
      }

      const imgData = canvas.toDataURL("image/jpeg", jpgQual);
      pdf.addImage(imgData, "JPEG", offsetX, 0, renderW, renderH, undefined, "FAST");
      pdf.save(`${safeName}_CV.pdf`);
    }

    statusEl.textContent = "✅ Downloaded successfully!";
    setTimeout(() => closeExportModal(), 900);
  } catch (err) {
    console.error(err);
    statusEl.textContent = "❌ Export failed. Please try again.";
  } finally {
    btn.disabled = false;
  }
}

/* ================= 8. GALLERY & EDITOR FUNCTIONS ================= */
function renderTemplateGallery() {
  const grid = document.getElementById("templateGrid");
  const std = selectedCountry.std;

  grid.innerHTML = TEMPLATES.map((tpl, idx) => {
    const sampleData = { ...cvData, primaryColor: tpl.primary, accentColor: tpl.accent, photoShape: tpl.shape, showPhoto: std.showPhoto };
    return `
      <div class="tpl-card" onclick="openEditor('${tpl.id}')">
        <div class="tpl-preview">
          <div class="tpl-mini-scale" style="font-family:${tpl.font};">
            ${renderCVPaperHTML(tpl, sampleData, std)}
          </div>
        </div>
        <div class="tpl-meta">
          <span class="tpl-name">${idx + 1}. ${tpl.name}</span>
          <span class="tpl-badge">${tpl.badge}</span>
        </div>
        <button class="edit-tpl-btn" onclick="event.stopPropagation(); openEditor('${tpl.id}')">✏️ Edit Template</button>
      </div>`;
  }).join("");
}

function openEditor(tplId) {
  currentTpl = TEMPLATES.find(t => t.id === tplId) || TEMPLATES[0];
  cvData.primaryColor = currentTpl.primary;
  cvData.accentColor = currentTpl.accent;
  cvData.photoShape = currentTpl.shape;
  cvData.fontFamily = currentTpl.font;
  cvData.showPhoto = selectedCountry.std.showPhoto;

  const sw = document.getElementById("edTplSwitch");
  sw.innerHTML = TEMPLATES.map(t => `<option value="${t.id}" ${t.id === currentTpl.id ? "selected" : ""}>Template: ${t.name}</option>`).join("");
  document.getElementById("edCountryTag").textContent = `${selectedCountry.flag} ${selectedCountry.name} (${selectedCountry.std.label})`;

  syncInputs();
  renderLiveCV();

  document.getElementById("screenTemplates").classList.remove("active");
  document.getElementById("screenEditor").classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function syncInputs() {
  document.getElementById("inPrimary").value = cvData.primaryColor;
  document.getElementById("inAccent").value = cvData.accentColor;
  document.getElementById("inFont").value = cvData.fontFamily;
  document.getElementById("inShape").value = cvData.photoShape;
  document.getElementById("inShowPhoto").checked = cvData.showPhoto;
  document.getElementById("inName").value = cvData.name;
  document.getElementById("inRole").value = cvData.role;
  document.getElementById("inPhone").value = cvData.phone;
  document.getElementById("inEmail").value = cvData.email;
  document.getElementById("inAddress").value = cvData.address;
  document.getElementById("inLinkedin").value = cvData.linkedin;
  document.getElementById("inDob").value = cvData.dob;
  document.getElementById("inNic").value = cvData.nic;
  document.getElementById("inNat").value = cvData.nationality;
  document.getElementById("inCivil").value = cvData.civilStatus;
  document.getElementById("inVisa").value = cvData.visaStatus;
  document.getElementById("inSummary").value = cvData.summary;
  document.getElementById("inExp").value = cvData.experience;
  document.getElementById("inEdu").value = cvData.education;
  document.getElementById("inSkills").value = cvData.skills;
  document.getElementById("inLangs").value = cvData.languages;
  document.getElementById("inRef").value = cvData.referees;
}

function renderLiveCV() {
  const paper = document.getElementById("liveCvPaper");
  paper.style.setProperty("--cv-font", cvData.fontFamily);
  paper.style.setProperty("--cv-size", cvData.fontSize + "px");
  paper.innerHTML = renderCVPaperHTML(currentTpl, cvData, selectedCountry.std);
}

function updateField(key, val) { cvData[key] = val; renderLiveCV(); }
function updateStyle(key, val) { cvData[key] = val; renderLiveCV(); }
function applyPreset(p, a) {
  cvData.primaryColor = p; cvData.accentColor = a;
  document.getElementById("inPrimary").value = p;
  document.getElementById("inAccent").value = a;
  renderLiveCV();
}
function switchTemplateLive(id) {
  currentTpl = TEMPLATES.find(t => t.id === id) || TEMPLATES[0];
  applyPreset(currentTpl.primary, currentTpl.accent);
  cvData.photoShape = currentTpl.shape;
  document.getElementById("inShape").value = currentTpl.shape;
  renderLiveCV();
}
function uploadPhoto(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => { cvData.photo = ev.target.result; cvData.showPhoto = true; document.getElementById("inShowPhoto").checked = true; renderLiveCV(); };
  reader.readAsDataURL(file);
}
function backToGallery() {
  document.getElementById("screenEditor").classList.remove("active");
  document.getElementById("screenTemplates").classList.add("active");
}

/* ================= 9. COUNTRY SEARCH & NAVIGATION ================= */
const searchInput = document.getElementById("countrySearch");
const dropdown = document.getElementById("countryDropdown");
const clearBtn = document.getElementById("clearSearchBtn");
const nextBtn = document.getElementById("nextBtn");

function renderDropdown(query = "") {
  const q = query.trim().toLowerCase();
  const matches = ALL_COUNTRIES.filter(c => c.name.toLowerCase().includes(q));
  dropdown.innerHTML = matches.length ? matches.slice(0, 40).map(c =>
    `<li onclick="quickSelect('${c.code}')"><span>${c.flag} &nbsp;<strong>${c.name}</strong></span><span class="std-tag">${c.std.label}</span></li>`
  ).join("") : `<li style="color:var(--muted);">No country found</li>`;
  dropdown.classList.add("open");
}

function quickSelect(code) {
  const c = ALL_COUNTRIES.find(x => x.code === code);
  if (!c) return;
  selectedCountry = c;
  searchInput.value = `${c.flag}  ${c.name}`;
  dropdown.classList.remove("open");
  clearBtn.style.display = "block";
  nextBtn.disabled = false;
}

function clearCountry() {
  selectedCountry = null; searchInput.value = "";
  clearBtn.style.display = "none"; nextBtn.disabled = true;
  searchInput.focus(); renderDropdown("");
}

searchInput.addEventListener("focus", () => renderDropdown(""));
searchInput.addEventListener("input", e => {
  selectedCountry = null; nextBtn.disabled = true;
  clearBtn.style.display = e.target.value ? "block" : "none";
  renderDropdown(e.target.value);
});
document.addEventListener("click", e => { if (!e.target.closest(".search-box-wrap")) dropdown.classList.remove("open"); });

function proceedToTemplates() {
  if (!selectedCountry) return;
  const loader = document.getElementById("loaderOverlay");
  document.getElementById("loaderTitle").textContent = `Loading ${selectedCountry.flag} ${selectedCountry.name} Templates...`;
  document.getElementById("loaderSub").textContent = selectedCountry.std.rule;
  loader.classList.add("show");

  setTimeout(() => {
    loader.classList.remove("show");
    document.getElementById("screenWelcome").classList.remove("active");
    document.getElementById("screenTemplates").classList.add("active");
    document.getElementById("bannerFlag").textContent = selectedCountry.flag;
    document.getElementById("bannerTitle").textContent = `${selectedCountry.name} — 16 Pro CV Templates`;
    document.getElementById("bannerRule").textContent = `✅ ${selectedCountry.std.label}: ${selectedCountry.std.rule}`;
    renderTemplateGallery();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, 650);
}

function goHome() {
  document.getElementById("screenTemplates").classList.remove("active");
  document.getElementById("screenEditor").classList.remove("active");
  document.getElementById("screenWelcome").classList.add("active");
}

/* ================= START APP ================= */
initTheme();
runTypingAnimation();