// TTM-CDSS v3.0 — Interactive Pathophysiology Studio Engine
// Rich Botanical-Clinical SVGs + Elemental Telemetry + Contextual Mini-Infographics

window.TTM_PATHO_STUDIO = (function() {

  function getElStatus(val) {
    if (val >= 75) return { label: "กำเริบ ↑", cls: "el-high" };
    if (val <= 38) return { label: "หย่อน ↓", cls: "el-low" };
    if (val >= 62) return { label: "เริ่มสูง ↗", cls: "el-midhigh" };
    return { label: "สมดุล ●", cls: "el-norm" };
  }

  function renderElementMeters(el) {
    if (!el) return "";
    const items = [
      { key: "tejo", name: "เตโช (ไฟ/ปิตตะ)", ico: "🔥", color: "linear-gradient(90deg,#F4A261,#E76F51,#C1121F)" },
      { key: "vayo", name: "วาโย (ลม/วาตะ)", ico: "💨", color: "linear-gradient(90deg,#48CAE4,#0096C7,#0077B6)" },
      { key: "apo", name: "อาโป (น้ำ/เสมหะ)", ico: "💧", color: "linear-gradient(90deg,#60A5FA,#2563EB,#023E8A)" },
      { key: "pathavi", name: "ปถวี (ดิน/โครงสร้าง)", ico: "⛰️", color: "linear-gradient(90deg,#D4A373,#A67C52,#7F5539)" }
    ];
    return `
      <div class="telemetry-panel">
        <div class="telemetry-head">
          <span>⚖️ พลวัตสมดุลธาตุ 4 ณ ขั้นตอนนี้</span>
          <span class="telemetry-chip">${el.tag || ""}</span>
        </div>
        <div class="telemetry-grid">
          ${items.map(it => {
            const v = el[it.key] ?? 50;
            const st = getElStatus(v);
            return `<div class="el-meter">
              <div class="el-meter-top">
                <span class="el-name">${it.ico} ${it.name}</span>
                <span class="el-badge ${st.cls}">${st.label}</span>
              </div>
              <div class="el-track">
                <div class="el-midline" title="สมดุล (50%)"></div>
                <div class="el-fill" style="width:${v}%; background:${it.color};"></div>
              </div>
            </div>`;
          }).join("")}
        </div>
      </div>
    `;
  }

  function buildArtSvg(d, level, compact = false) {
    const uid = d.id + "_" + level + "_" + (compact ? "c" : "m");
    const t = d.svgType;

    // 1. GI REFLUX: อืด เฟ้อ เรอ เหม็นเปรี้ยว (4 Levels)
    if (t === "gi_reflux") {
      const windY = [182, 134, 78, 48][level - 1] || 182;
      const fillH = [30, 56, 86, 128][level - 1] || 30;
      const showBurp = level >= 3;
      const showAcid = level === 4;
      return `<svg viewBox="0 0 320 250" class="studio-svg ${compact ? 'compact' : ''}">
        <defs>
          <linearGradient id="bg_${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FBF9F4"/><stop offset="100%" stop-color="#EEF5F0"/>
          </linearGradient>
          <linearGradient id="stomach_${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FAD2C2"/><stop offset="100%" stop-color="#F29B7E"/>
          </linearGradient>
          <linearGradient id="acid_${uid}" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stop-color="#E76F51"/><stop offset="100%" stop-color="#E9C46A"/>
          </linearGradient>
          <filter id="glow_${uid}"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>
        <rect width="320" height="250" rx="18" fill="url(#bg_${uid})"/>
        <!-- Subtle botanical frame -->
        <circle cx="285" cy="34" r="46" fill="#2D6A4F" opacity="0.06"/>
        <circle cx="32" cy="215" r="54" fill="#D4A373" opacity="0.08"/>

        <!-- Body silhouette -->
        <path d="M98 18 C98 18 118 14 148 14 C178 14 198 18 198 18 L220 75 C235 120 228 225 228 238 L68 238 C68 225 61 120 76 75 Z" fill="#1B4332" opacity="0.07"/>

        <!-- Diaphragm curve -->
        <path d="M76 118 Q148 100 220 118" fill="none" stroke="#8D6E63" stroke-width="1.8" stroke-dasharray="5 4" opacity="0.55"/>
        <text x="228" y="121" font-size="9.5" fill="#8D6E63" font-weight="700">แนวอก/ลิ้นปี่</text>

        <!-- Esophagus & Stomach Organ -->
        <path d="M138 20 L138 108 C138 124 102 132 95 162 C88 198 128 222 168 210 C205 198 206 146 164 118 C157 113 156 104 156 96 L156 20 Z"
              fill="url(#stomach_${uid})" stroke="#C85A3F" stroke-width="2.8" stroke-linejoin="round"/>
        <!-- Inner lumen -->
        <path d="M143 24 L143 110 C143 128 110 136 105 163 C100 191 131 210 164 200 C193 191 194 149 160 124 C152 118 151 108 151 96 L151 24 Z"
              fill="#FFF6F1" opacity="0.9"/>

        <!-- Gastric fluid / acid pool -->
        <path d="M107 175 Q148 ${170 - (level===4?12:0)} 187 175 C186 196 156 207 132 202 C115 198 107 188 107 175 Z"
              fill="url(#acid_${uid})" opacity="0.72"/>

        <!-- Acid reflux column at level 4 -->
        ${showAcid ? `
          <path d="M144 176 L144 40 L150 40 L150 176 Z" fill="url(#acid_${uid})" opacity="0.88" class="anim-pulse"/>
          <g transform="translate(174, 34)">
            <rect x="0" y="0" width="128" height="30" rx="10" fill="#C1121F"/>
            <text x="64" y="13" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="700">น้ำย่อยรสเปรี้ยวดันขึ้น!</text>
            <text x="64" y="25" text-anchor="middle" fill="#FFE5E5" font-size="8.5">(เกิดจากลมในไส้เท่านั้น)</text>
          </g>
        ` : ""}

        <!-- Animated rising Wind Swirl & Pressure Flow -->
        <g class="anim-float" filter="url(#glow_${uid})">
          <circle cx="147" cy="${windY}" r="${14 + level * 3.5}" fill="rgba(0,150,199,0.22)" stroke="#0096C7" stroke-width="2.2"/>
          <path d="M${138} ${windY+3} Q147 ${windY-9} 156 ${windY+3} Q147 ${windY+9} 141 ${windY+1}" fill="none" stroke="#0077B6" stroke-width="2.2" stroke-linecap="round"/>
          <text x="147" y="${windY + 25 + level*2}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#023E8A">แรงดันวาโย</text>
        </g>

        <!-- Upward animated dashed flow arrows -->
        <path d="M147 ${Math.min(185, windY + 18)} L147 ${Math.max(28, 175 - fillH)}"
              stroke="#0096C7" stroke-width="3.2" stroke-dasharray="6 4" class="anim-flow-up" opacity="${level>=2?0.95:0.35}"/>
        <polygon points="147,${Math.max(18, 165 - fillH)} 140,${Math.max(30, 177 - fillH)} 154,${Math.max(30, 177 - fillH)}"
                 fill="#0096C7" opacity="${level>=2?0.95:0.35}"/>

        <!-- Burp escape waves at level 3-4 -->
        ${showBurp ? `
          <g class="anim-pulse">
            <path d="M126 26 Q114 14 102 22" fill="none" stroke="#0096C7" stroke-width="2.8" stroke-linecap="round"/>
            <path d="M168 26 Q180 14 192 22" fill="none" stroke="#0096C7" stroke-width="2.8" stroke-linecap="round"/>
            <rect x="16" y="18" width="84" height="24" rx="12" fill="#0096C7"/>
            <text x="58" y="34" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">ระบายลม (เรอ)</text>
          </g>
        ` : ""}

        <!-- Stage badge bottom -->
        <rect x="82" y="218" width="156" height="24" rx="12" fill="#1B4332"/>
        <text x="160" y="234" text-anchor="middle" fill="#F9F7F2" font-size="10.5" font-weight="700">ระดับที่ ${level} / 4 : ${["เข้าอืด","เข้าเฟ้อ","เข้าเรอ","เข้าเหม็นเปรี้ยว"][level-1]}</text>
      </svg>`;
    }

    // 2. GI CONSTIPATION: ลำไส้ใหญ่ + พรรดึก
    if (t === "gi_constipation") {
      const heatOp = [0.22, 0.72, 0.92][level - 1] || 0.5;
      const waterOp = [0.85, 0.25, 0.1][level - 1] || 0.3;
      return `<svg viewBox="0 0 320 250" class="studio-svg ${compact ? 'compact' : ''}">
        <defs>
          <linearGradient id="bg_${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FBF9F4"/><stop offset="100%" stop-color="#F5EFE6"/>
          </linearGradient>
          <radialGradient id="fire_${uid}"><stop offset="0%" stop-color="#E76F51" stop-opacity="0.8"/><stop offset="100%" stop-color="#E76F51" stop-opacity="0"/></radialGradient>
        </defs>
        <rect width="320" height="250" rx="18" fill="url(#bg_${uid})"/>
        <!-- Large intestine frame -->
        <path d="M90 190 L90 78 C90 54 114 54 160 54 C206 54 230 54 230 78 L230 166 C230 184 202 184 176 184 L164 184 L164 216"
              fill="none" stroke="#D8A48F" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M90 190 L90 78 C90 54 114 54 160 54 C206 54 230 54 230 78 L230 166 C230 184 202 184 176 184 L164 184 L164 216"
              fill="none" stroke="#FFF8F3" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Fire core inside colon -->
        <circle cx="160" cy="122" r="56" fill="url(#fire_${uid})" opacity="${heatOp}" class="anim-pulse"/>
        <text x="160" y="116" text-anchor="middle" font-size="11.5" font-weight="700" fill="#9B2226">เตโช + วาโย กำเริบ</text>
        <text x="160" y="132" text-anchor="middle" font-size="9.5" fill="#7F5539">อาโปในลำไส้ลดลง</text>

        <!-- Water droplets shrinking -->
        <g opacity="${waterOp}">
          <path d="M116 142 Q122 152 116 158 Q110 152 116 142 Z" fill="#0096C7"/>
          <path d="M204 142 Q210 152 204 158 Q198 152 204 142 Z" fill="#0096C7"/>
        </g>

        <!-- Hardened Phanduek pellets at stage 2-3 -->
        ${level >= 2 ? `
          <g fill="#7F5539" stroke="#4A2E1B" stroke-width="1.5">
            <circle cx="230" cy="115" r="7"/><circle cx="230" cy="134" r="7.5"/>
            <circle cx="228" cy="153" r="7"/><circle cx="212" cy="178" r="7"/>
            <circle cx="188" cy="184" r="7.5"/><circle cx="164" cy="196" r="7"/>
          </g>
        ` : ""}
        <!-- Upward trapped wind arrows at stage 3 -->
        ${level === 3 ? `
          <path d="M88 64 Q88 32 115 26" fill="none" stroke="#0096C7" stroke-width="2.8" stroke-dasharray="4 3" class="anim-flow-up"/>
          <rect x="14" y="14" width="112" height="24" rx="12" fill="#023E8A"/>
          <text x="70" y="30" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="700">ลมอัดอั้นตีขึ้น (ปวดหัว/กลิ่นปาก)</text>
        ` : ""}
        <rect x="78" y="218" width="164" height="24" rx="12" fill="#1B4332"/>
        <text x="160" y="234" text-anchor="middle" fill="#F9F7F2" font-size="10.5" font-weight="700">ท้องผูก (โรคดานลม) ขั้นที่ ${level}/3</text>
      </svg>`;
    }

    // 3. GI DIARRHEA
    if (t === "gi_diarrhea") {
      const calm = level === 3;
      return `<svg viewBox="0 0 320 250" class="studio-svg ${compact ? 'compact' : ''}">
        <rect width="320" height="250" rx="18" fill="#F4F9FB"/>
        <path d="M110 34 C110 24 210 24 210 34 L200 185 C198 200 122 200 120 185 Z" fill="${calm?'#D8F3DC':'#E0F4FA'}" stroke="${calm?'#2D6A4F':'#0096C7'}" stroke-width="3"/>
        ${calm ? `
          <circle cx="160" cy="112" r="46" fill="#2D6A4F" opacity="0.16" class="anim-pulse"/>
          <path d="M138 112 L154 128 L186 94" fill="none" stroke="#1B4332" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="160" y="176" text-anchor="middle" font-size="11" font-weight="700" fill="#1B4332">รสฝาดปิดธาตุ • คืนสมดุลอาโป</text>
        ` : `
          <path d="M135 55 L135 170" stroke="#0096C7" stroke-width="4" stroke-dasharray="7 5" class="anim-flow-down"/>
          <path d="M160 50 L160 178" stroke="#023E8A" stroke-width="5" stroke-dasharray="7 5" class="anim-flow-down"/>
          <path d="M185 55 L185 170" stroke="#0096C7" stroke-width="4" stroke-dasharray="7 5" class="anim-flow-down"/>
          <polygon points="160,188 151,173 169,173" fill="#023E8A"/>
          <rect x="86" y="88" width="148" height="36" rx="12" fill="rgba(255,255,255,0.92)" stroke="#0096C7" stroke-width="1.5"/>
          <text x="160" y="104" text-anchor="middle" font-size="10.5" font-weight="700" fill="#023E8A">${level===1?'มันทะกะธาตุ (ไฟย่อยอ่อน)':'อโธคมาวาตา + อาโปพัดลง'}</text>
          <text x="160" y="118" text-anchor="middle" font-size="9" fill="#52606D">อุจจาระธาตุพิการ (ถ่ายเหลว)</text>
        `}
        <rect x="82" y="216" width="156" height="24" rx="12" fill="#1B4332"/>
        <text x="160" y="232" text-anchor="middle" fill="#F9F7F2" font-size="10.5" font-weight="700">กลไกอติสาร ขั้นที่ ${level} / 3</text>
      </svg>`;
    }

    // 4. GI HEMORRHOID
    if (t === "gi_hemorrhoid") {
      const bulge = level * 6;
      return `<svg viewBox="0 0 320 250" class="studio-svg ${compact ? 'compact' : ''}">
        <rect width="320" height="250" rx="18" fill="#FBF8F5"/>
        <!-- Rectal canal -->
        <path d="M122 28 L122 150 C122 178 134 192 142 205 L178 205 C186 192 198 178 198 150 L198 28 Z" fill="#FAD2C2" stroke="#C85A3F" stroke-width="2.5"/>
        <path d="M138 28 L138 205 L182 205 L182 28 Z" fill="#FFF7F3"/>
        <!-- Downward pressure -->
        <path d="M160 40 L160 120" stroke="#E76F51" stroke-width="4" stroke-dasharray="6 4" class="anim-flow-down"/>
        <polygon points="160,130 152,116 168,116" fill="#E76F51"/>
        <!-- Venous dilation / hemorrhoid cushions -->
        <ellipse cx="${138 - bulge/3}" cy="${156 + (level===3?18:0)}" rx="${8 + bulge}" ry="${10 + bulge/2}" fill="#C1121F" opacity="${0.35 + level*0.2}" class="anim-pulse"/>
        <ellipse cx="${182 + bulge/3}" cy="${156 + (level===3?18:0)}" rx="${8 + bulge}" ry="${10 + bulge/2}" fill="#C1121F" opacity="${0.35 + level*0.2}" class="anim-pulse"/>
        <text x="248" y="155" font-size="9.5" font-weight="700" fill="#C1121F" text-anchor="middle">${level===1?'เตโช + แรงเบ่ง':level===2?'เม็ดยอด/เลือดคั่ง':'ปริแตก / ติ่งยื่น'}</text>
        <rect x="76" y="218" width="168" height="24" rx="12" fill="#1B4332"/>
        <text x="160" y="234" text-anchor="middle" fill="#F9F7F2" font-size="10.5" font-weight="700">ริดสีดวงทวารหนัก ขั้นที่ ${level}/3</text>
      </svg>`;
    }

    // 5. RESP COUGH (6 Stages) & RESP NASAL
    if (t === "resp_cough" || t === "resp_nasal") {
      const isNasal = t === "resp_nasal";
      const effLevel = isNasal ? [1, 3, 5][level - 1] || 3 : level;
      const fireY = [176, 152, 92, 86, 84, 78][effLevel - 1] || 152;
      const throatHot = effLevel >= 3;
      const phlegmShow = effLevel >= 5 || isNasal;
      const coughWaves = effLevel === 6;
      return `<svg viewBox="0 0 320 250" class="studio-svg ${compact ? 'compact' : ''}">
        <defs>
          <linearGradient id="bg_${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FBF9F4"/><stop offset="100%" stop-color="#ECF6F8"/>
          </linearGradient>
          <radialGradient id="heat_${uid}">
            <stop offset="0%" stop-color="#E76F51" stop-opacity="0.9"/><stop offset="100%" stop-color="#E76F51" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="320" height="250" rx="18" fill="url(#bg_${uid})"/>

        <!-- Head & Neck & Upper Torso artistic silhouette -->
        <circle cx="145" cy="48" r="28" fill="#FDECE7" stroke="#2D6A4F" stroke-width="2.5"/>
        <!-- Nasal cavity highlight -->
        <ellipse cx="164" cy="52" rx="10" ry="6" fill="${isNasal?'#0096C7':'#F4A261'}" opacity="${isNasal?0.65:0.25}"/>
        <!-- Narrow Throat (Key bottleneck) -->
        <rect x="131" y="73" width="28" height="36" rx="10" fill="${throatHot?'#FAD2C2':'#FDECE7'}" stroke="${throatHot?'#C1121F':'#2D6A4F'}" stroke-width="2.5"/>
        <!-- Lungs & Torso -->
        <path d="M84 114 C84 102 206 102 206 114 L198 206 C196 214 94 214 92 206 Z" fill="#E8F4EE" stroke="#2D6A4F" stroke-width="2.5"/>
        <!-- Stylized Lung lobes -->
        <path d="M138 118 C112 122 98 148 102 184 C112 192 132 188 138 176 Z" fill="#D8F3DC" stroke="#52B788" stroke-width="1.8"/>
        <path d="M152 118 C178 122 192 148 188 184 C178 192 158 188 152 176 Z" fill="#D8F3DC" stroke="#52B788" stroke-width="1.8"/>
        <!-- Trachea -->
        <rect x="140" y="76" width="10" height="58" rx="4" fill="#FFF" stroke="#52B788" stroke-width="1.6"/>

        <!-- Rising Fire Core -->
        <circle cx="145" cy="${fireY}" r="${22 + Math.min(effLevel,4)*5}" fill="url(#heat_${uid})" class="anim-pulse"/>
        <circle cx="145" cy="${fireY}" r="13" fill="#E76F51" opacity="0.9"/>
        <text x="145" y="${fireY+3.5}" text-anchor="middle" fill="#fff" font-size="9" font-weight="700">เตโช</text>

        ${effLevel >= 2 ? `
          <path d="M145 162 L145 96" stroke="#E76F51" stroke-width="3" stroke-dasharray="5 4" class="anim-flow-up"/>
        ` : ""}

        <!-- Cold / Weather triggers at step 1 -->
        ${effLevel === 1 ? `
          <g fill="#0096C7" font-size="14" font-weight="700" class="anim-float">
            <text x="48" y="64">❄️ ลมเย็น</text>
            <text x="218" y="72">🌧️ ฤดูเปลี่ยน</text>
          </g>
        ` : ""}

        <!-- Sticky phlegm / mucus particles -->
        ${phlegmShow ? `
          <g class="anim-float">
            <circle cx="145" cy="91" r="5.5" fill="#E9C46A" stroke="#B45309" stroke-width="1.8"/>
            <circle cx="151" cy="83" r="4" fill="#E9C46A" stroke="#B45309" stroke-width="1.5"/>
            <rect x="192" y="72" width="114" height="28" rx="10" fill="#FEF3C7" stroke="#B45309" stroke-width="1.5"/>
            <text x="249" y="85" text-anchor="middle" font-size="9.5" font-weight="700" fill="#92400E">${isNasal?'ศอเสมหะ-น้ำมูกกำเริบ':'เสมหะถูกเผาข้นเหนียว'}</text>
            <text x="249" y="96" text-anchor="middle" font-size="8.2" fill="#B45309">คั่งบริเวณลำคอแคบ</text>
          </g>
        ` : ""}

        <!-- Kinetic Cough Waves at step 6 -->
        ${coughWaves ? `
          <g class="anim-pulse">
            <path d="M180 48 Q206 36 226 48" fill="none" stroke="#0096C7" stroke-width="3.5" stroke-linecap="round"/>
            <path d="M184 58 Q214 50 238 64" fill="none" stroke="#0096C7" stroke-width="3" stroke-linecap="round"/>
            <rect x="214" y="20" width="90" height="24" rx="12" fill="#C1121F"/>
            <text x="259" y="36" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">ไอขับเสมหะ!</text>
          </g>
        ` : ""}

        <rect x="64" y="218" width="192" height="24" rx="12" fill="#1B4332"/>
        <text x="160" y="234" text-anchor="middle" fill="#F9F7F2" font-size="10.5" font-weight="700">${isNasal?'กลไกคัดจมูก/น้ำมูก':'กลไกอาการไอ'} ขั้นที่ ${level} / ${d.pathoSteps.length}</text>
      </svg>`;
    }

    // 6. RESP FEVER: 5-Stage Immune Fire Cascade
    if (t === "resp_fever") {
      const stages = [
        { title: "1. รับกรีสะ", sub: "สิ่งแปลกปลอมเข้ากาย", col: "#8D6E63", ico: "🦠" },
        { title: "2. พิษแทรกซึม", sub: "กระจายในโลหิต-เสมหะ", col: "#023E8A", ico: "🩸" },
        { title: "3. เร่งกำเดา", sub: "เตโชธาตุเผาทำลายพิษ", col: "#E76F51", ico: "🔥" },
        { title: "4. แสดงอาการไข้", sub: "ตัวร้อน สะท้านหนาว", col: "#C1121F", ico: "🌡️" },
        { title: "5. ขับพิษออก", sub: "เหงื่อ ปัสสาวะ ผื่น", col: "#2D6A4F", ico: "✨" }
      ];
      const cur = stages[level - 1] || stages[0];
      return `<svg viewBox="0 0 320 250" class="studio-svg ${compact ? 'compact' : ''}">
        <defs>
          <radialGradient id="fev_${uid}">
            <stop offset="0%" stop-color="${cur.col}" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="${cur.col}" stop-opacity="0.02"/>
          </radialGradient>
        </defs>
        <rect width="320" height="250" rx="18" fill="#FBF9F4"/>
        <!-- Outer sacred 4-element subtle orbit -->
        <circle cx="160" cy="108" r="82" fill="url(#fev_${uid})" stroke="${cur.col}" stroke-width="2" stroke-dasharray="6 4"/>
        <circle cx="160" cy="108" r="52" fill="${cur.col}" opacity="0.92" class="anim-pulse"/>
        <text x="160" y="96" text-anchor="middle" font-size="24">${cur.ico}</text>
        <text x="160" y="118" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">${cur.title}</text>
        <text x="160" y="133" text-anchor="middle" fill="#FFF8F0" font-size="8.8">${cur.sub}</text>

        <!-- 5 Orbital Progress Nodes -->
        ${stages.map((s, idx) => {
          const x = 44 + idx * 58;
          const active = idx + 1 === level;
          const done = idx + 1 < level;
          return `<g>
            ${idx < 4 ? `<line x1="${x+12}" y1="204" x2="${x+46}" y2="204" stroke="${done?'#2D6A4F':'#D5DDD8'}" stroke-width="3"/>` : ""}
            <circle cx="${x}" cy="204" r="${active?12:9}" fill="${active?s.col:(done?'#2D6A4F':'#E2E8F0')}" stroke="#fff" stroke-width="2"/>
            <text x="${x}" y="208" text-anchor="middle" fill="${active||done?'#fff':'#64748B'}" font-size="9.5" font-weight="700">${idx+1}</text>
          </g>`;
        }).join("")}
        <text x="160" y="236" text-anchor="middle" font-size="10.2" font-weight="700" fill="#1B4332">วงจรพยาธิสรีรวิทยาไข้ 5 ขั้นตอน (คัมภีร์ตักศิลา)</text>
      </svg>`;
    }

    // 7. WIND UP: ไมเกรน, ลมวิงเวียน, ความดันสูง, นอนไม่หลับ, IMC
    if (t === "wind_head") {
      const intense = level === 2 || (d.id === "imc" && level === 1);
      const calm = level === 3 && d.id !== "imc";
      return `<svg viewBox="0 0 320 250" class="studio-svg ${compact ? 'compact' : ''}">
        <defs>
          <radialGradient id="headglow_${uid}">
            <stop offset="0%" stop-color="${calm?'#2D6A4F':'#E76F51'}" stop-opacity="0.75"/>
            <stop offset="100%" stop-color="${calm?'#2D6A4F':'#E76F51'}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="320" height="250" rx="18" fill="#F8FAF8"/>
        <!-- Upper body silhouette -->
        <circle cx="160" cy="56" r="32" fill="${calm?'#D8F3DC':'#FDECE7'}" stroke="#1B4332" stroke-width="2.5"/>
        <path d="M144 86 L176 86 L180 106 L228 124 L218 206 L102 206 L92 124 L140 106 Z" fill="#EAF4EE" stroke="#1B4332" stroke-width="2.5"/>

        <!-- Glowing Brain / Temple / Hataya aura -->
        <circle cx="160" cy="56" r="${intense?44:28}" fill="url(#headglow_${uid})" class="anim-pulse"/>
        <!-- Heart (Hatayavata) node -->
        <circle cx="160" cy="144" r="15" fill="${calm?'#2D6A4F':'#E76F51'}" opacity="0.88" class="anim-pulse"/>
        <text x="160" y="148" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="700">หทัย</text>

        <!-- Sen Prathan Sib ascending wind & fire channels -->
        <path d="M142 198 C136 160 144 126 148 84" fill="none" stroke="#0096C7" stroke-width="3.6" stroke-dasharray="6 4" class="${calm?'':'anim-flow-up'}"/>
        <polygon points="148,74 142,86 154,86" fill="#0096C7"/>
        <path d="M178 198 C184 160 176 126 172 84" fill="none" stroke="${calm?'#52B788':'#E76F51'}" stroke-width="3.6" stroke-dasharray="6 4" class="${calm?'':'anim-flow-up'}"/>
        <polygon points="172,74 166,86 178,86" fill="${calm?'#52B788':'#E76F51'}"/>

        <!-- Shoulder / Neck tension markers -->
        <circle cx="118" cy="116" r="7" fill="${calm?'#52B788':'#F4A261'}" stroke="#fff" stroke-width="1.5"/>
        <circle cx="202" cy="116" r="7" fill="${calm?'#52B788':'#F4A261'}" stroke="#fff" stroke-width="1.5"/>
        <text x="58" y="119" font-size="9" font-weight="700" fill="#52606D" text-anchor="middle">บ่า-คอตึง</text>
        <text x="262" y="119" font-size="9" font-weight="700" fill="#023E8A" text-anchor="middle">อุทธังคมาวาตา</text>

        <rect x="64" y="218" width="192" height="24" rx="12" fill="#1B4332"/>
        <text x="160" y="234" text-anchor="middle" fill="#F9F7F2" font-size="10.2" font-weight="700">${calm?'ปรับสมดุลเลือดลม-หทัยวาตะ':'ลมและไฟตีขึ้นเบื้องสูง'} (${level}/${d.pathoSteps.length})</text>
      </svg>`;
    }

    // 8. NCD DM: มธุเมโห (บนแห้ง ล่างชุ่ม)
    if (t === "ncd_dm") {
      return `<svg viewBox="0 0 320 250" class="studio-svg ${compact ? 'compact' : ''}">
        <rect width="320" height="250" rx="18" fill="#F9F7F2"/>
        <!-- Upper dry thermal zone -->
        <rect x="34" y="16" width="252" height="68" rx="16" fill="#FDECE7" stroke="#E76F51" stroke-width="2.2"/>
        <text x="160" y="39" text-anchor="middle" font-size="11.5" font-weight="700" fill="#C1121F">☀️ ส่วนบนแห้ง (ปากแห้ง คอแห้ง กระหายน้ำ)</text>
        <text x="160" y="57" text-anchor="middle" font-size="9.5" fill="#7F5539">${level===1?'อุทริยังหวานมันเกินกำลังไฟย่อย':'ไฟปริณามัคคีอ่อนกำลังลง (เตโชหย่อน)'}</text>
        <rect x="92" y="65" width="136" height="8" rx="4" fill="#FAD2C2"/>
        <rect x="92" y="65" width="${level===1?115:level===2?48:34}" height="8" rx="4" fill="#E76F51"/>

        <!-- Downward Apo pooling arrows -->
        <path d="M120 88 L120 128" stroke="#023E8A" stroke-width="3.5" stroke-dasharray="5 3" class="anim-flow-down"/>
        <path d="M160 88 L160 128" stroke="#0096C7" stroke-width="4.5" stroke-dasharray="5 3" class="anim-flow-down"/>
        <path d="M200 88 L200 128" stroke="#023E8A" stroke-width="3.5" stroke-dasharray="5 3" class="anim-flow-down"/>
        <polygon points="160,136 151,122 169,122" fill="#0096C7"/>

        <!-- Lower wet stagnant zone -->
        <rect x="34" y="138" width="252" height="70" rx="16" fill="#E6EEF8" stroke="#023E8A" stroke-width="2.2"/>
        <text x="160" y="161" text-anchor="middle" font-size="11.5" font-weight="700" fill="#023E8A">💧 ส่วนล่างชุ่มน้ำ (อาโปตกลงเบื้องต่ำ)</text>
        <text x="160" y="179" text-anchor="middle" font-size="9.5" fill="#1E3A8A">ปัสสาวะบ่อย • ขาบวม • ชาปลายเท้า • แผลแฉะหายช้า</text>
        <text x="160" y="196" text-anchor="middle" font-size="8.8" fill="#52606D">น้ำคั่งขวางทางเดินวาโย-เตโชในเนื้อเยื่อ</text>

        <rect x="74" y="218" width="172" height="24" rx="12" fill="#1B4332"/>
        <text x="160" y="234" text-anchor="middle" fill="#F9F7F2" font-size="10.2" font-weight="700">กลไกรังษีมธุเมโห ขั้นที่ ${level} / 3</text>
      </svg>`;
    }

    // 9. MSK PAIN: ลมปลายปัตคาด / ข้อเข่าเสื่อม
    if (t === "msk_pain") {
      return `<svg viewBox="0 0 320 250" class="studio-svg ${compact ? 'compact' : ''}">
        <rect width="320" height="250" rx="18" fill="#F9F7F2"/>
        <!-- Muscle fiber / meridian flow -->
        <rect x="26" y="34" width="268" height="72" rx="16" fill="#F3ECEA" stroke="#8D6E63" stroke-width="2"/>
        <path d="M44 60 Q110 52 160 70 Q210 88 276 64" fill="none" stroke="#0096C7" stroke-width="3.5" stroke-dasharray="6 4"/>
        <!-- Trigger point / wind knot -->
        <circle cx="160" cy="70" r="${12 + level*5}" fill="rgba(231,111,81,0.35)" stroke="#C1121F" stroke-width="2.5" class="anim-pulse"/>
        <text x="160" y="74" text-anchor="middle" font-size="9.5" font-weight="700" fill="#9B2226">จุดลมติดขัด</text>
        <text x="160" y="24" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5D4037">แนวเส้นประธานสิบ & กล้ามเนื้อ/ข้อต่อ</text>

        <!-- Dual comparison: จับโปงแห้ง vs จับโปงน้ำ -->
        <rect x="26" y="122" width="128" height="82" rx="14" fill="#FEF3C7" stroke="#D97706" stroke-width="1.8"/>
        <text x="90" y="144" text-anchor="middle" font-size="10.5" font-weight="700" fill="#92400E">🦴 จับโปงแห้ง</text>
        <text x="90" y="162" text-anchor="middle" font-size="8.8" fill="#78350F">อักเสบเรื้อรัง เข่าติด</text>
        <text x="90" y="177" text-anchor="middle" font-size="8.8" fill="#78350F">ขาโก่ง นั่งยองไม่ได้</text>
        <text x="90" y="194" text-anchor="middle" font-size="8.5" font-weight="700" fill="#B45309">→ ยารสร้อน/ประคบ</text>

        <rect x="166" y="122" width="128" height="82" rx="14" fill="#FDE8E9" stroke="#C1121F" stroke-width="1.8"/>
        <text x="230" y="144" text-anchor="middle" font-size="10.5" font-weight="700" fill="#9B2226">🔥 จับโปงน้ำ</text>
        <text x="230" y="162" text-anchor="middle" font-size="8.8" fill="#7F1D1D">ปวด บวม แดง ร้อน</text>
        <text x="230" y="177" text-anchor="middle" font-size="8.8" fill="#7F1D1D">มีน้ำในข้อมาก อาจมีไข้</text>
        <text x="230" y="194" text-anchor="middle" font-size="8.5" font-weight="700" fill="#C1121F">→ ยาเย็น/ทาพระเส้น</text>

        <rect x="74" y="218" width="172" height="24" rx="12" fill="#1B4332"/>
        <text x="160" y="234" text-anchor="middle" fill="#F9F7F2" font-size="10.2" font-weight="700">ลำดับอาการ: ${["ปวด (ลมติด)","เมื่อยตึง (น้ำแข็ง)","อ่อนล้าเรื้อรัง"][level-1]}</text>
      </svg>`;
    }

    // 10. SKIN & PSORIASIS: 3-Layer Histological Skin Cross-Section
    const skinModes = [
      { title: "ปิตตะ / เสมหะ-น้ำเหลือง", top: "#FAD2C2", accent: "#E76F51", badge: "บวมแดงร้อน / ผื่นลอกแดง" },
      { title: "วาตะ / ปิตตะกำเริบ", top: "#F4E4D4", accent: "#D97706", badge: "คันแห้งขุย / ผื่นแดงจัดร้อน" },
      { title: "เสมหะ / วาตะเรื้อรัง", top: "#E0F2FE", accent: "#0284C7", badge: "ตุ่มพองใส / สะเก็ดหนาปวดข้อ" }
    ];
    const sm = skinModes[Math.min(level - 1, 2)];
    return `<svg viewBox="0 0 320 250" class="studio-svg ${compact ? 'compact' : ''}">
      <rect width="320" height="250" rx="18" fill="#FBF9F4"/>
      <!-- Epidermis (ตะโจ) -->
      <path d="M24 96 Q75 76 125 94 Q175 74 225 94 Q265 80 296 96 L296 130 L24 130 Z" fill="${sm.top}" stroke="${sm.accent}" stroke-width="2.5"/>
      <text x="160" y="116" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5D4037">ชั้นตะโจ (ผิวหนังชั้นนอก) — ${sm.badge}</text>
      <!-- Dermis (มังสัง) -->
      <rect x="24" y="130" width="272" height="38" fill="#FDECE7" stroke="#D8A48F" stroke-width="1.5"/>
      <text x="160" y="153" text-anchor="middle" font-size="10" font-weight="700" fill="#9B2226">ชั้นมังสังและหลอดเลือด (โลหิตและน้ำเหลือง)</text>
      <!-- Subcutis -->
      <rect x="24" y="168" width="272" height="32" rx="8" fill="#FEF3C7" stroke="#E9C46A" stroke-width="1.5"/>
      <text x="160" y="188" text-anchor="middle" font-size="9.5" fill="#78350F">ชั้นเมโท / วสา (ไขมันและน้ำเหลืองใต้ผิว)</text>
      <!-- Surface lesions -->
      <circle cx="96" cy="78" r="9" fill="${sm.accent}" opacity="0.8" class="anim-pulse"/>
      <circle cx="160" cy="70" r="11" fill="${sm.accent}" opacity="0.9" class="anim-pulse"/>
      <circle cx="224" cy="78" r="9" fill="${sm.accent}" opacity="0.8" class="anim-pulse"/>
      <rect x="64" y="216" width="192" height="24" rx="12" fill="#1B4332"/>
      <text x="160" y="232" text-anchor="middle" fill="#F9F7F2" font-size="10.2" font-weight="700">${d.pathoSteps[level-1]?.label || sm.title}</text>
    </svg>`;
  }

  // Contextual Mini-Infographic Widgets tailored to each disease
  function renderVisualWidget(widgetId) {
    if (widgetId === "dyspepsia_balance") {
      return `
        <div class="mini-info-card">
          <div class="mini-info-title">⚖️ ตาชั่งวินิจฉัยต้นเหตุ อืด–เฟ้อ–เรอ–เหม็นเปรี้ยว (รักษาที่ต้นทาง บรรเทาที่ปลายทาง)</div>
          <div class="dual-compare">
            <div class="compare-box hot">
              <div class="cb-head">🔥 ภาวะร้อน (กำเดา / ติกกะธาตุ)</div>
              <ul>
                <li><strong>ระดับ 1–2:</strong> ใช้ยารสร้อนกระจายลม หรือยารสเย็นลดความร้อนร่วมแก้ตกฝ้าขัด</li>
                <li><strong>ระดับ 2–4 (เรอ/เหม็นเปรี้ยว):</strong> ให้ยารสเย็นลดกำเดาช่วง <strong>10.00–14.00 น.</strong> และยาหอมรสร้อนหลังอาหาร</li>
              </ul>
            </div>
            <div class="compare-box cold">
              <div class="cb-head">❄️ ภาวะเย็น (ไฟธาตุหย่อน / มันทะกะธาตุ)</div>
              <ul>
                <li>ใช้<strong>ยารสร้อนปลุกไฟธาตุช่วยย่อย</strong> (เช่น ยาเบญจกูล, ยาหอมรสร้อน)</li>
                <li>เสริมหัตถการความร้อน: <strong>ประคบร้อน, ย่างยา, เผายาหน้าท้อง</strong></li>
              </ul>
            </div>
          </div>
          <div class="wind-strip">
            <span>🌀 <strong>ลมในไส้ (โกฏฐาสยาวาตา):</strong> เกิดจากระบบย่อยโดยตรง (ต้นเหตุเดียวของเรอเหม็นเปรี้ยว)</span>
            <span>🌬️ <strong>ลมนอกไส้ (กุจฉิสยาวาตา):</strong> เกิดจากธาตุในช่องท้องส่วนอื่นแปรปรวน</span>
          </div>
        </div>`;
    }
    if (widgetId === "cough_5tastes") {
      const tastes = [
        { name: "รสขม", role: "คุมความร้อนลำคอ", ex: "โกฐสอ, เสนียด, มะแว้งเครือ", bg: "#E8F5E9", col: "#1B4332" },
        { name: "รสเผ็ดร้อน", role: "กระจายธาตุลม", ex: "ขิง, กานพลู", bg: "#FDECE7", col: "#C1121F" },
        { name: "รสเปรี้ยว", role: "ขับน้ำลาย ชุ่มคอ", ex: "มะนาว, มะขามป้อม", bg: "#FEF9C3", col: "#854D0E" },
        { name: "รสหวาน", role: "แก้คอแห้ง บำรุง", ex: "ชะเอมเทศ, น้ำตาลกรวด", bg: "#FCE7F3", col: "#9D174D" },
        { name: "รสเค็ม", role: "สลายเสมหะเหนียว", ex: "เกลือแทรกน้ำกระสาย", bg: "#E0F2FE", col: "#075985" }
      ];
      return `
        <div class="mini-info-card">
          <div class="mini-info-title">🌿 เมทริกซ์รสยา 5 รสปรับสมดุลอาการไอ (ตามหลักเภสัชกรรมไทย)</div>
          <div class="taste-5-grid">
            ${tastes.map(t => `<div class="taste-tile" style="background:${t.bg}; color:${t.col};">
              <div class="tt-name">${t.name}</div>
              <div class="tt-role">${t.role}</div>
              <div class="tt-ex">${t.ex}</div>
            </div>`).join("")}
          </div>
        </div>`;
    }
    if (widgetId === "fever_ladder") {
      return `
        <div class="mini-info-card">
          <div class="mini-info-title">📊 บันไดจำแนกประเภทไข้ตามคัมภีร์แพทย์แผนไทย</div>
          <div class="ladder-4">
            <div class="lad-item" style="border-top:4px solid #2D6A4F;"><strong>1. ไข้เอกโทษ</strong><span>พิการ 1 สมุฏฐาน (ปิตตะ / วาตะ / เสมหะ)</span></div>
            <div class="lad-item" style="border-top:4px solid #E9C46A;"><strong>2. ทุวันโทษ / ตรีโทษ</strong><span>พิการ 2–3 สมุฏฐานพร้อมกัน อาการซับซ้อนขึ้น</span></div>
            <div class="lad-item" style="border-top:4px solid #E76F51;"><strong>3. ไข้พิษ / ไข้กาฬ</strong><span>มีเม็ดหรือผื่นขึ้นตามกาย เช่น หัด อีสุกอีใส รากสาด</span></div>
            <div class="lad-item" style="border-top:4px solid #C1121F; background:#FFF5F5;"><strong>4. ไข้สันนิบาต 🚨</strong><span>วิกฤต (เพ้อ ชัก หมดสติ) — ส่งต่อแพทย์ทันที!</span></div>
          </div>
        </div>`;
    }
    if (widgetId === "migraine_vas") {
      return `
        <div class="mini-info-card">
          <div class="mini-info-title">📉 ประสิทธิผลหัตถบำบัด (นวดราชสำนัก 3 ครั้ง) ในโรคลมปะกัง</div>
          <div class="vas-bar-wrap">
            <div class="vas-item">
              <span>ก่อนรักษา (Pain Score - VAS)</span>
              <div class="el-track"><div class="el-fill" style="width:56.3%; background:#E76F51;"></div></div>
              <strong style="color:#C1121F;">5.63 / 10</strong>
            </div>
            <div class="vas-item">
              <span>หลังนวดราชสำนัก 3 ครั้ง</span>
              <div class="el-track"><div class="el-fill" style="width:20.3%; background:#2D6A4F;"></div></div>
              <strong style="color:#15803D;">2.03 / 10 (ลดปวดชัดเจน)</strong>
            </div>
          </div>
        </div>`;
    }
    if (widgetId === "constipation_5signs") {
      const signs = ["📅 ท้องผูก > 4 วัน", "🦴 ปวดหลัง", "🎈 จุกแน่นท้อง", "💨 มีกลิ่นปาก", "💫 มึนศีรษะ"];
      return `
        <div class="mini-info-card">
          <div class="mini-info-title">🔎 อาการเด่น 5 ประการของ "โรคดานลม" (ท้องผูกเรื้อรัง)</div>
          <div class="chip-row">${signs.map(s => `<span class="info-chip">${s}</span>`).join("")}</div>
        </div>`;
    }
    if (widgetId === "dm_targets") {
      return `
        <div class="mini-info-card">
          <div class="mini-info-title">🎯 เกณฑ์คัดกรองและติดตามคลินิกเบาหวานแผนไทย (พ.ศ. 2568)</div>
          <div class="chip-row">
            <span class="info-chip">อายุ 30–70 ปี</span>
            <span class="info-chip">FBS ≤ 180 mg/dL</span>
            <span class="info-chip">HbA1c 7.0–7.9%</span>
            <span class="info-chip">eGFR ≥ 60 / SCr ≤ 1.5</span>
            <span class="info-chip">นัด F/U ทุก 2–4 สัปดาห์</span>
          </div>
        </div>`;
    }
    if (widgetId === "htn_pillars") {
      return `
        <div class="mini-info-card">
          <div class="mini-info-title">🏛️ หลักการรักษาความดันโลหิตสูง 3 ประการ (แนวทาง พ.ศ. 2568)</div>
          <div class="ladder-4" style="grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));">
            <div class="lad-item" style="border-top:4px solid #E76F51;"><strong>1. ลดปิตตะ</strong><span>ยาเขียวหอม, หอมเทพจิตร, ชาบัวบก</span></div>
            <div class="lad-item" style="border-top:4px solid #0096C7;"><strong>2. กระจายวาตะ</strong><span>ยาหอมอินทจักร์ (ลด SBP 23 mmHg), ทิพโอสถ</span></div>
            <div class="lad-item" style="border-top:4px solid #2D6A4F;"><strong>3. เปิดทางเดินลม</strong><span>ผสมโคคลาน, เถาวัลย์เปรียง, นวดเบาๆ/อบสมุนไพร</span></div>
          </div>
        </div>`;
    }
    if (widgetId === "imc_phases") {
      return `
        <div class="mini-info-card">
          <div class="mini-info-title">⏱️ เกณฑ์แบ่งระยะฟื้นฟูผู้ป่วย IMC (Stroke / TBI / SCI)</div>
          <div class="ladder-4" style="grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));">
            <div class="lad-item" style="border-top:4px solid #C1121F;"><strong>ช่วงต้น (≤ 1 ด.)</strong><span>MP 0–2 / BI 0–4 • แก้ลมอัมพฤกษ์ + หอมเทพจิตร</span></div>
            <div class="lad-item" style="border-top:4px solid #E9C46A;"><strong>ช่วงกลาง (1–3 ด.)</strong><span>MP 2–3 / BI 5–8 • เพิ่มหอมนวโกฐ + สหัศธารา</span></div>
            <div class="lad-item" style="border-top:4px solid #2D6A4F;"><strong>ช่วงปลาย (3–6 ด.)</strong><span>MP >3 / BI 9–11 • เสริมเบญจกูล/ตรีผลา/บำรุงโลหิต</span></div>
          </div>
        </div>`;
    }
    if (widgetId === "psoriasis_lab") {
      return `
        <div class="mini-info-card">
          <div class="mini-info-title">🧪 เกณฑ์แล็บปลอดภัยก่อน-ระหว่างจ่ายยาต้มสะเก็ดเงิน</div>
          <div class="chip-row">
            <span class="info-chip">AST/ALT 3–35 U/L</span>
            <span class="info-chip">TB 0.2–1.0 mg/dL</span>
            <span class="info-chip">BUN 6–20 / Cr 0.7–1.4</span>
            <span class="info-chip">ติดตาม PASI / BSA ทุก 1–3 ด.</span>
            <span class="info-chip">สงบ ≥ 2 เดือนจึงยุติรักษา</span>
          </div>
        </div>`;
    }
    if (widgetId === "insomnia_scores") {
      return `
        <div class="mini-info-card">
          <div class="mini-info-title">🌙 เครื่องมือประเมินอาการนอนไม่หลับมาตรฐาน (พ.ศ. 2568)</div>
          <div class="chip-row">
            <span class="info-chip">PSQI > 5 คะแนน</span>
            <span class="info-chip">ISI > 7 คะแนน</span>
            <span class="info-chip">Sleep Diary</span>
            <span class="info-chip">SPST-20 (ความเครียด)</span>
            <span class="info-chip">NRS (ปวดร่วม)</span>
          </div>
        </div>`;
    }

    if (widgetId === "diarrhea_phases") {
      return `
        <div class="mini-info-card">
          <div class="mini-info-title">💧 หลักการรักษาอาการท้องเสีย 3 ระยะ (ตามแนวทางกรมฯ พ.ศ. 2568)</div>
          <div class="ladder-4" style="grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));">
            <div class="lad-item" style="border-top:4px solid #0096C7;"><strong>1. เฉียบพลัน (≤ 3 วัน)</strong><span>ใช้ยารสฝาดปิดธาตุ: ยาเหลืองปิดสมุทร, ยากล้วย, ยาฟ้าทะลายโจร</span></div>
            <div class="lad-item" style="border-top:4px solid #E9C46A;"><strong>2. เรื้อรัง / ถ่ายสลับผูก</strong><span>ใช้ยาธาตุบรรจบปรับอุจจาระธาตุ (คัดกรองอายุ ตับ/ไต และ Warfarin)</span></div>
            <div class="lad-item" style="border-top:4px solid #2D6A4F;"><strong>3. ฟื้นฟูหลังหยุดถ่าย</strong><span>หากอ่อนเพลีย/กระหายน้ำ เสริมยาหอมนวโกฐ หรือยาประสะจันทน์แดง + ORS</span></div>
          </div>
        </div>`;
    }
    if (widgetId === "hemorrhoid_stages") {
      return `
        <div class="mini-info-card">
          <div class="mini-info-title">🩺 เปรียบเทียบระยะริดสีดวงทวารหนักที่ดูแลได้ในหน่วยปฐมภูมิ</div>
          <div class="dual-compare">
            <div class="compare-box cold" style="background:#F2F8F5; border-color:#52B788;">
              <div class="cb-head">ระยะแรก (K64.0) — เลือดออก ไม่มีติ่งยื่น</div>
              <ul>
                <li>เลือกยารับประทาน: <strong>เพชรสังฆาต (สูตร 1/2)</strong>, <strong>ยาบรรเทาริดสีดวงฯ</strong> หรือ <strong>ริดสีดวงมหากาฬ</strong></li>
                <li>เสริมยาภายนอก: <strong>ยาทาขมิ้นชันและกัญชา</strong></li>
              </ul>
            </div>
            <div class="compare-box hot">
              <div class="cb-head">ระยะที่ 2 (K64.1) — มีติ่งยื่นแต่หดกลับเองได้</div>
              <ul>
                <li>ยารับประทานหลัก: <strong>ยาริดสีดวงมหากาฬ</strong> + ยาทาขมิ้นชันและกัญชา</li>
                <li><strong>Cross-Link:</strong> หากมีท้องผูกร่วม ต้องแก้ต้นเหตุด้วยแผนภูมิท้องผูกเสมอ</li>
              </ul>
            </div>
          </div>
        </div>`;
    }
    if (widgetId === "nasal_seasons") {
      return `
        <div class="mini-info-card">
          <div class="mini-info-title">🌦️ คัมภีร์ตักศิลา: ไข้ 3 ฤดู (รากฐานอาการคัดจมูก/ไข้หวัดน้อย)</div>
          <div class="ladder-4" style="grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));">
            <div class="lad-item" style="border-top:4px solid #E76F51;"><strong>คิมหันตฤดู (เม.ย.–ก.ค.)</strong><span>ไข้เพื่อโลหิต • เตโชสันตัปปัคคีเป็นสมุฏฐาน</span></div>
            <div class="lad-item" style="border-top:4px solid #0096C7;"><strong>วัสสานะฤดู (ส.ค.–พ.ย.)</strong><span>ไข้เพื่อลม • วาโยกุจฉิสยาวาตาเป็นสมุฏฐาน</span></div>
            <div class="lad-item" style="border-top:4px solid #023E8A;"><strong>เหมันตฤดู (ธ.ค.–มี.ค.)</strong><span>ไข้เพื่อกำเดาแลเพื่อดีพลุ่ง • อาโปเสมหะโลหิต</span></div>
          </div>
        </div>`;
    }
    if (widgetId === "wind_yahom") {
      return `
        <div class="mini-info-card">
          <div class="mini-info-title">🌸 เมทริกซ์เลือกใช้ยาหอม 5 ตำรับหลัก (บัญชียาหลักแห่งชาติ)</div>
          <div class="taste-5-grid">
            <div class="taste-tile" style="background:#E0F4FA; color:#023E8A;"><div class="tt-name">หอมทิพโอสถ</div><div class="tt-role">บ้านหมุน (Vertigo)</div><div class="tt-ex">First-line โคลงเคลง</div></div>
            <div class="taste-tile" style="background:#E8F5E9; color:#1B4332;"><div class="tt-name">หอมเทพจิตร</div><div class="tt-role">ลมกองละเอียด</div><div class="tt-ex">หน้ามืด ใจสั่น นอนไม่หลับ</div></div>
            <div class="taste-tile" style="background:#FDECE7; color:#9B2226;"><div class="tt-name">หอมอินทจักร์</div><div class="tt-role">ลมบาดทะจิต</div><div class="tt-ex">ใจสั่น หงุดหงิด จุกเสียด</div></div>
            <div class="taste-tile" style="background:#FEF3C7; color:#92400E;"><div class="tt-name">หอมนวโกฐ</div><div class="tt-role">ปวดหัว อ่อนเพลีย</div><div class="tt-ex">ลมปลายไข้ ผู้สูงอายุ</div></div>
            <div class="taste-tile" style="background:#F3ECEA; color:#5D4037;"><div class="tt-name">แก้ลมวิงเวียน</div><div class="tt-role">อ่อนเพลีย หลับยาก</div><div class="tt-ex">+ น้ำขิงทุกกิ่งหากคลื่นไส้</div></div>
          </div>
        </div>`;
    }
    if (widgetId === "pain_matrix") {
      return `
        <div class="mini-info-card">
          <div class="mini-info-title">🛤️ ลำดับการเลือกยารับประทานและยาภายนอกตามการดำเนินโรคปวดเมื่อย</div>
          <div class="ladder-4">
            <div class="lad-item" style="border-top:4px solid #2D6A4F;"><strong>ปวดอย่างเดียว</strong><span>เถาวัลย์เปรียง / ผสมเถาโคคลาน</span></div>
            <div class="lad-item" style="border-top:4px solid #E9C46A;"><strong>ปวด + อ่อนล้า</strong><span>ยากษัยเส้น (First-line รสร้อน)</span></div>
            <div class="lad-item" style="border-top:4px solid #E76F51;"><strong>ปวด + เมื่อยตึง</strong><span>ยาสหัศธารา (ขับลมในเส้น)</span></div>
            <div class="lad-item" style="border-top:4px solid #C1121F;"><strong>ตึง + ล้า + ท้องผูก</strong><span>ยาธรณีสันฑะฆาต (ระบาย+ถ่ายเส้น)</span></div>
          </div>
          <div class="wind-strip">
            <span>🔥 <strong>บวม แดง ร้อน (ภายนอก):</strong> ใช้ยารสเย็น/สุขุม — ยาทาพระเส้น, ยาสเปรย์กระดูกไก่ดำ (ห้ามประคบร้อนใน 24 ชม.แรก)</span>
            <span>❄️ <strong>ไม่บวมแดงร้อน (ภายนอก):</strong> ใช้ยารสร้อน — ยาไพล/น้ำมันไพล, ยาพริก, ลูกประคบสมุนไพร</span>
          </div>
        </div>`;
    }
    if (widgetId === "skin_tri") {
      return `
        <div class="mini-info-card">
          <div class="mini-info-title">🩹 จำแนกรอยโรคผิวหนังตามสมุฏฐาน 3 กอง (แนวทางกรมฯ พ.ศ. 2568)</div>
          <div class="ladder-4" style="grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));">
            <div class="lad-item" style="border-top:4px solid #E76F51;"><strong>ปิตตะ (บวมแดง)</strong><span>ฝี ผิวหนังอักเสบ ลมพิษ แมลงกัด → ทิงเจอร์พลู / พญายอ / บัวบก / ว่านหางจระเข้</span></div>
            <div class="lad-item" style="border-top:4px solid #D97706;"><strong>วาตะ (คัน/แห้ง/ขุย)</strong><span>กลาก เกลื้อน เชื้อรา → ทิงเจอร์ทองพันชั่ง (ทาต่อหลังหาย ≥ 2 สัปดาห์)</span></div>
            <div class="lad-item" style="border-top:4px solid #0096C7;"><strong>เสมหะ (ตุ่มพองใส)</strong><span>เริม งูสวัด → ทิงเจอร์พญายอ / ครีมพญายอ ทาวันละ 5 ครั้ง</span></div>
          </div>
        </div>`;
    }

    return "";
  }

  return {
    buildArtSvg,
    renderElementMeters,
    renderVisualWidget
  };
})();
