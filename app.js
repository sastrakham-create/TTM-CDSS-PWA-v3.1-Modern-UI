const SYSTEMS = window.TTM_SYSTEMS;
const GLOSSARY = window.TTM_GLOSSARY;
const HERBS = window.TTM_HERBS;
const DISEASES = window.TTM_DISEASES;
const ETIOLOGIES = window.TTM_ETIOLOGIES;
const HEAT_ZONES = window.TTM_HEAT_ZONES;
const OSCE_CASES = window.TTM_OSCE;
const STUDIO = window.TTM_PATHO_STUDIO;

const SAFETY_OPTIONS = [
  { key: "pregnant", label: "🤰 หญิงตั้งครรภ์ / ให้นมบุตร" },
  { key: "fever", label: "🌡️ ผู้ป่วยมีไข้ (≥ 38°C)" },
  { key: "child_u6", label: "👶 เด็กเล็ก (อายุ < 6 ปี)" },
  { key: "child", label: "🧒 เด็ก (อายุ < 12–16 ปี)" },
  { key: "dengue", label: "🦟 สงสัยไข้เลือดออก / ไข้ทับระดู" },
  { key: "gi_obstruction", label: "🚫 ลำไส้อุดตัน / ปวดท้องไม่ทราบสาเหตุ" },
  { key: "biliary_obstruction", label: "🟡 ท่อน้ำดีอุดตัน / นิ่วถุงน้ำดี" },
  { key: "liver_kidney", label: "🫀 โรคตับ / ไตบกพร่อง (ระวังการบูร/เกลือ)" },
  { key: "htn_peptic", label: "🔥 ความดันสูง / โรคหัวใจ / แผลกระเพาะ / กรดไหลย้อน" },
  { key: "anticoagulant", label: "🩸 กินยา Warfarin / Aspirin / Antiplatelets" },
  { key: "piperine_cyp", label: "💊 กิน Phenytoin / Propranolol / Theophylline / Rifampicin" },
  { key: "hypoglycemia_drug", label: "🍬 กินยาลดน้ำตาล / ฉีดอินซูลิน" },
  { key: "cns_depressant", label: "💤 กินยานอนหลับ / ยากันชัก / ยาจิตเวช" },
  { key: "psychiatric_cvd", label: "⚠️ ประวัติจิตเวช / โรคหัวใจรุนแรงคุมไม่ได้" },
  { key: "pollen", label: "🌼 แพ้ละอองเกสรดอกไม้ / แพ้สมุนไพร" },
  { key: "apiaceae_allergy", label: "🌿 แพ้พืชวงศ์ Apiaceae (ยี่หร่า ผักชี)" }
];

let autoPlayTimer = null;

let state = {
  tab: "home",
  viewMode: "pro",
  pathoLayout: "stage", // 'stage' | 'storyboard'
  pathoFullscreen: false,
  autoPlaying: false,
  homeSystem: "all",
  diseaseId: "dyspepsia",
  gate: 2, // Start directly ready for pathophysiology showcase or triage
  redFlagsChecked: {},
  pathoStepIdx: 0,
  treeNodeId: "q1",
  treeHistory: [],
  treeResult: null,
  safetyFlags: {},
  bookmarks: JSON.parse(localStorage.getItem("ttm_cdss_v3_bookmarks") || "[]"),
  notes: JSON.parse(localStorage.getItem("ttm_cdss_v3_notes") || "{}"),
  osceFilter: "all",
  osceAnswers: {}
};

SAFETY_OPTIONS.forEach(o => state.safetyFlags[o.key] = false);

function init() {
  populateDiseaseSwitcher();
  renderSystemPills();
  renderHomeGrid();
  renderEtiologies();
  computeSamutthan();
  renderFormulary();
  renderOsce();
  selectDisease("dyspepsia", false);
  state.gate = 1;
  renderGate();
  setupPWA();
}

function stopAutoPlay() {
  if (autoPlayTimer) {
    clearInterval(autoPlayTimer);
    autoPlayTimer = null;
  }
  state.autoPlaying = false;
}

function toggleAutoPlay() {
  if (state.autoPlaying) {
    stopAutoPlay();
    renderGate();
    return;
  }
  state.autoPlaying = true;
  state.pathoLayout = "stage";
  renderGate();
  autoPlayTimer = setInterval(() => {
    const d = DISEASES[state.diseaseId];
    if (state.tab !== "gates" || state.gate !== 2) {
      stopAutoPlay();
      return;
    }
    state.pathoStepIdx = (state.pathoStepIdx + 1) % d.pathoSteps.length;
    renderGate();
  }, 3200);
}

function setPathoLayout(layout) {
  stopAutoPlay();
  state.pathoLayout = layout;
  renderGate();
}

function togglePathoFullscreen() {
  state.pathoFullscreen = !state.pathoFullscreen;
  renderGate();
}

function populateDiseaseSwitcher() {
  const sel = document.getElementById("diseaseSwitcher");
  sel.innerHTML = SYSTEMS.map(sys => {
    const items = Object.values(DISEASES).filter(d => d.system === sys.id);
    return `<optgroup label="${sys.ico} ${sys.name}">` +
      items.map(d => `<option value="${d.id}">${d.title} (${d.icd})</option>`).join("") +
      `</optgroup>`;
  }).join("");
}

function switchTab(tabId) {
  stopAutoPlay();
  state.pathoFullscreen = false;
  state.tab = tabId;
  document.querySelectorAll(".tab-pane").forEach(el => el.classList.remove("active"));
  document.getElementById("tab-" + tabId).classList.add("active");
  document.querySelectorAll("nav.bottom-nav button").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.tab === tabId);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function setViewMode(mode) {
  state.viewMode = mode;
  document.getElementById("modePro").classList.toggle("active", mode === "pro");
  document.getElementById("modePatient").classList.toggle("active", mode === "patient");
  if (state.tab === "gates") renderGate();
}

// ==================== HOME & SEARCH ====================
function renderSystemPills() {
  const el = document.getElementById("homeSystemPills");
  const allCount = Object.keys(DISEASES).length;
  el.innerHTML = `<button class="sys-pill ${state.homeSystem==='all'?'active':''}" onclick="setHomeSystem('all')">ทั้งหมด (${allCount})</button>` +
    SYSTEMS.map(s => {
      const cnt = Object.values(DISEASES).filter(d => d.system === s.id).length;
      return `<button class="sys-pill ${state.homeSystem===s.id?'active':''}" onclick="setHomeSystem('${s.id}')">${s.ico} ${s.short} (${cnt})</button>`;
    }).join("");
}

function setHomeSystem(sysId) {
  state.homeSystem = sysId;
  renderSystemPills();
  renderHomeGrid();
}

function renderHomeGrid() {
  const grid = document.getElementById("diseaseGrid");
  const list = Object.values(DISEASES).filter(d => state.homeSystem === "all" || d.system === state.homeSystem);
  grid.innerHTML = list.map(d => {
    const sys = SYSTEMS.find(s => s.id === d.system);
    return `<div class="disease-card" style="border-top: 4px solid ${sys.color};">
      <div onclick="openDiseaseFlow('${d.id}', 1)">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap; margin-bottom:4px;">
          <span class="icd-badge" style="margin:0;">${d.icd}</span>
          <span style="font-size:0.73rem; font-weight:700; color:${sys.color};">${sys.ico} ${sys.short}</span>
        </div>
        <h3 style="color:var(--primary); font-size:0.98rem; margin:4px 0;">${d.title}</h3>
        <p style="font-size:0.82rem; color:var(--text-muted); margin-bottom:10px;">${d.subtitle}</p>
      </div>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:6px; border-top:1px solid var(--border); padding-top:8px;">
        <button class="btn btn-sm btn-outline" style="padding:4px 10px; font-size:0.76rem;" onclick="openDiseaseFlow('${d.id}', 2)">⚙️ ดูกลไกโรค (${d.pathoSteps.length} ขั้น)</button>
        <button class="btn btn-sm btn-mid" style="padding:4px 10px; font-size:0.76rem;" onclick="openDiseaseFlow('${d.id}', 1)">ประเมิน 5 ด่าน →</button>
      </div>
    </div>`;
  }).join("");
}

function openDiseaseFlow(id, startGate = 1) {
  selectDisease(id, false);
  state.gate = startGate;
  renderGate();
  switchTab("gates");
}

function runGlobalSearch(q) {
  const box = document.getElementById("globalSearchResults");
  q = q.trim().toLowerCase();
  if (!q) { box.innerHTML = ""; return; }
  let html = "";
  Object.values(DISEASES).forEach(d => {
    if ((d.title + d.subtitle + d.icd + d.defPro + d.scripture).toLowerCase().includes(q)) {
      html += `<div class="check-item" style="justify-content:space-between;" onclick="openDiseaseFlow('${d.id}', 2)">
        <div><strong>🩺 ${d.title}</strong> <span class="icd-badge">${d.icd}</span><div style="font-size:0.8rem;color:var(--text-muted);">${d.subtitle}</div></div>
        <span style="color:var(--primary);font-weight:700;white-space:nowrap;">กลไกโรค →</span>
      </div>`;
    }
  });
  Object.values(HERBS).forEach(h => {
    if ((h.name + h.indication + h.warningsText + h.krasai + h.taste).toLowerCase().includes(q)) {
      html += `<div class="check-item" style="justify-content:space-between;" onclick="openDrugModal('${h.id}')">
        <div><strong>🌿 ${h.name}</strong><div style="font-size:0.8rem;color:var(--text-muted);">${h.indication}</div></div>
        <span style="color:var(--primary);font-weight:700;white-space:nowrap;">ดูยา</span>
      </div>`;
    }
  });
  box.innerHTML = html || `<p style="font-size:0.85rem;color:var(--text-muted);">ไม่พบข้อมูลที่ตรงกับ "${q}"</p>`;
}

// ==================== 5-GATE CLINICAL ENGINE ====================
function selectDisease(id, resetGate = true) {
  stopAutoPlay();
  state.diseaseId = id;
  state.redFlagsChecked = {};
  state.pathoStepIdx = 0;
  state.treeNodeId = DISEASES[id].tree.start;
  state.treeHistory = [];
  state.treeResult = null;
  document.getElementById("diseaseSwitcher").value = id;
  document.getElementById("activeDiseaseTitle").textContent = DISEASES[id].title;
  document.getElementById("activeIcd").textContent = DISEASES[id].icd;
  if (resetGate) state.gate = 1;
  renderGate();
}

function setGate(num) {
  stopAutoPlay();
  state.pathoFullscreen = false;
  state.gate = num;
  renderGate();
}

function renderGate() {
  for (let i = 1; i <= 5; i++) {
    const b = document.getElementById("gbtn-" + i);
    b.classList.remove("active", "done");
    if (i === state.gate) b.classList.add("active");
    else if (i < state.gate) b.classList.add("done");
  }
  const d = DISEASES[state.diseaseId];
  const container = document.getElementById("gateContent");
  if (state.gate === 1) renderGate1(d, container);
  else if (state.gate === 2) renderGate2(d, container);
  else if (state.gate === 3) renderGate3(d, container);
  else if (state.gate === 4) renderGate4(d, container);
  else if (state.gate === 5) renderGate5(d, container);
}

function renderGate1(d, el) {
  const anyChecked = Object.values(state.redFlagsChecked).some(Boolean);
  el.innerHTML = `
    <div class="card">
      <div class="card-title">🚨 ด่านที่ 1: คัดกรองสัญญาณอันตราย (Red Flag Guardrail)</div>
      <p class="subtitle">ตรวจสอบสัญญาณชีพ เกณฑ์รับเข้า/คัดออก และอาการอันตรายก่อนเสมอ หากพบอย่างน้อย 1 ข้อ ให้ส่งต่อแพทย์แผนปัจจุบัน</p>
      ${d.redFlags.map((rf, idx) => {
        const chk = !!state.redFlagsChecked[idx];
        return `<label class="check-item ${chk ? 'checked' : ''}">
          <input type="checkbox" ${chk ? 'checked' : ''} onchange="toggleRedFlag(${idx}, this.checked)">
          <span>${rf}</span>
        </label>`;
      }).join("")}
      ${anyChecked ? `
        <div class="alert-box alert-danger">
          <strong>⛔ พบสัญญาณอันตราย (Red Flag)!</strong><br>
          ไม่แนะนำให้จ่ายยาสมุนไพรหรือทำหัตถการเบื้องต้น กรุณา <strong>ส่งต่อแพทย์แผนปัจจุบัน</strong> เพื่อตรวจวินิจฉัยและรักษาอย่างเร่งด่วน
          <div style="margin-top:10px;">
            <button class="btn btn-sm btn-outline" onclick="setGate(2)">📖 เปิดสตูดิโอกลไกโรค (โหมดศึกษา)</button>
          </div>
        </div>
      ` : `
        <div class="alert-box alert-safe">
          <strong>✅ ไม่พบสัญญาณอันตราย:</strong> ผู้ป่วยอยู่ในเกณฑ์สามารถดูแลด้วยการแพทย์แผนไทยได้
        </div>
        <button class="btn btn-primary" onclick="setGate(2)">ถัดไป: ด่านที่ 2 สตูดิโอกลไกการเกิดโรค →</button>
      `}
    </div>
  `;
}

function toggleRedFlag(idx, val) {
  state.redFlagsChecked[idx] = val;
  renderGate();
}

function linkGlossary(text) {
  let out = text;
  Object.keys(GLOSSARY).forEach(term => {
    out = out.replaceAll(term, `<span class="glossary-pill" onclick="openGlossary('${term}')">${term}</span>`);
  });
  return out;
}

// ==================== UPGRADED GATE 2: PATHOPHYSIOLOGY STUDIO v3 ====================
function renderGate2(d, el) {
  const total = d.pathoSteps.length;
  const idx = Math.min(state.pathoStepIdx, total - 1);
  const step = d.pathoSteps[idx];
  const isPro = state.viewMode === "pro";
  const pct = total > 1 ? (idx / (total - 1)) * 100 : 100;

  let stageHtml = "";
  if (state.pathoLayout === "storyboard") {
    stageHtml = `
      <div class="storyboard-grid">
        ${d.pathoSteps.map((s, i) => `
          <div class="story-tile ${i === idx ? 'active' : ''}" onclick="state.pathoStepIdx=${i}; setPathoLayout('stage');">
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span class="narrative-step-tag" style="margin:0;">ขั้นที่ ${i+1} • ${s.label}</span>
              <span style="font-size:0.74rem; color:var(--primary-mid); font-weight:700;">ขยายดู →</span>
            </div>
            ${STUDIO.buildArtSvg(d, s.svgLevel, true)}
            <p style="font-size:0.84rem; color:var(--text);">${linkGlossary(isPro ? s.pro : s.patient)}</p>
          </div>
        `).join("")}
      </div>
    `;
  } else {
    stageHtml = `
      <!-- Connected Visual Timeline -->
      <div class="timeline-track">
        <div class="timeline-line-bg"></div>
        <div class="timeline-line-fill" style="width: calc((100% - 56px) * ${pct / 100});"></div>
        ${d.pathoSteps.map((s, i) => `
          <button class="tl-node ${i === idx ? 'active' : (i < idx ? 'done' : '')}" onclick="setPathoStep(${i})">
            <span class="tl-dot">${i < idx ? '✓' : i + 1}</span>
            <span class="tl-label">${s.label}</span>
          </button>
        `).join("")}
      </div>

      <!-- Main Visual Studio Split -->
      <div class="split-view">
        <div>
          <div class="svg-stage-card">
            ${STUDIO.buildArtSvg(d, step.svgLevel, false)}
          </div>
          ${STUDIO.renderElementMeters(step.elements)}
        </div>

        <div class="narrative-card">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <span class="narrative-step-tag">ขั้นตอนที่ ${idx + 1} / ${total} • ${step.label}</span>
            <span class="tag ${isPro ? 'tag-earth' : 'tag-safe'}">${isPro ? '🎓 ภาษาวิชาการ/คัมภีร์' : '💚 ภาษาอธิบายผู้ป่วย'}</span>
          </div>

          <div class="narrative-body" style="margin-top:6px;">
            ${linkGlossary(isPro ? step.pro : step.patient)}
          </div>

          <div style="margin-top:14px; padding:12px 14px; background:var(--gold-light); border-left:4px solid var(--gold); border-radius:10px; font-size:0.85rem; color:#4A3728;">
            ${d.extraClinical}
          </div>

          <div style="font-size:0.76rem; color:var(--primary-mid); margin-top:10px;">
            💡 แตะที่คำไฮไลต์สีเขียวเพื่อเปิดคำอธิบายศัพท์คัมภีร์แพทย์แผนไทย
          </div>

          <div class="stage-nav-bar">
            <button class="btn btn-sm btn-outline" ${idx === 0 ? 'disabled style="opacity:0.45;"' : ''} onclick="stepPatho(-1)">◀ ขั้นก่อนหน้า</button>
            <span style="font-size:0.8rem; font-weight:700; color:var(--text-muted);">${idx + 1} / ${total}</span>
            <button class="btn btn-sm btn-mid" onclick="${idx < total - 1 ? 'stepPatho(1)' : 'setGate(3)'}">${idx < total - 1 ? 'ขั้นถัดไป ▶' : 'ไปด่าน 3 เลือกยา →'}</button>
          </div>
        </div>
      </div>
    `;
  }

  el.innerHTML = `
    <div class="card ${state.pathoFullscreen ? 'studio-fullscreen' : ''}">
      <div class="patho-hero">
        <div class="patho-hero-top">
          <div>
            <span class="tag" style="background:rgba(233,196,106,0.22); color:#FFE8B6; margin-bottom:6px;">📖 อ้างอิง: ${d.scripture}</span>
            <h2>⚙️ กลไกการเกิดโรค: ${d.title}</h2>
            <p class="patho-hero-sub">${linkGlossary(isPro ? d.defPro : d.defPatient)}</p>
          </div>
        </div>
        <div class="patho-toolbar">
          <button class="studio-chip-btn ${state.pathoLayout==='stage'?'active':''}" onclick="setPathoLayout('stage')">🎬 โหมดทีละขั้น</button>
          <button class="studio-chip-btn ${state.pathoLayout==='storyboard'?'active':''}" onclick="setPathoLayout('storyboard')">🖼️ แผ่นภาพรวมทั้งหมด</button>
          <button class="studio-chip-btn ${state.autoPlaying?'active':''}" onclick="toggleAutoPlay()">${state.autoPlaying ? '⏸ หยุดเล่นอัตโนมัติ' : '▶ เล่นอัตโนมัติ'}</button>
          <button class="studio-chip-btn" onclick="setViewMode('${isPro?'patient':'pro'}')">🔄 สลับเป็น${isPro?'โหมดผู้ป่วย':'โหมด Pro'}</button>
          <button class="studio-chip-btn ${state.pathoFullscreen?'active':''}" onclick="togglePathoFullscreen()">${state.pathoFullscreen ? '✕ ออกจากเต็มจอ' : '🖥️ ขยายเต็มจอสอน/อธิบายคนไข้'}</button>
        </div>
      </div>

      ${stageHtml}

      ${STUDIO.renderVisualWidget(d.visualWidget)}

      ${!state.pathoFullscreen ? `
        <div style="display:flex; justify-content:space-between; margin-top:16px; flex-wrap:wrap; gap:8px;">
          <button class="btn btn-outline btn-sm" onclick="setGate(1)">← ด่าน 1 Red Flag</button>
          <button class="btn btn-primary" onclick="setGate(3)">ถัดไป: ด่านที่ 3 แผนผังตัดสินใจเลือกยา →</button>
        </div>
      ` : ""}
    </div>
  `;
}

function setPathoStep(idx) {
  stopAutoPlay();
  state.pathoStepIdx = idx;
  renderGate();
}

function stepPatho(delta) {
  stopAutoPlay();
  const max = DISEASES[state.diseaseId].pathoSteps.length - 1;
  state.pathoStepIdx = Math.max(0, Math.min(max, state.pathoStepIdx + delta));
  renderGate();
}

// ==================== GATE 3, 4, 5 ====================
function renderGate3(d, el) {
  const modeLabel = {
    single: "ตำรับยาแนะนำหลัก",
    choose1: "☐ เลือกใช้ 1 รายการ (เรียงตามลำดับความเหมาะสม)",
    combine: "• พิจารณาใช้ตำรับยาต่อไปนี้ร่วมกันตามอาการ"
  };

  let bodyHtml = "";
  if (state.treeResult) {
    const res = state.treeResult;
    bodyHtml = `
      <div class="alert-box alert-safe">
        <strong>🎯 ผลลัพธ์จากแผนผังตัดสินใจ:</strong> ${modeLabel[res.mode]}
        <div style="margin-top:6px; font-size:0.85rem;">${res.note}</div>
      </div>
      <div class="grid-2" style="margin-bottom:12px;">
        ${res.drugs.map((hid, idx) => {
          const h = HERBS[hid];
          return `<div class="card" style="margin:0; border-left:4px solid var(--primary-mid);">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
              <strong>${res.mode === 'choose1' ? `☐ ลำดับ ${idx+1}: ` : '• '}${h.name} ${h.contraindications.length ? '❗' : ''}</strong>
              <button class="btn btn-sm btn-outline" onclick="openDrugModal('${hid}')">รายละเอียด</button>
            </div>
            <div style="font-size:0.82rem; color:var(--text-muted); margin-top:4px;">${h.indication}</div>
          </div>`;
        }).join("")}
      </div>
      ${res.crossLink ? `
        <div class="alert-box alert-warn" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span>🔗 <strong>Cross-Link เชื่อมแผนภูมิอาการร่วม:</strong> ${res.crossLabel || 'เปิดแผนภูมิที่เกี่ยวข้อง'}</span>
          <button class="btn btn-sm btn-mid" onclick="selectDisease('${res.crossLink}', false); setGate(3);">${res.crossLabel || 'เปิดแผนภูมิ'} →</button>
        </div>
      ` : ""}
      <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:space-between; margin-top:12px;">
        <button class="btn btn-outline btn-sm" onclick="resetTree()">🔄 ตอบแผนผังใหม่</button>
        <button class="btn btn-primary" onclick="setGate(4)">ถัดไป: ด่านที่ 4 กรองความปลอดภัยยา →</button>
      </div>
    `;
  } else {
    const node = d.tree.nodes[state.treeNodeId];
    bodyHtml = `
      <div class="q-box">
        <div style="font-size:0.78rem; color:var(--primary-mid); font-weight:700; margin-bottom:4px;">คำถามคัดแยกอาการ</div>
        <div style="font-size:1.02rem; font-weight:700; color:var(--primary);">${node.q}</div>
        <div class="q-options">
          ${node.options.map((opt, idx) => `<button class="opt-btn" onclick="answerTree(${idx})">${opt.label}</button>`).join("")}
        </div>
      </div>
      <div style="display:flex; justify-content:space-between; margin-top:10px;">
        <button class="btn btn-outline btn-sm" onclick="setGate(2)">← ด่าน 2</button>
        ${state.treeHistory.length ? `<button class="btn btn-outline btn-sm" onclick="undoTree()">↩ ย้อนกลับ 1 ข้อ</button>` : ""}
      </div>
    `;
  }

  el.innerHTML = `
    <div class="card">
      <div class="card-title">🌿 ด่านที่ 3: แผนผังตัดสินใจเลือกตำรับยา (Clinical Decision Tree)</div>
      <p class="subtitle">อ้างอิงแนวทางกรมการแพทย์แผนไทยและการแพทย์ทางเลือก ฉบับ พ.ศ. 2568 และ CPG เขตสุขภาพที่ 3</p>
      ${bodyHtml}
    </div>
  `;
}

function answerTree(optIdx) {
  const d = DISEASES[state.diseaseId];
  const node = d.tree.nodes[state.treeNodeId];
  const opt = node.options[optIdx];
  state.treeHistory.push(state.treeNodeId);
  if (opt.result) state.treeResult = opt.result;
  else if (opt.next) state.treeNodeId = opt.next;
  renderGate();
}
function undoTree() {
  if (!state.treeHistory.length) return;
  state.treeNodeId = state.treeHistory.pop();
  state.treeResult = null;
  renderGate();
}
function resetTree() {
  state.treeNodeId = DISEASES[state.diseaseId].tree.start;
  state.treeHistory = [];
  state.treeResult = null;
  renderGate();
}

function evaluateDrug(herb) {
  const f = state.safetyFlags;
  const hardReasons = [];
  const warnReasons = [];

  herb.contraindications.forEach(c => {
    if (f[c]) hardReasons.push(SAFETY_OPTIONS.find(o => o.key === c)?.label || c);
  });
  if (herb.id === "thatbanjob" && state.diseaseId === "diarrhea") {
    if ((f.child || f.child_u6) && (f.anticoagulant || f.liver_kidney)) {
      hardReasons.push("CPG เขต 3: อายุ < 18 ปีที่มีภาวะตับ/ไตหรือกินยาต้านเลือดแข็งตัว ให้งดเว้นยาธาตุบรรจบ");
    } else if (f.anticoagulant || f.liver_kidney) {
      warnReasons.push("CPG เขต 3: ผู้ใหญ่ที่มีเงื่อนไขตับ/ไตหรือยาต้านเลือดแข็งตัว จำกัดการใช้ไม่เกิน 1 วัน");
    }
  }
  if (herb.id === "fahthalai" && f.anticoagulant) {
    hardReasons.push("CPG เขต 3: ผู้ป่วยกิน Aspirin / Warfarin ให้งดเว้นการจ่ายยาฟ้าทะลายโจร");
  }
  herb.cautions.forEach(c => {
    if (f[c]) warnReasons.push(SAFETY_OPTIONS.find(o => o.key === c)?.label || c);
    if (c === "gallstone" && f.biliary_obstruction) warnReasons.push("ระวังในผู้ป่วยโรคนิ่วในถุงน้ำดี");
    if (c === "cyp450" && f.piperine_cyp) warnReasons.push("มีผลต่อเอนไซม์ CYP450");
  });

  if (hardReasons.length) return { status: "hard-stop", label: "⛔ ห้ามใช้เด็ดขาด (Hard Stop)", reasons: [...new Set(hardReasons)] };
  if (warnReasons.length) return { status: "caution", label: "⚠️ ระวังพิเศษ (Caution)", reasons: [...new Set(warnReasons)] };
  return { status: "safe", label: "✅ ผ่านเกณฑ์ความปลอดภัยเบื้องต้น", reasons: [] };
}

function renderGate4(d, el) {
  const candidateIds = state.treeResult ? state.treeResult.drugs : Object.values(HERBS).filter(h => h.groups.includes(d.id)).map(h => h.id);
  el.innerHTML = `
    <div class="card">
      <div class="card-title">🛡️ ด่านที่ 4: ระบบกรองความปลอดภัยยาอัตโนมัติ (Drug Safety Filter)</div>
      <p class="subtitle">ติ๊กเงื่อนไขพื้นฐานและยาประจำตัวของผู้ป่วย ระบบจะคัดกรองตำรับยาจากด่าน 3 โดยอัตโนมัติ</p>
      <div class="safety-grid">
        ${SAFETY_OPTIONS.map(o => `
          <label class="safety-toggle ${state.safetyFlags[o.key] ? 'active' : ''}">
            <input type="checkbox" ${state.safetyFlags[o.key] ? 'checked' : ''} onchange="toggleSafety('${o.key}', this.checked)">
            <span>${o.label}</span>
          </label>
        `).join("")}
      </div>

      <h4 style="color:var(--primary); margin:12px 0 8px;">ผลการประเมินความปลอดภัยตำรับยา (${candidateIds.length} รายการ):</h4>
      ${candidateIds.map(id => {
        const h = HERBS[id];
        const ev = evaluateDrug(h);
        const tagClass = ev.status === "hard-stop" ? "tag-danger" : (ev.status === "caution" ? "tag-warn" : "tag-safe");
        return `<div class="drug-eval-card ${ev.status}">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <strong>🌿 ${h.name}</strong>
            <span class="tag ${tagClass}">${ev.label}</span>
          </div>
          ${ev.reasons.length ? `<div style="font-size:0.84rem; margin-top:6px; font-weight:600;">ประเด็นตรวจพบ: ${ev.reasons.join(" • ")}</div>` : ""}
          <div style="font-size:0.82rem; color:var(--text-muted); margin-top:4px;"><strong>วิธีใช้:</strong> ${h.dosage}</div>
          <div style="font-size:0.82rem; color:var(--primary-mid); margin-top:2px;"><strong>น้ำกระสายยา:</strong> ${h.krasai}</div>
          <div style="font-size:0.78rem; color:var(--text-muted); margin-top:2px;"><strong>สิทธิ์ผู้สั่งจ่าย:</strong> ${h.prescriber}</div>
        </div>`;
      }).join("")}

      <div style="display:flex; justify-content:space-between; margin-top:14px;">
        <button class="btn btn-outline btn-sm" onclick="setGate(3)">← ด่าน 3</button>
        <button class="btn btn-primary" onclick="setGate(5)">ถัดไป: ด่านที่ 5 สรุปแผนบำบัดองค์รวม →</button>
      </div>
    </div>
  `;
}

function toggleSafety(key, val) {
  state.safetyFlags[key] = val;
  renderGate();
}

function renderGate5(d, el) {
  const candidateIds = state.treeResult ? state.treeResult.drugs : [];
  const safeDrugs = candidateIds.map(id => HERBS[id]).filter(h => evaluateDrug(h).status !== "hard-stop");
  const savedNote = state.notes[d.id] || "";

  el.innerHTML = `
    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
        <div class="card-title" style="margin:0;">📋 ด่านที่ 5: สรุปแผนบำบัดองค์รวมและการติดตามผล</div>
        <button class="btn btn-mid btn-sm" onclick="copyClinicalSummary()">📋 คัดลอกสรุปเวชระเบียน</button>
      </div>

      <div id="summaryBox" style="background:var(--surface-alt); padding:14px; border-radius:12px; border:1px solid var(--border); font-size:0.88rem;">
        <p><strong>กลุ่มอาการ/โรค:</strong> ${d.title} (${d.icd})</p>
        <p style="margin-top:6px;"><strong>1. แผนการใช้ยาสมุนไพรที่ผ่านเกณฑ์:</strong></p>
        ${safeDrugs.length ? safeDrugs.map(h => `
          <div style="margin:6px 0 8px 10px; padding-left:10px; border-left:3px solid var(--primary-mid);">
            <strong>• ${h.name}</strong> (${h.prescriber})<br>
            ขนาด/วิธีใช้: ${h.dosage}<br>
            น้ำกระสายยา: ${h.krasai}
          </div>
        `).join("") : `<p style="color:var(--warn); margin-left:10px;">ยังไม่ได้เลือกยาจากด่าน 3 หรือยาทั้งหมดติดเกณฑ์ Hard Stop</p>`}
        <p style="margin-top:8px;"><strong>2. หัตถบำบัดและเวชกรรมร่วม:</strong> ${d.holistic.manual}</p>
        <p style="margin-top:6px;"><strong>3. โภชนบำบัดและปรับพฤติกรรม:</strong> ${d.holistic.lifestyle}</p>
        <p style="margin-top:6px;"><strong>4. เกณฑ์ติดตามและส่งต่อหลังรักษา:</strong> ${d.holistic.followup}</p>
      </div>

      <div style="margin-top:14px;">
        <label class="field-label">📝 บันทึกโน้ตส่วนตัวสำหรับโรคนี้ (เก็บในเครื่องแบบ Offline)</label>
        <textarea id="personalNote" rows="3" placeholder="จดข้อสังเกตทางคลินิก หรือตำรับยาปรุงเฉพาะรายเพิ่มเติม...">${savedNote}</textarea>
        <div style="display:flex; justify-content:space-between; margin-top:10px;">
          <button class="btn btn-outline btn-sm" onclick="setGate(4)">← ด่าน 4</button>
          <button class="btn btn-primary btn-sm" onclick="saveNote('${d.id}')">💾 บันทึกโน้ต</button>
        </div>
      </div>
    </div>
  `;
}

function saveNote(diseaseId) {
  state.notes[diseaseId] = document.getElementById("personalNote").value;
  localStorage.setItem("ttm_cdss_v3_notes", JSON.stringify(state.notes));
  alert("บันทึกโน้ตลงในเครื่องเรียบร้อยแล้ว (ใช้งานได้แม้ออฟไลน์)");
}

function copyClinicalSummary() {
  const txt = document.getElementById("summaryBox").innerText;
  navigator.clipboard?.writeText(txt).then(() => alert("คัดลอกสรุปแผนบำบัดเรียบร้อยแล้ว"));
}

// ==================== SAMUTTHAN, FORMULARY, OSCE ====================
function computeSamutthan() {
  const ageMap = {
    "0-8": "ปฐมวัยตอนต้น (อาโปสมุฏฐาน: เสมหะเป็นเจ้าเรือน โลหิตแทรก)",
    "8-16": "ปฐมวัยตอนปลาย (อาโปสมุฏฐาน: โลหิตเป็นเจ้าเรือน เสมหะเจือ)",
    "16-32": "มัชฌิมวัย (อาโปพิกัดโลหิต 2 ส่วน วาโย 1 ส่วน / ปิตตะกำลังแรง)",
    "32+": "ปัจฉิมวัย (วาโยสมุฏฐาน อาโปแทรกพิกัดเสมหะและเหงื่อ)"
  };
  const timeMap = {
    "t1": "อาโปสมุฏฐาน (เสมหะกระทำโทษ)",
    "t2": "เตโช/ปิตตะสมุฏฐาน (ความร้อน/ดีกระทำโทษ)",
    "t3": "วาโยสมุฏฐาน (ลมกระทำโทษ)"
  };
  const seasonMap = {
    "summer": "คิมหันตฤดู → เตโชสมุฏฐาน (สันตัปปัคคี)",
    "rainy": "วัสสานะฤดู → วาโยสมุฏฐาน (กุจฉิสยาวาตา)",
    "winter": "เหมันตฤดู → อาโปสมุฏฐาน (พิกัดเสมหะโลหิต)"
  };
  const geoMap = {
    "high": "ประเทศร้อน → เตโชสมุฏฐาน",
    "sand": "ประเทศอุ่น → อาโปสมุฏฐาน (ดีและโลหิต)",
    "mud": "ประเทศเย็น → วาโยสมุฏฐาน",
    "salt": "ประเทศหนาว → ปถวีสมุฏฐาน"
  };

  document.getElementById("samutthanResult").innerHTML = `
    <strong>สรุปการวิเคราะห์สมุฏฐาน 4 ภายนอก/พื้นฐาน:</strong><br>
    • <strong>อายุ:</strong> ${ageMap[document.getElementById("calcAge").value]}<br>
    • <strong>กาลเวลา:</strong> ${timeMap[document.getElementById("calcTime").value]}<br>
    • <strong>ฤดูกาล:</strong> ${seasonMap[document.getElementById("calcSeason").value]}<br>
    • <strong>ภูมิประเทศ:</strong> ${geoMap[document.getElementById("calcGeo").value]}
  `;
}

function showHeatZone(z) {
  document.getElementById("heatZoneInfo").innerHTML = `<strong>🌡️ ${HEAT_ZONES[String(z)]}</strong>`;
}

function renderEtiologies() {
  document.getElementById("etiologyList").innerHTML = ETIOLOGIES.map(et => `
    <label style="display:flex;align-items:center;gap:6px;padding:6px 8px;background:var(--surface-alt);border-radius:8px;cursor:pointer;">
      <input type="checkbox" style="accent-color:var(--primary);"> <span>${et}</span>
    </label>
  `).join("");
}

function renderFormulary() {
  const q = (document.getElementById("drugSearch")?.value || "").trim().toLowerCase();
  const filter = document.getElementById("drugFilter")?.value || "all";
  const list = Object.values(HERBS).filter(h => {
    const matchText = (h.name + h.indication + h.krasai + h.warningsText + h.taste).toLowerCase().includes(q);
    if (!matchText) return false;
    if (filter === "all") return true;
    if (filter === "bookmarked") return state.bookmarks.includes(h.id);
    return h.systems.includes(filter);
  });

  document.getElementById("formularyCount").textContent = `แสดง ${list.length} / ${Object.keys(HERBS).length} รายการ`;
  document.getElementById("formularyList").innerHTML = list.map(h => {
    const isBm = state.bookmarks.includes(h.id);
    return `<div class="card" style="margin:0;">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
        <strong style="color:var(--primary); font-size:0.95rem;">🌿 ${h.name}</strong>
        <button class="btn btn-sm btn-outline" style="padding:3px 8px;" onclick="toggleBookmark('${h.id}')">${isBm ? '⭐' : '☆'}</button>
      </div>
      <div style="margin:4px 0;">
        <span class="tag tag-earth">รสยา: ${h.taste}</span>
        ${h.contraindications.length ? `<span class="tag tag-danger">❗ มีข้อห้ามใช้</span>` : `<span class="tag tag-safe">ไม่มีข้อห้ามเด็ดขาด</span>`}
      </div>
      <p style="font-size:0.82rem; color:var(--text-muted); margin-bottom:8px;">${h.indication}</p>
      <button class="btn btn-sm btn-mid" onclick="openDrugModal('${h.id}')">ดูขนาดยา • น้ำกระสายยา • ข้อควรระวัง</button>
    </div>`;
  }).join("") || `<p class="subtitle">ไม่พบรายการยาตามเงื่อนไขที่ค้นหา</p>`;
}

function toggleBookmark(id) {
  if (state.bookmarks.includes(id)) state.bookmarks = state.bookmarks.filter(x => x !== id);
  else state.bookmarks.push(id);
  localStorage.setItem("ttm_cdss_v3_bookmarks", JSON.stringify(state.bookmarks));
  renderFormulary();
}

function setOsceFilter(f) {
  state.osceFilter = f;
  renderOsce();
}

function renderOsce() {
  let score = 0;
  OSCE_CASES.forEach((c, idx) => { if (state.osceAnswers[idx] === c.ans) score++; });
  document.getElementById("osceScoreBadge").textContent = `คะแนนรวม: ${score} / ${OSCE_CASES.length}`;

  const filters = ["all", "GI", "Resp", "Neuro/MSK", "Skin", "NCD"];
  document.getElementById("osceFilterPills").innerHTML = filters.map(f =>
    `<button class="sys-pill ${state.osceFilter===f?'active':''}" onclick="setOsceFilter('${f}')">${f==='all'?'ทั้งหมด':f}</button>`
  ).join("");

  const html = OSCE_CASES.map((c, idx) => {
    if (state.osceFilter !== "all" && c.sys !== state.osceFilter) return "";
    const picked = state.osceAnswers[idx];
    const answered = picked !== undefined;
    return `<div class="card" style="background:var(--surface-alt);">
      <div style="font-weight:700; color:var(--primary); margin-bottom:8px;">${c.q}</div>
      <div style="display:flex; flex-direction:column; gap:6px;">
        ${c.opts.map((opt, oi) => {
          let style = "background:#fff; border:1.5px solid var(--border);";
          if (answered) {
            if (oi === c.ans) style = "background:var(--safe-bg); border:1.5px solid var(--safe); color:var(--safe);";
            else if (oi === picked) style = "background:var(--danger-bg); border:1.5px solid var(--danger); color:var(--danger);";
          }
          return `<button style="text-align:left; padding:10px 12px; border-radius:10px; font-family:inherit; font-size:0.86rem; font-weight:600; cursor:pointer; ${style}" onclick="pickOsce(${idx}, ${oi})">${opt}</button>`;
        }).join("")}
      </div>
      ${answered ? `<div style="margin-top:8px; font-size:0.84rem; padding:10px; border-radius:8px; background:#fff; border-left:4px solid ${picked===c.ans?'var(--safe)':'var(--danger)'};">
        <strong>${picked===c.ans ? '✅ ถูกต้อง!' : '❌ ยังไม่ถูกต้อง'}</strong> — ${c.exp}
      </div>` : ""}
    </div>`;
  }).join("");
  document.getElementById("osceContainer").innerHTML = html;
}

function pickOsce(qIdx, optIdx) { state.osceAnswers[qIdx] = optIdx; renderOsce(); }
function resetOsce() { state.osceAnswers = {}; renderOsce(); }

function openGlossary(term) {
  document.getElementById("modalTitle").textContent = "📖 ศัพท์คัมภีร์: " + term;
  document.getElementById("modalBody").innerHTML = `<p style="line-height:1.7;">${GLOSSARY[term]}</p>`;
  document.getElementById("infoModal").classList.add("open");
}

function openDrugModal(id) {
  const h = HERBS[id];
  document.getElementById("modalTitle").textContent = "🌿 " + h.name;
  document.getElementById("modalBody").innerHTML = `
    <p><strong>รสยา:</strong> ${h.taste}</p>
    <p style="margin-top:6px;"><strong>ข้อบ่งใช้:</strong> ${h.indication}</p>
    <p style="margin-top:6px;"><strong>ขนาดและวิธีใช้:</strong> ${h.dosage}</p>
    <p style="margin-top:6px; color:var(--primary-mid);"><strong>น้ำกระสายยา:</strong> ${h.krasai}</p>
    <p style="margin-top:6px;"><strong>สิทธิ์ผู้สั่งจ่าย:</strong> ${h.prescriber}</p>
    <div class="alert-box alert-warn" style="margin-top:10px;">
      <strong>⚠️ ข้อห้ามใช้ / ข้อควรระวัง / อันตรกิริยา:</strong><br>${h.warningsText}
    </div>
  `;
  document.getElementById("infoModal").classList.add("open");
}

function closeModal() { document.getElementById("infoModal").classList.remove("open"); }

let deferredPrompt;
function setupPWA() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(err => console.warn("SW error:", err));
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const btn = document.getElementById("btnInstall");
    btn.style.display = "inline-block";
    btn.onclick = async () => {
      btn.style.display = "none";
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
    };
  });
}

window.addEventListener("DOMContentLoaded", init);

// Keyboard navigation for Pathophysiology Studio & Modal
window.addEventListener("keydown", (e) => {
  if (document.getElementById("infoModal").classList.contains("open")) {
    if (e.key === "Escape") closeModal();
    return;
  }
  if (state.tab === "gates" && state.gate === 2) {
    if (e.key === "ArrowRight") { stepPatho(1); }
    else if (e.key === "ArrowLeft") { stepPatho(-1); }
    else if (e.key === "Escape" && state.pathoFullscreen) { togglePathoFullscreen(); }
  }
});
