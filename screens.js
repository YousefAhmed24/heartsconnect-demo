/* ==========================================================================
   HeartsConnect — Exact 1-to-1 Implementation of Figma Screens S01–S15
   Connected directly to shared Drive SE-014 state, Web Audio, & S16 3D View
   ========================================================================== */

(function () {
  "use strict";

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderHeaderBreadcrumb(leftPath, rightPersona) {
    return `
      <div class="breadcrumb-row">
        <span class="breadcrumb-text">${escapeHtml(leftPath)}</span>
        <span class="supporter-text">${escapeHtml(rightPersona)}</span>
      </div>
    `;
  }

  function isMs(app) {
    return Boolean(app && app.state && app.state.lang === "ms");
  }

  function tr(app, en, ms) {
    return isMs(app) ? ms : en;
  }

  function mapDisplay(app, mapObj, val) {
    if (!isMs(app)) return val;
    return mapObj[val] || val;
  }

  const MS_MAPS = {
    city: { "All locations": "Semua lokasi" },
    condition: {
      "Good condition": "Keadaan baik",
      "Like new": "Seperti baharu",
      "Fair condition": "Keadaan sederhana"
    },
    category: {
      Furniture: "Perabot",
      Stationery: "Alat tulis",
      "School bags": "Beg sekolah"
    },
    handover: {
      "Pickup / Delivery": "Kutipan / Penghantaran",
      "Drop-off at shelter": "Serahan di rumah perlindungan"
    },
    freq: {
      "One-off": "Sekali",
      Monthly: "Bulanan",
      Yearly: "Tahunan"
    },
    mode: {
      Individual: "Individu",
      Group: "Kumpulan"
    },
    joinRole: {
      Individual: "Individu",
      Business: "Perniagaan",
      Organisation: "Organisasi"
    },
    reqCat: {
      Goods: "Barangan",
      Money: "Wang",
      Volunteers: "Sukarelawan"
    }
  };

  function getSupporterLabel(app) {
    if (app.state.isGuest) {
      return tr(app, "You're browsing as a guest", "Anda melayari sebagai tetamu");
    }
    return tr(app, "Jordan Lee · Sample supporter", "Jordan Lee · Penyokong sampel");
  }

  function getStaffLabel(app) {
    return tr(app, "Harapan Shelter · Staff", "Rumah Harapan · Staf");
  }

  // ==========================================================================
  // S01 · Home and find needs (01 / 15)
  // ==========================================================================
  function renderS01(mount, app) {
    const s = app.state;
    const ms = isMs(app);
    const q = (s.s01SearchQuery || "").trim().toLowerCase();
    const typeFilter = s.s01TypeFilter || "all";
    const cityFilter = s.s01CityFilter || "Petaling Jaya";

    const drives = typeof app.getSampleDrives === "function" ? app.getSampleDrives() : [];
    const matchingDrives = drives.filter((drive) => {
      const matchesCity = cityFilter === "All locations" || drive.location === cityFilter;
      const matchesQuery = !q || drive.searchIndex.includes(q);
      return matchesCity && matchesQuery;
    });

    const showGoods = typeFilter === "all" || typeFilter === "goods";
    const showMoney = typeFilter === "all" || typeFilter === "money";
    const showVol = typeFilter === "all" || typeFilter === "time";

    const renderDriveSection = (drive) => {
      const g = drive.goods;
      const m = drive.money;
      const v = drive.time;

      const goodsAction = drive.featured
        ? `data-go="s03"`
        : `data-sample-drive="${drive.id}" data-sample-go="s03"`;
      const moneyAction = drive.featured
        ? `data-go="s05"`
        : `data-sample-drive="${drive.id}" data-sample-go="s05"`;
      const timeAction = drive.featured
        ? `data-go="s08"`
        : `data-sample-drive="${drive.id}" data-sample-go="s08"`;

      return `
        <section class="drive-section" data-drive-id="${escapeHtml(drive.id)}">
          <div class="stack-sm">
            <div class="row-between">
              <div class="row-actions" style="gap:10px;">
                <h2 class="h2-navy" style="font-size:18px;">${escapeHtml(drive.title)}</h2>
                <span class="pill-badge ${drive.featured ? "pill-mint" : "pill-slate"}">${escapeHtml(drive.badge)}</span>
              </div>
              ${drive.featured
                ? `<button type="button" class="link-btn link-btn-underline" data-go="s02">${tr(app, "Open drive &amp; 3D Room &rarr;", "Buka kempen &amp; Bilik 3D &rarr;")}</button>`
                : ""}
            </div>
            <p class="muted-xs" style="font-size:13px;">${escapeHtml(drive.subtitle)}</p>
          </div>

          <div class="grid-3">
            ${showGoods ? `
              <div class="surface-card card-pad stack-sm">
                <h3 class="h2-navy">${escapeHtml(g.title)}</h3>
                <div class="contrib-stat tabular">${escapeHtml(g.headline)}</div>
                <div class="progress-track">
                  <div class="progress-seg seg-emerald" style="width:${g.confirmedPct}%"></div>
                  <div class="progress-seg seg-amber" style="width:${g.pendingPct}%"></div>
                </div>
                <p class="muted-xs">${escapeHtml(g.meta)}</p>
                <div style="margin-top:auto;">
                  <button type="button" class="link-btn link-btn-underline" ${goodsAction}>${escapeHtml(g.cta)} &rarr;</button>
                </div>
              </div>
            ` : ""}
            ${showMoney ? `
              <div class="surface-card card-pad stack-sm">
                <h3 class="h2-navy">${escapeHtml(m.title)}</h3>
                <div class="contrib-stat tabular">${escapeHtml(m.headline)}</div>
                <div class="progress-track">
                  <div class="progress-seg seg-teal" style="width:${m.pct}%"></div>
                </div>
                <p class="muted-xs">${escapeHtml(m.meta)}</p>
                <div style="margin-top:auto;">
                  <button type="button" class="link-btn link-btn-underline" ${moneyAction}>${escapeHtml(m.cta)} &rarr;</button>
                </div>
              </div>
            ` : ""}
            ${showVol ? `
              <div class="surface-card card-pad stack-sm">
                <h3 class="h2-navy">${escapeHtml(v.title)}</h3>
                <div class="contrib-stat tabular">${escapeHtml(v.headline)}</div>
                <div class="progress-track">
                  <div class="progress-seg seg-indigo" style="width:${v.pct}%"></div>
                </div>
                <p class="muted-xs">${escapeHtml(v.meta)}</p>
                <div style="margin-top:auto;">
                  <button type="button" class="link-btn link-btn-underline" ${timeAction}>${escapeHtml(v.cta)} &rarr;</button>
                </div>
              </div>
            ` : ""}
          </div>
        </section>
      `;
    };

    const cityDisplay = mapDisplay(app, MS_MAPS.city, cityFilter);
    const driveWord = ms ? "kempen komuniti" : matchingDrives.length === 1 ? "community drive" : "community drives";

    mount.innerHTML = `
      ${renderHeaderBreadcrumb(tr(app, "Home / Find needs", "Laman Utama / Cari keperluan"), getSupporterLabel(app))}

      <div class="page-title-group">
        <h1 class="page-title">${tr(app, "Make your help count", "Jadikan bantuan anda bermakna")}</h1>
        <p class="page-subtitle">${tr(
          app,
          "Find a practical way to support a community near you. Every contribution starts with a real need.",
          "Cari cara praktikal untuk menyokong komuniti berhampiran anda. Setiap sumbangan bermula dengan keperluan sebenar."
        )}</p>
      </div>

      <!-- Top 3 Contribution Category Cards -->
      <div class="grid-3">
        <div class="surface-card card-pad stack-sm">
          <h2 class="h2-navy">${tr(app, "Goods", "Barangan")}</h2>
          <p class="body-sm">${tr(app, "Give useful items a new purpose.", "Beri kegunaan baharu kepada barangan berguna.")}</p>
          <div>
            <button type="button" class="link-btn link-btn-underline" data-go="s03">${tr(app, "Offer goods &rarr;", "Tawar barangan &rarr;")}</button>
          </div>
        </div>
        <div class="surface-card card-pad stack-sm">
          <h2 class="h2-navy">${tr(app, "Money", "Wang")}</h2>
          <p class="body-sm">${tr(app, "Help fund the essentials.", "Bantu biayai kelengkapan asas.")}</p>
          <div>
            <button type="button" class="link-btn link-btn-underline" data-go="s05">${tr(app, "Choose a donation &rarr;", "Pilih derma &rarr;")}</button>
          </div>
        </div>
        <div class="surface-card card-pad stack-sm">
          <h2 class="h2-navy">${tr(app, "Time", "Masa")}</h2>
          <p class="body-sm">${tr(app, "Bring your skills and a helping hand.", "Sumbangkan kemahiran dan hulurkan bantuan anda.")}</p>
          <div>
            <button type="button" class="link-btn link-btn-underline" data-go="s08">${tr(app, "Find a volunteer shift &rarr;", "Cari syif sukarelawan &rarr;")}</button>
          </div>
        </div>
      </div>

      <!-- Search Filter Bar -->
      <div class="surface-card card-pad">
        <div class="form-grid-search">
          <div class="field-group">
            <label class="field-label" for="s01SearchInput">${tr(app, "Search needs or organisations", "Cari keperluan atau organisasi")}</label>
            <input id="s01SearchInput" class="field-input" type="text" value="${escapeHtml(s.s01SearchQuery)}" placeholder="${tr(
              app,
              "Search chairs, rice, laptops, hygiene, or shelter...",
              "Cari kerusi, beras, komputer riba, kebersihan, atau rumah perlindungan..."
            )}" />
          </div>
          <div class="field-group">
            <label class="field-label" for="s01TypeSelect">${tr(app, "Contribution", "Sumbangan")}</label>
            <select id="s01TypeSelect" class="field-select">
              <option value="all" ${typeFilter === "all" ? "selected" : ""}>${tr(app, "All types", "Semua jenis")}</option>
              <option value="goods" ${typeFilter === "goods" ? "selected" : ""}>${tr(app, "Goods", "Barangan")}</option>
              <option value="money" ${typeFilter === "money" ? "selected" : ""}>${tr(app, "Money", "Wang")}</option>
              <option value="time" ${typeFilter === "time" ? "selected" : ""}>${tr(app, "Time", "Masa")}</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="s01CitySelect">${tr(app, "Location", "Lokasi")}</label>
            <select id="s01CitySelect" class="field-select">
              <option value="Petaling Jaya" ${cityFilter === "Petaling Jaya" ? "selected" : ""}>Petaling Jaya</option>
              <option value="Subang Jaya" ${cityFilter === "Subang Jaya" ? "selected" : ""}>Subang Jaya</option>
              <option value="Shah Alam" ${cityFilter === "Shah Alam" ? "selected" : ""}>Shah Alam</option>
              <option value="All locations" ${cityFilter === "All locations" ? "selected" : ""}>${tr(app, "All locations", "Semua lokasi")}</option>
            </select>
          </div>
          <button type="button" class="btn btn-teal" id="s01SearchBtn">${tr(app, "Search", "Cari")}</button>
          <button type="button" class="link-btn link-btn-underline" id="s01ClearBtn" style="padding-bottom: 9px;">${tr(app, "Clear", "Kosongkan")}</button>
        </div>
      </div>

      <div class="row-between">
        <span class="muted-xs" style="font-size:12.5px;">${
          ms
            ? `Menunjukkan <strong>${matchingDrives.length}</strong> ${driveWord} untuk <strong>${escapeHtml(cityDisplay)}</strong>`
            : `Showing <strong>${matchingDrives.length}</strong> ${driveWord} for <strong>${escapeHtml(cityDisplay)}</strong>`
        }</span>
        ${cityFilter !== "All locations" ? `<button type="button" class="link-btn link-btn-underline" id="s01ShowAllLocBtn">${tr(app, "View all 4 Selangor locations &rarr;", "Lihat semua 4 lokasi Selangor &rarr;")}</button>` : ""}
      </div>

      ${matchingDrives.length > 0
        ? matchingDrives.map(renderDriveSection).join("")
        : `
          <div class="callout-box">
            <p class="body-sm">${
              ms
                ? `Tiada kempen sepadan dengan "${escapeHtml(s.s01SearchQuery)}" di ${escapeHtml(cityDisplay)}. Klik <strong>Kosongkan</strong> atau <strong>Semak semua</strong> untuk melihat kesemua 4 kempen komuniti Selangor.`
                : `No drives match "${escapeHtml(s.s01SearchQuery)}" in ${escapeHtml(cityDisplay)}. Click <strong>Clear</strong> or <strong>Browse all</strong> to view all 4 Selangor community drives.`
            }</p>
          </div>
        `}

      ${s.showS01AiBanner ? `
        <div class="callout-box callout-mint row-between">
          <div class="stack-sm" style="gap:3px;">
            <span class="body-sm text-teal" style="font-weight:700;">${tr(app, "Why suggested? · AI match preview", "Mengapa dicadangkan? · Pratonton padanan AI")}</span>
            <p class="body-sm">${
              ms
                ? `Rumah Harapan (SE-014) sepadan dengan barangan sampel, bandar dan masa anda. Tanya <strong>Pembantu AI</strong> pada bila-bila masa untuk cadangan langsung.`
                : `Harapan Shelter (SE-014) matches your sample item, city and timing. Ask <strong>AI Assistant</strong> anytime for live recommendations.`
            }</p>
          </div>
          <div class="row-actions">
            <button type="button" class="btn btn-outline" id="s01DismissBtn">${tr(app, "Dismiss", "Tutup")}</button>
            <button type="button" class="btn btn-teal" data-go="s02">${tr(app, "View drive details", "Lihat butiran kempen")}</button>
            <button type="button" class="btn btn-outline" id="s01BrowseAllBtn">${tr(app, "Browse all", "Semak semua")}</button>
          </div>
        </div>
      ` : `
        <div class="row-between">
          <span class="muted-xs">${tr(app, "Featured live workflow: Drive SE-014 · Harapan Shelter, Petaling Jaya", "Aliran kerja langsung pilihan: Kempen SE-014 · Rumah Harapan, Petaling Jaya")}</span>
          <button type="button" class="btn btn-teal" data-go="s02">${tr(app, "View drive details", "Lihat butiran kempen")}</button>
        </div>
      `}
    `;

    mount.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => app.navigateTo(btn.dataset.go));
    });

    mount.querySelectorAll("[data-sample-drive]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const driveId = btn.dataset.sampleDrive;
        const goTarget = btn.dataset.sampleGo || "s03";
        app.showToast(
          tr(
            app,
            `Sample listing ${driveId} — opening full interactive demo for SE-014.`,
            `Senarai sampel ${driveId} — membuka demo interaktif penuh untuk SE-014.`
          ),
          "teal"
        );
        app.navigateTo(goTarget);
      });
    });

    const applyFilter = () => {
      s.s01SearchQuery = mount.querySelector("#s01SearchInput").value;
      s.s01TypeFilter = mount.querySelector("#s01TypeSelect").value;
      s.s01CityFilter = mount.querySelector("#s01CitySelect").value;
      app.renderActiveScreen();
    };
    const clearFilter = () => {
      s.s01SearchQuery = "";
      s.s01TypeFilter = "all";
      s.s01CityFilter = "All locations";
      app.renderActiveScreen();
    };
    mount.querySelector("#s01SearchBtn").addEventListener("click", applyFilter);
    mount.querySelector("#s01SearchInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        applyFilter();
      }
    });
    mount.querySelector("#s01TypeSelect").addEventListener("change", applyFilter);
    mount.querySelector("#s01CitySelect").addEventListener("change", applyFilter);
    mount.querySelector("#s01ClearBtn").addEventListener("click", clearFilter);
    const showAllBtn = mount.querySelector("#s01ShowAllLocBtn");
    if (showAllBtn) {
      showAllBtn.addEventListener("click", clearFilter);
    }
    const dismissBtn = mount.querySelector("#s01DismissBtn");
    if (dismissBtn) {
      dismissBtn.addEventListener("click", () => {
        s.showS01AiBanner = false;
        app.renderActiveScreen();
      });
    }
    const browseBtn = mount.querySelector("#s01BrowseAllBtn");
    if (browseBtn) {
      browseBtn.addEventListener("click", clearFilter);
    }
  }

  // ==========================================================================
  // S02 · Organisation and drive details (02 / 15)
  // ==========================================================================
  function renderS02(mount, app) {
    const s = app.state;
    const unfulfilled = Math.max(0, s.chairsTarget - s.chairsConfirmed);
    const chairsConfPct = (s.chairsConfirmed / s.chairsTarget) * 100;
    const chairsPendPct = (s.chairsPending / s.chairsTarget) * 100;
    const moneyPct = Math.round((s.moneyConfirmed / s.moneyTarget) * 100);
    const moneyRem = Math.max(0, s.moneyTarget - s.moneyConfirmed);
    const volOpen = Math.max(0, s.volTarget - s.volFilled);
    const volPct = (s.volFilled / s.volTarget) * 100;
    const is3D = s.s02ViewMode === "3d";
    const focused = s.s02FocusedZone || "overview";

    const goodsHighlight = is3D && focused === "chairs" ? " card-highlight-emerald" : "";
    const moneyHighlight = is3D && focused === "funding" ? " card-highlight-teal" : "";
    const volHighlight = is3D && focused === "volunteers" ? " card-highlight-indigo" : "";

    mount.innerHTML = `
      ${renderHeaderBreadcrumb(tr(app, "Home / Find needs / Harapan Shelter", "Laman Utama / Cari keperluan / Rumah Harapan"), getSupporterLabel(app))}

      <div class="page-title-group">
        <h1 class="page-title">${tr(app, "Harapan Shelter", "Rumah Harapan")}</h1>
        <p class="page-subtitle">${tr(
          app,
          "A fictional community shelter helping residents get ready for school in Petaling Jaya.",
          "Sebuah rumah perlindungan komuniti fiksyen yang membantu penghuni membuat persediaan sekolah di Petaling Jaya."
        )}</p>
      </div>

      <div class="split-5-7">
        <div class="surface-card card-pad stack-sm">
          <h2 class="h2-navy">${tr(app, "A little about Harapan", "Sedikit tentang Rumah Harapan")}</h2>
          <p class="body-sm">${tr(
            app,
            "We coordinate useful goods, school supplies and hands-on support for shelter residents.",
            "Kami menyelaras barangan berguna, bekalan sekolah dan sokongan praktikal untuk penghuni rumah perlindungan."
          )}</p>
          <p class="muted-xs">shelter@example.org · Petaling Jaya</p>
        </div>

        <div class="callout-box callout-mint stack-sm">
          <span class="muted-xs text-teal" style="font-weight:700;">${tr(app, "Organisation details checked", "Butiran organisasi disemak")}</span>
          <p class="body-sm">${tr(
            app,
            "Identity and organisation contact details are checked in this sample scenario. This is not a guarantee of individual requests.",
            "Identiti dan butiran hubungan organisasi disemak dalam senario sampel ini. Ini bukan jaminan bagi setiap permintaan individu."
          )}</p>
          <div>
            <button type="button" class="link-btn link-btn-danger" id="s02ReportBtn">${tr(app, "Report suspicious activity", "Laporkan aktiviti mencurigakan")}</button>
          </div>
        </div>
      </div>

      <div class="stack-sm">
        <div class="row-between">
          <h2 class="h2-navy" style="font-size:18px;">${tr(app, "School Essentials Drive · SE-014", "Kempen Kelengkapan Sekolah · SE-014")}</h2>
          <div class="row-actions">
            <span class="pill-badge pill-slate">${tr(app, "Deadline 14 Nov 2026", "Tarikh akhir 14 Nov 2026")}</span>
            <div class="view-toggle" role="group" aria-label="${tr(app, "Drive view mode", "Mod paparan kempen")}">
              <button type="button" class="view-toggle-btn${!is3D ? " active" : ""}" id="s02CardsModeBtn" aria-pressed="${!is3D}">${tr(app, "Cards view", "Paparan kad")}</button>
              <button type="button" class="view-toggle-btn${is3D ? " active" : ""}" id="s023dModeBtn" aria-pressed="${is3D}">${tr(app, "3D Room view", "Paparan Bilik 3D")}</button>
            </div>
          </div>
        </div>
        <p class="muted-xs" style="font-size:13px;">${tr(
          app,
          "Help create a safe, well-equipped learning space with chairs, school supplies and sorting support.",
          "Bantu wujudkan ruang pembelajaran yang selamat dan lengkap dengan kerusi, bekalan sekolah serta sokongan pengisihan."
        )}</p>
      </div>

      ${is3D ? `
        <!-- Contextual Inline 3D WebGL Drive Room (No fake demo buttons) -->
        <div class="surface-card viewport-card" id="s02Inline3dCard">
          <div class="viewport-header">
            <h3 class="card-section-title">${tr(app, "Live 3D drive room · SE-014", "Bilik kempen 3D langsung · SE-014")}</h3>
            <div class="camera-presets" role="group" aria-label="${tr(app, "3D camera presets", "Praset kamera 3D")}">
              <button type="button" class="preset-btn${focused === "overview" ? " active" : ""}" data-s02-preset="overview">${tr(app, "Overview", "Gambaran keseluruhan")}</button>
              <button type="button" class="preset-btn${focused === "chairs" ? " active" : ""}" data-s02-preset="chairs">${tr(app, "School chairs", "Kerusi sekolah")}</button>
              <button type="button" class="preset-btn${focused === "funding" ? " active" : ""}" data-s02-preset="funding">${tr(app, "Funding pillar", "Tiang dana")}</button>
              <button type="button" class="preset-btn${focused === "volunteers" ? " active" : ""}" data-s02-preset="volunteers">${tr(app, "Volunteer table", "Meja sukarelawan")}</button>
            </div>
          </div>

          <div class="canvas-frame" id="s02CanvasHost"></div>

          <div class="legend-row">
            <div class="legend-items">
              <span class="legend-item"><span class="legend-dot dot-confirmed"></span><span>${tr(app, "Confirmed received", "Disahkan diterima")}</span></span>
              <span class="legend-item"><span class="legend-dot dot-pending"></span><span>${tr(app, "Awaiting collection (not received)", "Menunggu kutipan (belum diterima)")}</span></span>
              <span class="legend-item"><span class="legend-dot dot-empty"></span><span>${tr(app, "Unfulfilled", "Belum dipenuhi")}</span></span>
            </div>
            <span class="orbit-hint">${tr(app, "Drag to rotate · Scroll to zoom", "Seret untuk putar · Tatal untuk zum")}</span>
          </div>
        </div>
      ` : ""}

      <div class="grid-3">
        <!-- Goods · School chairs -->
        <div class="surface-card card-pad stack-sm${goodsHighlight}" id="s02CardGoods">
          <h3 class="h2-navy">${tr(app, "Goods · School chairs", "Barangan · Kerusi sekolah")}</h3>
          <div class="contrib-stat tabular">${s.chairsConfirmed} ${tr(app, "received", "diterima")} / ${s.chairsTarget} ${tr(app, "target", "sasaran")}</div>
          <div class="progress-track">
            <div class="progress-seg seg-emerald" style="width:${chairsConfPct}%"></div>
            <div class="progress-seg seg-amber" style="width:${chairsPendPct}%"></div>
          </div>
          <strong class="body-sm tabular">${unfulfilled} ${tr(app, "still unfulfilled", "masih belum dipenuhi")}</strong>
          <p class="muted-xs">${tr(
            app,
            `${s.chairsPending} already awaiting collection, not received. New offers are reviewed separately.`,
            `${s.chairsPending} sudah menunggu kutipan, belum diterima. Tawaran baharu disemak secara berasingan.`
          )}</p>
          <p class="muted-xs">${tr(
            app,
            "Good, clean chairs with safe frames. Agree pickup or delivery after acceptance; transport help is not guaranteed.",
            "Kerusi yang baik dan bersih dengan rangka selamat. Setuju kutipan atau penghantaran selepas penerimaan; bantuan pengangkutan tidak dijamin."
          )}</p>
          <div style="margin-top:auto; padding-top:4px;">
            <button type="button" class="btn btn-teal" data-go="s03">${tr(app, "Offer goods", "Tawar barangan")}</button>
          </div>
        </div>

        <!-- Money · School supplies -->
        <div class="surface-card card-pad stack-sm${moneyHighlight}" id="s02CardMoney">
          <h3 class="h2-navy">${tr(app, "Money · School supplies", "Wang · Bekalan sekolah")}</h3>
          <div class="contrib-stat tabular">RM${s.moneyConfirmed} ${tr(app, "confirmed", "disahkan")} / RM${s.moneyTarget}</div>
          <div class="progress-track">
            <div class="progress-seg seg-teal" style="width:${moneyPct}%"></div>
          </div>
          <strong class="body-sm tabular">RM${moneyRem} ${tr(app, "remaining", "berbaki")} · ${moneyPct}%</strong>
          <p class="muted-xs">${tr(
            app,
            "Funds are for school essentials for shelter residents. Only confirmed successful payments update the total.",
            "Dana adalah untuk kelengkapan sekolah penghuni rumah perlindungan. Hanya bayaran berjaya yang disahkan mengemas kini jumlah ini."
          )}</p>
          <div class="callout-box" style="padding:10px 12px;">
            <strong class="body-sm" style="display:block;">${tr(app, "Prototype only", "Prototaip sahaja")}</strong>
            <span class="muted-xs">${tr(app, "No real payment or card details are collected.", "Tiada bayaran sebenar atau butiran kad dikumpul.")}</span>
          </div>
          <div style="margin-top:auto; padding-top:4px;">
            <button type="button" class="btn btn-teal" data-go="s05">${tr(app, "Donate", "Derma")}</button>
          </div>
        </div>

        <!-- Time · Supply sorting -->
        <div class="surface-card card-pad stack-sm${volHighlight}" id="s02CardVol">
          <h3 class="h2-navy">${tr(app, "Time · Supply sorting", "Masa · Pengisihan bekalan")}</h3>
          <div class="contrib-stat tabular">${volOpen} ${tr(app, "of", "daripada")} ${s.volTarget} ${tr(app, "places available", "tempat tersedia")}</div>
          <div class="progress-track">
            <div class="progress-seg seg-indigo" style="width:${volPct}%"></div>
          </div>
          <span class="muted-xs">${tr(app, "Shift at Harapan Shelter", "Syif di Rumah Harapan")}</span>
          <strong class="body-sm">14 Nov 2026 · 09:00–12:00</strong>
          <p class="muted-xs">${tr(
            app,
            "Sort and pack school supplies with the team. Basic sorting skills; age 18+ and a staff safeguarding briefing required.",
            "Isih dan bungkus bekalan sekolah bersama pasukan. Kemahiran pengisihan asas; umur 18+ dan taklimat keselamatan staf diperlukan."
          )}</p>
          <p class="muted-xs">${tr(app, "Staff approval is needed before a place is reserved.", "Kelulusan staf diperlukan sebelum tempat ditempah.")}</p>
          <div style="margin-top:auto; padding-top:4px;">
            <button type="button" class="btn btn-indigo" data-go="s08">${tr(app, "View volunteer shift", "Lihat syif sukarelawan")}</button>
          </div>
        </div>
      </div>

      <div class="row-between" style="padding-top:4px;">
        <button type="button" class="link-btn link-btn-underline" data-go="s01">${tr(app, "&larr; Back to find needs", "&larr; Kembali ke cari keperluan")}</button>
        <button type="button" class="btn btn-outline" id="s02Bottom3dBtn">${
          is3D ? tr(app, "Expand 3D room modal", "Besarkan modal bilik 3D") : tr(app, "Explore in 3D Room view", "Teroka dalam paparan Bilik 3D")
        }</button>
      </div>
    `;

    mount.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => app.navigateTo(btn.dataset.go));
    });
    mount.querySelector("#s02ReportBtn").addEventListener("click", () => {
      app.showToast(
        tr(
          app,
          "Prototype note: suspicious activity reporting opens a moderation check.",
          "Nota prototaip: laporan aktiviti mencurigakan membuka semakan moderasi."
        ),
        "amber"
      );
    });

    mount.querySelector("#s02CardsModeBtn").addEventListener("click", () => {
      if (s.s02ViewMode !== "cards") {
        s.s02ViewMode = "cards";
        app.park3DCanvas();
        app.renderActiveScreen();
      }
    });

    mount.querySelector("#s023dModeBtn").addEventListener("click", () => {
      if (s.s02ViewMode !== "3d") {
        s.s02ViewMode = "3d";
        app.renderActiveScreen();
      }
    });

    mount.querySelector("#s02Bottom3dBtn").addEventListener("click", () => {
      if (is3D) {
        app.open3DModal(s.s02FocusedZone || "overview");
      } else {
        s.s02ViewMode = "3d";
        app.renderActiveScreen();
      }
    });

    if (is3D) {
      const host = mount.querySelector("#s02CanvasHost");
      app.mount3DTo(host, focused);

      const applyPresetFocus = (presetKey, playClick = false) => {
        s.s02FocusedZone = presetKey;
        app.set3DPreset(presetKey, playClick);

        mount.querySelectorAll("[data-s02-preset]").forEach((b) => {
          b.classList.toggle("active", b.dataset.s02Preset === presetKey);
        });
        mount.querySelector("#s02CardGoods").classList.toggle("card-highlight-emerald", presetKey === "chairs");
        mount.querySelector("#s02CardMoney").classList.toggle("card-highlight-teal", presetKey === "funding");
        mount.querySelector("#s02CardVol").classList.toggle("card-highlight-indigo", presetKey === "volunteers");
      };

      mount.querySelectorAll("[data-s02-preset]").forEach((btn) => {
        btn.addEventListener("click", () => applyPresetFocus(btn.dataset.s02Preset, true));
        btn.addEventListener("mouseenter", () => applyPresetFocus(btn.dataset.s02Preset, false));
      });
    } else {
      app.park3DCanvas();
    }
  }

  // ==========================================================================
  // S03 · Offer goods (03 / 15)
  // ==========================================================================
  function renderS03(mount, app) {
    const s = app.state;
    const d = s.s03OfferDraft;
    const unfulfilled = Math.max(0, s.chairsTarget - s.chairsConfirmed);
    const condDisplay = mapDisplay(app, MS_MAPS.condition, d.condition);
    const photoDisplay = d.photoAttached
      ? tr(app, "school_chairs_sample.jpg (attached)", "school_chairs_sample.jpg (dilampirkan)")
      : tr(app, "Upload photo · No file selected", "Muat naik foto · Tiada fail dipilih");

    mount.innerHTML = `
      ${renderHeaderBreadcrumb(tr(app, "Home / Harapan Shelter / SE-014 / Offer goods", "Laman Utama / Rumah Harapan / SE-014 / Tawar barangan"), getSupporterLabel(app))}

      <div class="page-title-group">
        <h1 class="page-title">${tr(app, "Offer your school chairs", "Tawar kerusi sekolah anda")}</h1>
        <p class="page-subtitle">${tr(
          app,
          "Tell the shelter what you can give, then check the summary before sending. Fields marked * are required.",
          "Beritahu rumah perlindungan apa yang boleh anda berikan, kemudian semak ringkasan sebelum menghantar. Medan bertanda * adalah wajib."
        )}</p>
      </div>

      <div class="split-8-4">
        <!-- Left Form Card -->
        <div class="surface-card card-pad stack-md">
          <h2 class="h2-navy">${tr(app, "Item and collection details", "Butiran barangan dan kutipan")}</h2>

          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="s03ItemName">${tr(app, "Item name", "Nama barangan")} <span class="field-req">*</span></label>
              <input id="s03ItemName" class="field-input" type="text" value="${escapeHtml(d.itemName)}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="s03Category">${tr(app, "Category", "Kategori")} <span class="field-req">*</span></label>
              <select id="s03Category" class="field-select">
                <option value="Furniture" ${d.category === "Furniture" ? "selected" : ""}>${tr(app, "Furniture", "Perabot")}</option>
                <option value="Stationery" ${d.category === "Stationery" ? "selected" : ""}>${tr(app, "Stationery", "Alat tulis")}</option>
                <option value="School bags" ${d.category === "School bags" ? "selected" : ""}>${tr(app, "School bags", "Beg sekolah")}</option>
              </select>
            </div>
            <div class="field-group">
              <label class="field-label" for="s03Qty">${tr(app, "Quantity", "Kuantiti")} <span class="field-req">*</span></label>
              <input id="s03Qty" class="field-input" type="number" min="1" max="20" value="${d.qty}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="s03Condition">${tr(app, "Condition", "Keadaan")} <span class="field-req">*</span></label>
              <select id="s03Condition" class="field-select">
                <option value="Good condition" ${d.condition === "Good condition" ? "selected" : ""}>${tr(app, "Good condition", "Keadaan baik")}</option>
                <option value="Like new" ${d.condition === "Like new" ? "selected" : ""}>${tr(app, "Like new", "Seperti baharu")}</option>
                <option value="Fair condition" ${d.condition === "Fair condition" ? "selected" : ""}>${tr(app, "Fair condition", "Keadaan sederhana")}</option>
              </select>
            </div>
            <div class="field-group">
              <label class="field-label" for="s03Dimensions">${tr(app, "Dimensions (each)", "Dimensi (setiap satu)")}</label>
              <input id="s03Dimensions" class="field-input" type="text" value="${escapeHtml(d.dimensions)}" />
            </div>
            <div class="field-group">
              <span class="field-label">${tr(app, "Photo (optional)", "Foto (pilihan)")}</span>
              <button type="button" class="upload-dashed" id="s03PhotoBtn">${escapeHtml(photoDisplay)}</button>
              <span class="muted-xs" style="font-size:11px;">${tr(app, "Beta plan: photos stored in cloud object storage.", "Pelan Beta: foto disimpan dalam storan objek awan.")}</span>
            </div>
            <div class="field-group full-span">
              <label class="field-label" for="s03Description">${tr(app, "Description", "Penerangan")} <span class="field-req">*</span></label>
              <input id="s03Description" class="field-input" type="text" value="${escapeHtml(d.description)}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="s03City">${tr(app, "Collection city", "Bandar kutipan")} <span class="field-req">*</span></label>
              <input id="s03City" class="field-input" type="text" value="${escapeHtml(d.city)}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="s03Handover">${tr(app, "Handover method", "Kaedah serahan")} <span class="field-req">*</span></label>
              <select id="s03Handover" class="field-select">
                <option value="Pickup / Delivery" ${d.handover === "Pickup / Delivery" ? "selected" : ""}>${tr(app, "Pickup / Delivery", "Kutipan / Penghantaran")}</option>
                <option value="Drop-off at shelter" ${d.handover === "Drop-off at shelter" ? "selected" : ""}>${tr(app, "Drop-off at shelter", "Serahan di rumah perlindungan")}</option>
              </select>
            </div>
            <div class="field-group">
              <label class="field-label" for="s03Date">${tr(app, "Available date", "Tarikh tersedia")} <span class="field-req">*</span></label>
              <input id="s03Date" class="field-input" type="text" value="${escapeHtml(d.date)}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="s03Window">${tr(app, "Pickup window", "Waktu kutipan")} <span class="field-req">*</span></label>
              <input id="s03Window" class="field-input" type="text" value="${escapeHtml(d.window)}" />
            </div>
          </div>

          <label class="checkbox-label">
            <input type="checkbox" id="s03TransportCheck" ${d.requestTransport ? "checked" : ""} />
            <span>${tr(app, "Request transport help — subject to availability, not guaranteed.", "Mohon bantuan pengangkutan — tertakluk kepada ketersediaan, tidak dijamin.")}</span>
          </label>
          <p class="muted-xs">${tr(app, "Only your city is public. Share the exact address privately after acceptance.", "Hanya bandar anda dipaparkan secara umum. Kongsi alamat sebenar secara peribadi selepas penerimaan.")}</p>
        </div>

        <!-- Right Review Column -->
        <div class="stack-md">
          <div class="callout-box stack-sm">
            <h2 class="h2-navy">${tr(app, "Review your offer", "Semak tawaran anda")}</h2>
            <span class="muted-xs">${tr(app, "Not yet sent", "Belum dihantar")}</span>
            <hr class="divider-line" />
            <strong class="body-sm">${tr(app, "School Essentials Drive · SE-014", "Kempen Kelengkapan Sekolah · SE-014")}</strong>
            <span class="muted-xs">${tr(app, `Harapan Shelter · ${escapeHtml(d.city)} Deadline 14 Nov 2026`, `Rumah Harapan · ${escapeHtml(d.city)} Tarikh akhir 14 Nov 2026`)}</span>
            <hr class="divider-line" />
            <span class="muted-xs">${tr(app, "Your contribution", "Sumbangan anda")}</span>
            <strong class="body-sm" id="s03SummaryContrib">${d.qty} ${escapeHtml(d.itemName.toLowerCase())} · ${escapeHtml(condDisplay)}</strong>
            <span class="muted-xs">${tr(app, "Proposed collection", "Cadangan kutipan")}</span>
            <strong class="body-sm" id="s03SummaryDate">${escapeHtml(d.date)} · ${escapeHtml(d.window)}</strong>
            <p class="muted-xs">${tr(
              app,
              `${escapeHtml(d.dimensions)} each · Pickup in ${escapeHtml(d.city)}. ${d.requestTransport ? "Transport help requested." : "Self-handover arranged."}`,
              `${escapeHtml(d.dimensions)} setiap satu · Kutipan di ${escapeHtml(d.city)}. ${d.requestTransport ? "Bantuan pengangkutan dimohon." : "Serahan sendiri diatur."}`
            )}</p>
            <p class="muted-xs">${tr(
              app,
              `${unfulfilled} chairs remain unfulfilled. The existing ${s.chairsPending} awaiting collection are separate from this new offer.`,
              `${unfulfilled} kerusi masih belum dipenuhi. ${s.chairsPending} yang sedang menunggu kutipan adalah berasingan daripada tawaran baharu ini.`
            )}</p>

            <label class="checkbox-label">
              <input type="checkbox" id="s03CheckedConfirm" ${d.confirmedReview ? "checked" : ""} />
              <span>${tr(app, "I have checked the item and collection details.", "Saya telah menyemak butiran barangan dan kutipan.")}</span>
            </label>

            <div class="row-actions" style="padding-top:4px;">
              <button type="button" class="btn btn-teal" id="s03SendBtn" ${d.confirmedReview ? "" : "disabled"}>${tr(app, "Send offer", "Hantar tawaran")}</button>
              <button type="button" class="btn btn-outline" data-go="s02">${tr(app, "Back", "Kembali")}</button>
              <button type="button" class="link-btn link-btn-underline" data-go="s02">${tr(app, "Cancel", "Batal")}</button>
            </div>
          </div>

          <div class="callout-box stack-sm" style="gap:4px;">
            <h3 class="h3-navy">${tr(app, "What happens next?", "Apa yang berlaku seterusnya?")}</h3>
            <p class="muted-xs">${tr(app, "The shelter reviews suitability first. Sending an offer does not confirm acceptance or transport.", "Rumah perlindungan menyemak kesesuaian terlebih dahulu. Menghantar tawaran tidak mengesahkan penerimaan atau pengangkutan.")}</p>
          </div>
        </div>
      </div>
    `;

    const syncDraft = () => {
      d.itemName = mount.querySelector("#s03ItemName").value || tr(app, "School chairs", "Kerusi sekolah");
      d.category = mount.querySelector("#s03Category").value;
      d.qty = Math.max(1, Number(mount.querySelector("#s03Qty").value) || 1);
      d.condition = mount.querySelector("#s03Condition").value;
      d.dimensions = mount.querySelector("#s03Dimensions").value;
      d.description = mount.querySelector("#s03Description").value;
      d.city = mount.querySelector("#s03City").value || "Petaling Jaya";
      d.handover = mount.querySelector("#s03Handover").value;
      d.date = mount.querySelector("#s03Date").value;
      d.window = mount.querySelector("#s03Window").value;
      d.requestTransport = mount.querySelector("#s03TransportCheck").checked;
      d.confirmedReview = mount.querySelector("#s03CheckedConfirm").checked;
      mount.querySelector("#s03SummaryContrib").textContent = `${d.qty} ${d.itemName.toLowerCase()} · ${mapDisplay(app, MS_MAPS.condition, d.condition)}`;
      mount.querySelector("#s03SummaryDate").textContent = `${d.date} · ${d.window}`;
      mount.querySelector("#s03SendBtn").disabled = !d.confirmedReview;
    };

    mount.querySelectorAll("input, select").forEach((el) => {
      el.addEventListener("input", syncDraft);
      el.addEventListener("change", syncDraft);
    });

    mount.querySelector("#s03PhotoBtn").addEventListener("click", () => {
      d.photoAttached = !d.photoAttached;
      d.photoLabel = d.photoAttached
        ? tr(app, "school_chairs_sample.jpg (attached)", "school_chairs_sample.jpg (dilampirkan)")
        : tr(app, "Upload photo · No file selected", "Muat naik foto · Tiada fail dipilih");
      mount.querySelector("#s03PhotoBtn").textContent = d.photoLabel;
    });

    mount.querySelector("#s03SendBtn").addEventListener("click", () => {
      app.submitGoodsOfferFromS03();
    });

    mount.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => app.navigateTo(btn.dataset.go));
    });
  }

  // ==========================================================================
  // S04 · Goods offer tracking (04 / 15)
  // ==========================================================================
  function renderS04(mount, app) {
    const s = app.state;
    const offer = s.s04ActiveOffer;
    const unfulfilled = Math.max(0, s.chairsTarget - s.chairsConfirmed);
    const isReceiptConfirmed = offer.status === "confirmed";
    const isAccepted = offer.status === "accepted" || isReceiptConfirmed;
    const isWithdrawn = offer.status === "withdrawn";
    const condDisplay = mapDisplay(app, MS_MAPS.condition, offer.condition);

    const statusBadge = isWithdrawn
      ? `<span class="pill-badge pill-rose">${tr(app, "Withdrawn", "Ditarik balik")}</span>`
      : isReceiptConfirmed
      ? `<span class="pill-badge pill-mint">${tr(app, "Receipt confirmed", "Penerimaan disahkan")}</span>`
      : isAccepted
      ? `<span class="pill-badge pill-mint">${tr(app, "Accepted · handover", "Diterima · serahan")}</span>`
      : `<span class="pill-badge pill-amber">${tr(app, "Pending review", "Menunggu semakan")}</span>`;

    mount.innerHTML = `
      ${renderHeaderBreadcrumb(tr(app, `Home / My contributions / Goods offer ${offer.ref}`, `Laman Utama / Sumbangan saya / Tawaran barangan ${offer.ref}`), getSupporterLabel(app))}

      <div class="page-title-group">
        <h1 class="page-title">${tr(app, "Your offer is with the shelter", "Tawaran anda kini bersama rumah perlindungan")}</h1>
        <p class="page-subtitle">${escapeHtml(offer.ref)} · ${tr(app, "School Essentials Drive SE-014 · Harapan Shelter", "Kempen Kelengkapan Sekolah SE-014 · Rumah Harapan")}, ${escapeHtml(offer.city)}</p>
      </div>

      <div class="split-7-5">
        <div class="surface-card card-pad stack-md">
          <div class="stack-sm">
            <h2 class="h2-navy">${tr(app, `Offer ${escapeHtml(offer.ref)}`, `Tawaran ${escapeHtml(offer.ref)}`)}</h2>
            <div>${statusBadge}</div>
            <p class="body-sm">${
              isWithdrawn
                ? tr(app, "You withdrew this sample offer. You can submit a new offer anytime.", "Anda telah menarik balik tawaran sampel ini. Anda boleh menghantar tawaran baharu pada bila-bila masa.")
                : isReceiptConfirmed
                ? tr(app, "Harapan Shelter confirmed receipt of these chairs. Drive SE-014 received count updated.", "Rumah Harapan telah mengesahkan penerimaan kerusi ini. Kiraan diterima Kempen SE-014 telah dikemas kini.")
                : tr(app, "The shelter will check your chairs and contact you here. No collection is confirmed yet.", "Rumah perlindungan akan memeriksa kerusi anda dan menghubungi anda di sini. Belum ada kutipan yang disahkan lagi.")
            }</p>
          </div>

          <div class="step-tracker">
            <div class="step-node">
              <span class="step-title"><span class="step-dot ${isAccepted ? "is-done" : "is-current"}"></span>${tr(app, "Review", "Semakan")}</span>
              <span class="step-sub">${tr(app, "Current step", "Langkah semasa")}</span>
            </div>
            <div class="step-node">
              <span class="step-title"><span class="step-dot ${isAccepted ? "is-done" : ""}"></span>${tr(app, "Accepted", "Diterima")}</span>
              <span class="step-sub">${tr(app, "After staff review", "Selepas semakan staf")}</span>
            </div>
            <div class="step-node">
              <span class="step-title"><span class="step-dot ${isReceiptConfirmed ? "is-done" : isAccepted ? "is-current" : ""}"></span>${tr(app, "Handover", "Serahan")}</span>
              <span class="step-sub">${tr(app, "After agreement", "Selepas persetujuan")}</span>
            </div>
            <div class="step-node">
              <span class="step-title"><span class="step-dot ${isReceiptConfirmed ? "is-done" : ""}"></span>${tr(app, "Receipt", "Penerimaan")}</span>
              <span class="step-sub">${tr(app, "After delivery", "Selepas penghantaran")}</span>
            </div>
          </div>

          <div class="grid-2">
            <div>
              <span class="muted-xs" style="display:block;">${tr(app, "Offered items", "Barangan ditawarkan")}</span>
              <strong class="body-sm">${offer.qty} ${tr(app, "chairs", "kerusi")} · ${escapeHtml(condDisplay)}</strong>
            </div>
            <div>
              <span class="muted-xs" style="display:block;">${tr(app, "Dimensions (each)", "Dimensi (setiap satu)")}</span>
              <strong class="body-sm">${escapeHtml(offer.dimensions)}</strong>
            </div>
          </div>

          <p class="muted-xs">${escapeHtml(offer.description)} · Jordan Lee · jordan@example.org</p>
          <hr class="divider-line" />
          <div class="row-actions">
            <button type="button" class="btn btn-outline" data-go="s03">${tr(app, "Edit offer", "Sunting tawaran")}</button>
            <button type="button" class="btn btn-outline" id="s04WithdrawBtn" ${isWithdrawn ? "disabled" : ""}>${tr(app, "Withdraw offer", "Tarik balik tawaran")}</button>
            <button type="button" class="link-btn link-btn-underline" data-go="s07">${tr(app, "My contributions", "Sumbangan saya")}</button>
          </div>
        </div>

        <div class="surface-card card-pad stack-sm">
          <h2 class="h2-navy">${tr(app, "Collection arrangements", "Aturan kutipan")}</h2>
          <div><span class="pill-badge ${isAccepted ? "pill-mint" : "pill-amber"}">${
            isAccepted ? tr(app, "Collection agreed", "Kutipan dipersetujui") : tr(app, "Awaiting acceptance", "Menunggu penerimaan")
          }</span></div>
          <div>
            <span class="muted-xs" style="display:block;">${tr(app, "Requested pickup", "Kutipan diminta")}</span>
            <strong class="body-sm">${escapeHtml(offer.date)} · ${escapeHtml(offer.window)}</strong>
          </div>
          <div>
            <span class="muted-xs" style="display:block;">${tr(app, "City", "Bandar")}</span>
            <strong class="body-sm">${escapeHtml(offer.city)}</strong>
          </div>
          <p class="muted-xs">${tr(app, "Transport help requested, not guaranteed. Keep the exact address private until acceptance.", "Bantuan pengangkutan dimohon, tidak dijamin. Rahsiakan alamat sebenar sehingga diterima.")}</p>
          <div class="callout-box stack-sm" style="gap:4px;">
            <strong class="body-sm">${isReceiptConfirmed ? tr(app, "Target updated after receipt", "Sasaran dikemas kini selepas penerimaan") : tr(app, "No target change yet", "Tiada perubahan sasaran lagi")}</strong>
            <p class="muted-xs">${tr(
              app,
              `${s.chairsConfirmed} of ${s.chairsTarget} chairs received; ${unfulfilled} unfulfilled. Pending chairs awaiting collection remain separate until confirmed.`,
              `${s.chairsConfirmed} daripada ${s.chairsTarget} kerusi diterima; ${unfulfilled} belum dipenuhi. Kerusi tertunda yang menunggu kutipan kekal berasingan sehingga disahkan.`
            )}</p>
          </div>
        </div>
      </div>

      <span class="section-kicker-upper">${tr(app, "ALTERNATE UI STATES · Examples only, not the current offer status", "KEADAAN UI ALTERNATIF · Contoh sahaja, bukan status tawaran semasa")}</span>

      <div class="grid-3">
        <div class="surface-card card-pad stack-sm">
          <h3 class="h3-navy">${tr(app, "If accepted", "Jika diterima")}</h3>
          <p class="muted-xs">${tr(app, "Handover proposal: 12 Nov, 10:00–12:00. Confirm transport and share the address privately.", "Cadangan serahan: 12 Nov, 10:00–12:00. Sahkan pengangkutan dan kongsi alamat secara peribadi.")}</p>
          <button type="button" class="link-btn link-btn-underline" data-go="s11">${tr(app, "Confirm proposal / Open staff view", "Sahkan cadangan / Buka paparan staf")}</button>
        </div>
        <div class="surface-card card-pad stack-sm">
          <h3 class="h3-navy">${tr(app, "If more information is needed", "Jika maklumat lanjut diperlukan")}</h3>
          <p class="muted-xs">${tr(app, "“Please add a clear seat photo.” Edit and resend. If declined: read the reason and browse another need.", "“Sila tambah foto tempat duduk yang jelas.” Sunting dan hantar semula. Jika ditolak: baca sebabnya dan cari keperluan lain.")}</p>
          <button type="button" class="link-btn link-btn-underline" data-go="s03">${tr(app, "Update offer / Find another need", "Kemas kini tawaran / Cari keperluan lain")}</button>
        </div>
        <div class="surface-card card-pad stack-sm">
          <h3 class="h3-navy">${tr(app, "Only after receipt", "Hanya selepas penerimaan")}</h3>
          <p class="muted-xs">${tr(app, "5 received for GDS-005 &rarr; 13 received / 7 remaining. Baseline 5 pending stay separate.", "5 diterima untuk GDS-005 &rarr; 13 diterima / 7 berbaki. Baki 5 tertunda kekal berasingan.")}</p>
          <button type="button" class="link-btn link-btn-underline" id="s04View3dBtn">${tr(app, "View confirmed 3D room (S02)", "Lihat bilik 3D disahkan (S02)")}</button>
        </div>
      </div>
    `;

    mount.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => app.navigateTo(btn.dataset.go));
    });
    mount.querySelector("#s04View3dBtn").addEventListener("click", () => {
      app.openS02In3D("chairs");
    });
    mount.querySelector("#s04WithdrawBtn").addEventListener("click", () => {
      app.withdrawActiveGoodsOffer();
    });
  }

  // ==========================================================================
  // S05 · Donate (05 / 15)
  // ==========================================================================
  function renderS05(mount, app) {
    const s = app.state;
    const d = s.s05DonationDraft;
    const moneyPct = Math.round((s.moneyConfirmed / s.moneyTarget) * 100);
    const moneyRem = Math.max(0, s.moneyTarget - s.moneyConfirmed);
    const freqDisplay = mapDisplay(app, MS_MAPS.freq, d.frequency);

    mount.innerHTML = `
      ${renderHeaderBreadcrumb(tr(app, "Home / Harapan Shelter / SE-014 / Donate", "Laman Utama / Rumah Harapan / SE-014 / Derma"), getSupporterLabel(app))}

      <div class="page-title-group">
        <h1 class="page-title">${tr(app, "A little support goes a long way", "Sedikit sokongan membawa makna besar")}</h1>
        <p class="page-subtitle">${tr(app, "Choose an amount for school supplies. You can check everything before the simulated payment.", "Pilih jumlah untuk bekalan sekolah. Anda boleh menyemak semuanya sebelum bayaran simulasi.")}</p>
      </div>

      <div class="split-5-7">
        <!-- Left Column -->
        <div class="stack-md">
          <div class="surface-card card-pad stack-sm">
            <h2 class="h2-navy">${tr(app, "School-supply funding", "Dana bekalan sekolah")}</h2>
            <div><span class="pill-badge pill-slate">${tr(app, "Selected need · SE-014", "Keperluan dipilih · SE-014")}</span></div>
            <strong class="body-sm">${tr(app, "School Essentials Drive", "Kempen Kelengkapan Sekolah")}</strong>
            <span class="muted-xs">${tr(app, "Harapan Shelter · Petaling Jaya", "Rumah Harapan · Petaling Jaya")}</span>
            <p class="body-sm">${tr(app, "Help purchase school essentials for shelter residents before 14 Nov 2026.", "Bantu beli kelengkapan sekolah untuk penghuni rumah perlindungan sebelum 14 Nov 2026.")}</p>
            <div class="contrib-stat tabular">RM${s.moneyConfirmed} ${tr(app, "confirmed of", "disahkan daripada")} RM${s.moneyTarget}</div>
            <div class="progress-track">
              <div class="progress-seg seg-teal" style="width:${moneyPct}%"></div>
            </div>
            <strong class="body-sm tabular">RM${moneyRem} ${tr(app, "remaining", "berbaki")} · ${moneyPct}% ${tr(app, "funded", "dibiayai")}</strong>
            <span class="muted-xs">${tr(app, "Only confirmed successful payments update this total.", "Hanya bayaran berjaya yang disahkan mengemas kini jumlah ini.")}</span>
            <div>
              <button type="button" class="link-btn link-btn-underline" data-go="s01">${tr(app, "Change selected need", "Tukar keperluan dipilih")}</button>
            </div>
          </div>

          <div class="callout-box stack-sm" style="gap:4px;">
            <h3 class="h3-navy">${tr(app, "A safe place to try the flow", "Tempat selamat untuk mencuba aliran ini")}</h3>
            <p class="muted-xs">${tr(app, "This prototype collects no real payments, card details or personal details.", "Prototaip ini tidak mengumpul sebarang bayaran sebenar, butiran kad atau data peribadi.")}</p>
          </div>
        </div>

        <!-- Right Donation Form -->
        <div class="surface-card card-pad stack-md">
          <h2 class="h2-navy">${tr(app, "Choose your donation", "Pilih derma anda")}</h2>

          <div class="field-group">
            <span class="field-label">${tr(app, "Amount (RM)", "Jumlah (RM)")}</span>
            <div class="choice-grid">
              ${[10, 25, 50, "custom"]
                .map((opt) => {
                  const isActive = opt === "custom" ? d.isCustom : !d.isCustom && d.amount === opt;
                  const label = opt === "custom" ? tr(app, "Custom", "Tersuai") : `RM${opt}`;
                  return `<button type="button" class="choice-btn${isActive ? " active" : ""}" data-amt-opt="${opt}">
                    ${isActive && opt !== "custom" ? '<span class="legend-dot dot-confirmed"></span>' : ""}${label}
                  </button>`;
                })
                .join("")}
            </div>
          </div>

          <div class="field-group">
            <label class="field-label" for="s05CustomAmt">${tr(app, "Custom amount (optional)", "Jumlah tersuai (pilihan)")}</label>
            <input id="s05CustomAmt" class="field-input" type="number" min="1" max="500" value="${d.isCustom ? d.amount : ""}" placeholder="${tr(app, "Enter an amount", "Masukkan jumlah")}" />
            <span class="muted-xs" id="s05AmtHint">${tr(
              app,
              `RM${d.amount} is selected above. A custom amount must be greater than zero.`,
              `RM${d.amount} dipilih di atas. Jumlah tersuai mestilah lebih besar daripada sifar.`
            )}</span>
          </div>

          <div class="field-group">
            <span class="field-label">${tr(app, "How often?", "Berapa kerap?")}</span>
            <div class="choice-grid">
              ${["One-off", "Monthly", "Yearly"]
                .map((freq) => {
                  const isActive = d.frequency === freq;
                  return `<button type="button" class="choice-btn${isActive ? " active" : ""}" data-freq-opt="${freq}">
                    ${isActive ? '<span class="step-dot is-current"></span>' : ""}${mapDisplay(app, MS_MAPS.freq, freq)}
                  </button>`;
                })
                .join("")}
            </div>
            <span class="muted-xs">${tr(
              app,
              "One-off means once. Monthly or yearly support repeats until cancelled in My contributions &rarr; Recurring support.",
              "Sekali bermaksud sekali sahaja. Sokongan bulanan atau tahunan berulang sehingga dibatalkan dalam Sumbangan saya &rarr; Sokongan berulang."
            )}</span>
          </div>

          <div class="row-between">
            <div class="stack-sm" style="gap:2px;">
              <strong class="body-sm">${tr(app, "Optional platform tip", "Tip platform pilihan")}</strong>
              <span class="muted-xs">${tr(app, "Off by default. You choose whether to support platform costs.", "Dimatikan secara lalai. Anda memilih sama ada mahu menyokong kos platform.")}</span>
            </div>
            <button type="button" class="pill-badge pill-slate" id="s05TipToggle" style="cursor:pointer;">
              ${d.tip > 0 ? tr(app, `On · RM${d.tip}`, `Aktif · RM${d.tip}`) : tr(app, "Off · RM0", "Tidak aktif · RM0")}
            </button>
          </div>

          <hr class="divider-line" />

          <div class="grid-4" style="gap:10px;">
            <div>
              <span class="muted-xs" style="display:block;">${tr(app, "Donation", "Derma")}</span>
              <strong class="body-sm tabular" id="s05RowDon">RM${d.amount}</strong>
            </div>
            <div>
              <span class="muted-xs" style="display:block;">${tr(app, "Fee", "Yuran")}</span>
              <strong class="body-sm">RM0</strong>
            </div>
            <div>
              <span class="muted-xs" style="display:block;">${tr(app, "Tip", "Tip")}</span>
              <strong class="body-sm tabular" id="s05RowTip">RM${d.tip}</strong>
            </div>
            <div>
              <span class="muted-xs" style="display:block;">${tr(app, "Total", "Jumlah")} · ${escapeHtml(freqDisplay.toLowerCase())}</span>
              <strong class="body-sm tabular" id="s05RowTotal">RM${d.amount + d.tip}</strong>
            </div>
          </div>

          <div class="row-actions">
            <button type="button" class="btn btn-teal" data-go="s06">${tr(app, "Review donation", "Semak derma")}</button>
            <button type="button" class="btn btn-outline" data-go="s02">${tr(app, "Back", "Kembali")}</button>
            <button type="button" class="link-btn link-btn-underline" data-go="s01">${tr(app, "Cancel", "Batal")}</button>
          </div>
        </div>
      </div>
    `;

    mount.querySelectorAll("[data-amt-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.amtOpt;
        if (val === "custom") {
          d.isCustom = true;
          mount.querySelector("#s05CustomAmt").focus();
        } else {
          d.isCustom = false;
          d.amount = Number(val);
        }
        app.renderActiveScreen();
      });
    });

    mount.querySelector("#s05CustomAmt").addEventListener("input", (e) => {
      const n = Number(e.target.value);
      if (n > 0) {
        d.isCustom = true;
        d.amount = Math.min(500, Math.round(n));
        mount.querySelector("#s05AmtHint").textContent = tr(app, `Custom amount RM${d.amount} entered.`, `Jumlah tersuai RM${d.amount} dimasukkan.`);
        mount.querySelector("#s05RowDon").textContent = `RM${d.amount}`;
        mount.querySelector("#s05RowTotal").textContent = `RM${d.amount + d.tip}`;
      }
    });

    mount.querySelectorAll("[data-freq-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        d.frequency = btn.dataset.freqOpt;
        app.renderActiveScreen();
      });
    });

    mount.querySelector("#s05TipToggle").addEventListener("click", () => {
      d.tip = d.tip > 0 ? 0 : 2;
      app.renderActiveScreen();
    });

    mount.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => app.navigateTo(btn.dataset.go));
    });
  }

  // ==========================================================================
  // S06 · Review donation (06 / 15)
  // ==========================================================================
  function renderS06(mount, app) {
    const s = app.state;
    const d = s.s05DonationDraft;
    const moneyRem = Math.max(0, s.moneyTarget - s.moneyConfirmed);
    const total = d.amount + d.tip;
    const freqDisplay = mapDisplay(app, MS_MAPS.freq, d.frequency);

    mount.innerHTML = `
      ${renderHeaderBreadcrumb(tr(app, "Home / Donate / Review donation", "Laman Utama / Derma / Semak derma"), getSupporterLabel(app))}

      <div class="page-title-group">
        <h1 class="page-title">${tr(app, "Check your donation", "Semak derma anda")}</h1>
        <p class="page-subtitle">${tr(app, "Nothing has been paid. Review the recipient and total before continuing.", "Tiada apa-apa yang telah dibayar. Semak penerima dan jumlah sebelum meneruskan.")}</p>
      </div>

      <div class="split-7-5">
        <div class="surface-card card-pad stack-md">
          <h2 class="h2-navy">${tr(app, "Donation summary", "Ringkasan derma")}</h2>
          <div><span class="pill-badge pill-slate">${tr(app, "Ready to simulate", "Sedia untuk simulasi")} · PAY-${String(d.amount).padStart(3, "0")}</span></div>

          <div class="grid-2">
            <div>
              <span class="muted-xs" style="display:block;">${tr(app, "Recipient", "Penerima")}</span>
              <strong class="body-sm">${tr(app, "Harapan Shelter", "Rumah Harapan")}</strong>
            </div>
            <div>
              <span class="muted-xs" style="display:block;">${tr(app, "Location", "Lokasi")}</span>
              <strong class="body-sm">Petaling Jaya</strong>
            </div>
          </div>

          <div class="stack-sm" style="gap:3px;">
            <span class="muted-xs">${tr(app, "Purpose", "Tujuan")}</span>
            <strong class="body-sm">${tr(app, "School-supply funding · School Essentials Drive SE-014", "Dana bekalan sekolah · Kempen Kelengkapan Sekolah SE-014")}</strong>
            <span class="muted-xs">${tr(
              app,
              `Deadline 14 Nov 2026 · Baseline RM${s.moneyConfirmed} / RM${s.moneyTarget} confirmed; RM${moneyRem} remaining.`,
              `Tarikh akhir 14 Nov 2026 · Asas RM${s.moneyConfirmed} / RM${s.moneyTarget} disahkan; RM${moneyRem} berbaki.`
            )}</span>
          </div>

          <hr class="divider-line" />

          <div class="grid-4" style="gap:10px;">
            <div>
              <span class="muted-xs" style="display:block;">${tr(app, "Donation", "Derma")}</span>
              <strong class="body-sm tabular">RM${d.amount}</strong>
            </div>
            <div>
              <span class="muted-xs" style="display:block;">${tr(app, "Frequency", "Kekerapan")}</span>
              <strong class="body-sm">${escapeHtml(freqDisplay)}</strong>
            </div>
            <div>
              <span class="muted-xs" style="display:block;">${tr(app, "Fee", "Yuran")}</span>
              <strong class="body-sm">RM0</strong>
            </div>
            <div>
              <span class="muted-xs" style="display:block;">${tr(app, "Optional tip", "Tip pilihan")} · ${d.tip > 0 ? tr(app, "on", "aktif") : tr(app, "off", "tidak aktif")}</span>
              <strong class="body-sm tabular">RM${d.tip}</strong>
            </div>
          </div>

          <hr class="divider-line" />

          <div class="row-between">
            <strong class="h2-navy">${tr(app, "Total to simulate", "Jumlah untuk disimulasikan")}</strong>
            <strong class="h2-navy tabular">RM${total}</strong>
          </div>

          <label class="checkbox-label">
            <input type="checkbox" id="s06ConfirmCheck" ${d.checkedSummary ? "checked" : ""} />
            <span>${tr(
              app,
              `I have checked the recipient, amount and ${escapeHtml(freqDisplay.toLowerCase())} frequency.`,
              `Saya telah menyemak penerima, jumlah dan kekerapan ${escapeHtml(freqDisplay.toLowerCase())}.`
            )}</span>
          </label>

          <div class="row-actions">
            <button type="button" class="btn btn-teal" id="s06SimulateBtn" ${d.checkedSummary ? "" : "disabled"}>${tr(app, "Simulate payment", "Simulasi bayaran")}</button>
            <button type="button" class="btn btn-outline" data-go="s05">${tr(app, "Edit / Back", "Sunting / Kembali")}</button>
            <button type="button" class="link-btn link-btn-underline" data-go="s02">${tr(app, "Cancel", "Batal")}</button>
          </div>
        </div>

        <div class="stack-md">
          <div class="callout-box stack-sm">
            <h3 class="h3-navy">${tr(app, "Simulation only — no real charge", "Simulasi sahaja — tiada caj sebenar")}</h3>
            <p class="body-sm">${tr(
              app,
              "This is a sample HCI flow. Do not enter bank or card details. “Simulate payment” creates a sample result, not a live transaction.",
              "Ini ialah aliran HCI sampel. Jangan masukkan butiran bank atau kad. “Simulasi bayaran” mencipta keputusan sampel, bukan transaksi sebenar."
            )}</p>
          </div>
          <div class="surface-card card-pad stack-sm">
            <h3 class="h3-navy">${tr(app, "You stay in control", "Anda kekal mengawal")}</h3>
            <p class="body-sm">${tr(app, "Go back to change the amount or frequency, or cancel without a payment.", "Kembali untuk menukar jumlah atau kekerapan, atau batalkan tanpa bayaran.")}</p>
            <p class="muted-xs">${escapeHtml(freqDisplay)} ${tr(app, "selected:", "dipilih:")} ${
              d.frequency === "One-off"
                ? tr(app, "no recurring commitment is created.", "tiada komitmen berulang dicipta.")
                : tr(app, "recurring schedule can be cancelled anytime in My contributions.", "jadual berulang boleh dibatalkan bila-bila masa dalam Sumbangan saya.")
            }</p>
            <div>
              <button type="button" class="link-btn link-btn-underline" id="s06HelpBtn">${tr(app, "Need help with a donation?", "Perlukan bantuan dengan derma?")}</button>
            </div>
          </div>
        </div>
      </div>

      <span class="section-kicker-upper">${tr(app, "ALTERNATE UI STATES · Separate examples, not a live payment result", "KEADAAN UI ALTERNATIF · Contoh berasingan, bukan keputusan bayaran langsung")}</span>

      <div class="grid-2">
        <div class="callout-box stack-sm" style="gap:4px;">
          <h3 class="h3-navy">${tr(app, "Processing example", "Contoh sedang diproses")}</h3>
          <p class="muted-xs">${tr(
            app,
            "PAY-025 is processing. Check My contributions &rarr; Look up payment before trying again to avoid a duplicate.",
            "PAY-025 sedang diproses. Semak Sumbangan saya &rarr; Cari bayaran sebelum mencuba lagi untuk mengelakkan pendua."
          )}</p>
        </div>
        <div class="callout-box callout-rose stack-sm" style="gap:4px;">
          <h3 class="h3-navy">${tr(app, "Failure example", "Contoh kegagalan")}</h3>
          <p class="muted-xs">${tr(
            app,
            "Payment not completed; no confirmed contribution added. Look up PAY-025, then retry the simulation or edit the donation.",
            "Bayaran tidak selesai; tiada sumbangan disahkan ditambah. Semak PAY-025, kemudian cuba simulasi semula atau sunting derma."
          )}</p>
        </div>
      </div>
    `;

    mount.querySelector("#s06ConfirmCheck").addEventListener("change", (e) => {
      d.checkedSummary = e.target.checked;
      mount.querySelector("#s06SimulateBtn").disabled = !d.checkedSummary;
    });
    mount.querySelector("#s06SimulateBtn").addEventListener("click", () => {
      app.simulateDonationFromS06();
    });
    mount.querySelector("#s06HelpBtn").addEventListener("click", () => app.openHelpModal("help"));
    mount.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => app.navigateTo(btn.dataset.go));
    });
  }

  // ==========================================================================
  // S07 · My contributions and confirmation (07 / 15)
  // ==========================================================================
  function renderS07(mount, app) {
    const s = app.state;
    const ms = isMs(app);
    const lp = s.s06LastPayment;
    const moneyPct = Math.round((s.moneyConfirmed / s.moneyTarget) * 100);
    const moneyRem = Math.max(0, s.moneyTarget - s.moneyConfirmed);

    const rowsHtml = s.sessionHistory
      .map((item) => {
        const pillClass =
          item.status === "confirmed" || item.status === "accepted"
            ? "pill-mint"
            : item.status === "withdrawn"
            ? "pill-rose"
            : "pill-amber";
        const linkScreen = item.type === "goods" ? "s04" : item.type === "volunteer" ? "s10" : "s06";
        const titleDisplay = ms && item.titleMs ? item.titleMs : item.title;
        const orgDisplay = ms && item.orgMs ? item.orgMs : item.org;
        const statusDisplay = ms
          ? item.status === "confirmed"
            ? item.type === "money"
              ? "Disahkan · simulasi"
              : "Penerimaan disahkan"
            : item.status === "accepted"
            ? "Diluluskan"
            : item.status === "withdrawn"
            ? "Ditarik balik"
            : item.type === "volunteer"
            ? "Menunggu kelulusan"
            : "Menunggu semakan"
          : item.statusLabel;
        const actionDisplay = ms
          ? item.type === "goods"
            ? "Jejak atau sunting tawaran"
            : item.type === "volunteer"
            ? "Lihat permohonan"
            : "Lihat resit"
          : item.actionLabel;
        return `
          <tr>
            <td class="tabular"><strong>${escapeHtml(item.ref)}</strong></td>
            <td>
              <strong class="body-sm" style="display:block;">${escapeHtml(titleDisplay)}</strong>
              <span class="muted-xs">${escapeHtml(orgDisplay)}</span>
            </td>
            <td><span class="pill-badge ${pillClass}">${escapeHtml(statusDisplay)}</span></td>
            <td><button type="button" class="link-btn link-btn-underline" data-history-go="${linkScreen}" data-history-ref="${escapeHtml(item.ref)}">${escapeHtml(actionDisplay)}</button></td>
          </tr>
        `;
      })
      .join("");

    const lpFreqDisplay = lp ? mapDisplay(app, MS_MAPS.freq, lp.frequency) : tr(app, "One-off", "Sekali");

    mount.innerHTML = `
      ${renderHeaderBreadcrumb(tr(app, "Home / My contributions", "Laman Utama / Sumbangan saya"), getSupporterLabel(app))}

      <div class="page-title-group">
        <h1 class="page-title">${tr(app, "Thank you, Jordan. Your support counts.", "Terima kasih, Jordan. Sokongan anda amat bermakna.")}</h1>
        <p class="page-subtitle">${tr(app, "My contributions · Keep track of what is confirmed and what still needs a response.", "Sumbangan saya · Jejaki apa yang telah disahkan dan apa yang masih memerlukan maklum balas.")}</p>
      </div>

      <div class="split-7-5">
        <div class="callout-box callout-mint stack-sm">
          <span class="muted-xs text-teal" style="font-weight:700;">${
            lp ? tr(app, "Simulated payment successful", "Bayaran simulasi berjaya") : tr(app, "Sample confirmation preview", "Pratonton pengesahan sampel")
          }</span>
          <h2 class="h2-navy" style="font-size:18px;">RM${lp ? lp.amount : 25} ${tr(app, "for school essentials", "untuk kelengkapan sekolah")}</h2>
          <p class="body-sm">${
            lp ? escapeHtml(lp.ref) : "PAY-025"
          } · ${tr(app, "Harapan Shelter", "Rumah Harapan")} · SE-014 · ${escapeHtml(lpFreqDisplay)} ${tr(app, "Donation", "Derma")} RM${lp ? lp.amount : 25} + ${tr(app, "fee", "yuran")} RM0 + tip RM${lp ? lp.tip : 0} = RM${lp ? lp.amount + lp.tip : 25}. ${tr(app, "No real charge.", "Tiada caj sebenar.")}</p>
          <div class="row-actions" style="padding-top:4px;">
            <button type="button" class="btn btn-teal" id="s07ReceiptBtn">${tr(app, "View receipt", "Lihat resit")}</button>
            <button type="button" class="btn btn-outline" data-go="s02">${tr(app, "View drive", "Lihat kempen")}</button>
          </div>
        </div>

        <div class="surface-card card-pad stack-sm">
          <h2 class="h2-navy">${lp ? tr(app, "Post-success funding state", "Keadaan dana selepas kejayaan") : tr(app, "Current funding state", "Keadaan dana semasa")}</h2>
          <div class="contrib-stat tabular">RM${s.moneyConfirmed} / RM${s.moneyTarget} ${tr(app, "confirmed", "disahkan")}</div>
          <div class="progress-track">
            <div class="progress-seg seg-teal" style="width:${moneyPct}%"></div>
          </div>
          <strong class="body-sm tabular">RM${moneyRem} ${tr(app, "remaining", "berbaki")} · ${moneyPct}%</strong>
          <p class="muted-xs">${tr(
            app,
            "Confirmed simulated payments immediately update Drive SE-014 across S01, S02, S11, S15, and the 3D funding pillar in S16.",
            "Bayaran simulasi yang disahkan mengemas kini Kempen SE-014 serta-merta merentas S01, S02, S11, S15, dan tiang dana 3D dalam S16."
          )}</p>
        </div>
      </div>

      <div class="surface-card card-pad stack-sm">
        <h2 class="h2-navy">${tr(app, "Your contribution history", "Sejarah sumbangan anda")}</h2>
        <table class="data-table">
          <thead>
            <tr>
              <th>${tr(app, "Reference", "Rujukan")}</th>
              <th>${tr(app, "School Essentials Drive · SE-014", "Kempen Kelengkapan Sekolah · SE-014")}</th>
              <th>${tr(app, "Status", "Status")}</th>
              <th>${tr(app, "Next step", "Langkah seterusnya")}</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>

      <div class="row-between">
        <div class="stack-sm" style="gap:2px;">
          <strong class="body-sm">${tr(app, "Pending is not confirmed help.", "Sumbangan tertunda bukan bantuan yang disahkan.")}</strong>
          <span class="muted-xs">${tr(app, "Goods count only after receipt; volunteer places and hours need staff confirmation.", "Barangan hanya dikira selepas penerimaan; tempat dan jam sukarelawan memerlukan pengesahan staf.")}</span>
        </div>
        <div class="row-actions" style="gap:16px;">
          <button type="button" class="link-btn link-btn-underline" data-go="s15">${tr(app, "View Impact Updates", "Lihat Kemas Kini Impak")}</button>
          <button type="button" class="link-btn link-btn-underline" id="s07HelpBtn">${tr(app, "Look up a payment / Get help", "Semak bayaran / Dapatkan bantuan")}</button>
        </div>
      </div>
    `;

    mount.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => app.navigateTo(btn.dataset.go));
    });
    mount.querySelectorAll("[data-history-go]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.historyGo;
        if (target === "s06") {
          app.showToast(
            tr(
              app,
              `Receipt ${btn.dataset.historyRef}: Confirmed simulated payment (prototype).`,
              `Resit ${btn.dataset.historyRef}: Bayaran simulasi disahkan (prototaip).`
            ),
            "teal"
          );
        } else {
          app.navigateTo(target);
        }
      });
    });
    mount.querySelector("#s07ReceiptBtn").addEventListener("click", () => {
      app.showToast(
        tr(
          app,
          `Receipt ${lp ? lp.ref : "PAY-025"}: RM${lp ? lp.amount : 25} confirmed for Harapan Shelter (SE-014).`,
          `Resit ${lp ? lp.ref : "PAY-025"}: RM${lp ? lp.amount : 25} disahkan untuk Rumah Harapan (SE-014).`
        ),
        "teal"
      );
    });
    mount.querySelector("#s07HelpBtn").addEventListener("click", () => app.openHelpModal("help"));
  }

  // ==========================================================================
  // S08 · Volunteer opportunities (08 / 15)
  // ==========================================================================
  function renderS08(mount, app) {
    const s = app.state;
    const volOpen = Math.max(0, s.volTarget - s.volFilled);

    mount.innerHTML = `
      ${renderHeaderBreadcrumb(tr(app, "Home / Volunteer / Opportunities", "Laman Utama / Sukarelawan / Peluang"), getSupporterLabel(app))}

      <div class="page-title-group">
        <h1 class="page-title">${tr(app, "Give a little time. Make a real difference.", "Luangkan sedikit masa. Cipta perubahan bermakna.")}</h1>
        <p class="page-subtitle">${tr(app, "Find a task that feels right for you, whether you are joining on your own or with a group.", "Cari tugasan yang sesuai untuk anda, sama ada menyertai secara bersendirian atau berkumpulan.")}</p>
      </div>

      <div class="surface-card card-pad">
        <div class="form-grid-vol">
          <div class="field-group">
            <label class="field-label" for="s08Loc">${tr(app, "Location", "Lokasi")}</label>
            <select id="s08Loc" class="field-select">
              <option value="Petaling Jaya">Petaling Jaya</option>
              <option value="All locations">${tr(app, "All locations", "Semua lokasi")}</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="s08Date">${tr(app, "Date", "Tarikh")}</label>
            <select id="s08Date" class="field-select">
              <option value="14 Nov 2026">14 Nov 2026</option>
              <option value="Any date">${tr(app, "Any date", "Sebarang tarikh")}</option>
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="s08Skills">${tr(app, "Skills", "Kemahiran")}</label>
            <select id="s08Skills" class="field-select">
              <option value="Basic sorting">${tr(app, "Basic sorting", "Pengisihan asas")}</option>
              <option value="All skills">${tr(app, "All skills", "Semua kemahiran")}</option>
            </select>
          </div>
          <button type="button" class="btn btn-indigo" id="s08FindBtn">${tr(app, "Find opportunities", "Cari peluang")}</button>
          <button type="button" class="link-btn link-btn-indigo link-btn-underline" id="s08ClearBtn" style="padding-bottom:9px;">${tr(app, "Clear filters", "Kosongkan penapis")}</button>
        </div>
      </div>

      <div class="split-8-4">
        <div class="surface-card card-pad stack-md">
          <div class="stack-sm">
            <h2 class="h2-navy" style="font-size:17px;">${tr(app, "School-supply sorting", "Pengisihan bekalan sekolah")}</h2>
            <div class="row-actions">
              <span class="pill-badge pill-indigo tabular">${volOpen} ${tr(app, "of", "daripada")} ${s.volTarget} ${tr(app, "places available", "tempat tersedia")}</span>
              <span class="muted-xs">${tr(app, "School Essentials Drive · SE-014", "Kempen Kelengkapan Sekolah · SE-014")}</span>
            </div>
            <span class="muted-xs">${tr(app, "Harapan Shelter · Petaling Jaya", "Rumah Harapan · Petaling Jaya")}</span>
            <p class="body-sm">${tr(app, "Help sort notebooks, pencils and school kits with a friendly staff team. No specialist experience needed.", "Bantu mengisih buku nota, pensel dan kit sekolah bersama pasukan staf yang mesra. Tiada pengalaman khusus diperlukan.")}</p>
          </div>

          <div class="grid-2">
            <div>
              <span class="muted-xs" style="display:block;">${tr(app, "Shift at the shelter", "Syif di rumah perlindungan")}</span>
              <strong class="body-sm">14 Nov 2026 · 09:00–12:00</strong>
            </div>
            <div>
              <span class="muted-xs" style="display:block;">${tr(app, "Skills", "Kemahiran")}</span>
              <strong class="body-sm">${tr(app, "Basic sorting and packing", "Pengisihan dan pembungkusan asas")}</strong>
            </div>
          </div>

          <hr class="divider-line" />

          <div class="stack-sm" style="gap:4px;">
            <strong class="body-sm">${tr(app, "Before you apply", "Sebelum anda memohon")}</strong>
            <p class="muted-xs">${tr(
              app,
              "You must be 18+ and attend a staff safeguarding briefing. Applications need approval; sending one does not reserve a place.",
              "Anda mestilah berumur 18+ dan menghadiri taklimat keselamatan staf. Permohonan memerlukan kelulusan; penghantaran tidak menempah tempat."
            )}</p>
          </div>

          <div class="row-actions">
            <button type="button" class="btn btn-indigo" id="s08ApplyIndivBtn">${tr(app, "Apply as an individual", "Mohon sebagai individu")}</button>
            <button type="button" class="btn btn-outline" id="s08ApplyGroupBtn">${tr(app, "Apply as a group", "Mohon sebagai kumpulan")}</button>
          </div>
        </div>

        <div class="stack-md">
          <div class="callout-box callout-indigo stack-sm">
            <span class="section-kicker-upper text-indigo">${tr(app, "EXPLAINABLE AI · SAMPLE MATCH", "AI BOLEH DITERANGKAN · PADANAN SAMPEL")}</span>
            <h3 class="h2-navy">${tr(app, "Why this is suggested", "Mengapa ini dicadangkan")}</h3>
            <p class="body-sm">${tr(app, "Your selected city, date and basic sorting skills match this shift.", "Bandar, tarikh dan kemahiran pengisihan asas pilihan anda sepadan dengan syif ini.")}</p>
            <p class="muted-xs">${tr(app, "This is a sample rule-based suggestion, not live AI. You choose where you want to help.", "Ini ialah cadangan berasaskan peraturan sampel, bukan AI langsung. Anda pilih tempat anda ingin membantu.")}</p>
            <div>
              <button type="button" class="link-btn link-btn-indigo link-btn-underline" id="s08BrowseBtn">${tr(app, "Browse all opportunities manually", "Semak semua peluang secara manual")}</button>
            </div>
          </div>

          <div class="surface-card card-pad stack-sm">
            <h3 class="h2-navy">${tr(app, "New to volunteering?", "Baharu dalam aktiviti sukarelawan?")}</h3>
            <p class="body-sm">${tr(app, "The team will explain the task and safeguarding expectations before you begin.", "Pasukan kami akan menerangkan tugasan dan jangkaan keselamatan sebelum anda bermula.")}</p>
            <p class="muted-xs">${tr(app, "Need a different time or support to join?", "Perlukan masa berbeza atau sokongan untuk menyertai?")}</p>
            <div>
              <button type="button" class="link-btn link-btn-indigo link-btn-underline" id="s08AskBtn">${tr(app, "Ask the shelter a question", "Tanya soalan kepada rumah perlindungan")}</button>
            </div>
          </div>
        </div>
      </div>

      <div class="row-between">
        <span class="muted-xs">${tr(app, "1 sample opportunity matches these filters.", "1 peluang sampel sepadan dengan penapis ini.")}</span>
        <button type="button" class="link-btn link-btn-indigo link-btn-underline" data-go="s01">${tr(app, "&larr; Back to find needs", "&larr; Kembali ke cari keperluan")}</button>
      </div>
    `;

    mount.querySelector("#s08ApplyIndivBtn").addEventListener("click", () => {
      s.s09VolunteerDraft.mode = "Individual";
      app.navigateTo("s09");
    });
    mount.querySelector("#s08ApplyGroupBtn").addEventListener("click", () => {
      s.s09VolunteerDraft.mode = "Group";
      app.navigateTo("s09");
    });
    mount.querySelector("#s08FindBtn").addEventListener("click", () => {
      app.showToast(tr(app, "Showing 1 matching volunteer shift at Harapan Shelter (SE-014).", "Menunjukkan 1 syif sukarelawan sepadan di Rumah Harapan (SE-014)."), "indigo");
    });
    mount.querySelector("#s08ClearBtn").addEventListener("click", () => {
      mount.querySelector("#s08Loc").value = "All locations";
      mount.querySelector("#s08Date").value = "Any date";
      mount.querySelector("#s08Skills").value = "All skills";
    });
    mount.querySelector("#s08BrowseBtn").addEventListener("click", () => {
      app.showToast(tr(app, "Displaying all sample volunteer shifts for SE-014.", "Memaparkan semua syif sukarelawan sampel untuk SE-014."), "indigo");
    });
    mount.querySelector("#s08AskBtn").addEventListener("click", () => {
      app.showToast(tr(app, "Shelter contact: shelter@example.org (sample prototype).", "Hubungi rumah perlindungan: shelter@example.org (prototaip sampel)."), "indigo");
    });
    mount.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => app.navigateTo(btn.dataset.go));
    });
  }

  // ==========================================================================
  // S09 · Volunteer application (09 / 15)
  // ==========================================================================
  function renderS09(mount, app) {
    const s = app.state;
    const d = s.s09VolunteerDraft;
    const volOpen = Math.max(0, s.volTarget - s.volFilled);
    const modeDisplay = mapDisplay(app, MS_MAPS.mode, d.mode);

    mount.innerHTML = `
      ${renderHeaderBreadcrumb(tr(app, "Home / Volunteer / School-supply sorting / Apply", "Laman Utama / Sukarelawan / Pengisihan bekalan sekolah / Mohon"), getSupporterLabel(app))}

      <div class="page-title-group">
        <h1 class="page-title">${tr(app, "Join the school-supply sorting team", "Sertai pasukan pengisihan bekalan sekolah")}</h1>
        <p class="page-subtitle">${tr(app, "Complete your details and review your application. Fields marked * are required.", "Lengkapkan butiran anda dan semak permohonan anda. Medan bertanda * adalah wajib.")}</p>
      </div>

      <div class="split-7-5">
        <div class="surface-card card-pad stack-md">
          <h2 class="h2-navy">${tr(app, "Your application", "Permohonan anda")}</h2>

          <div class="choice-grid">
            <button type="button" class="choice-btn${d.mode === "Individual" ? " active-indigo" : ""}" data-vol-mode="Individual">
              ${d.mode === "Individual" ? '<span class="step-dot is-current"></span>' : ""}${tr(app, "Individual", "Individu")}
            </button>
            <button type="button" class="choice-btn${d.mode === "Group" ? " active-indigo" : ""}" data-vol-mode="Group">
              ${d.mode === "Group" ? '<span class="step-dot is-current"></span>' : ""}${tr(app, "Group", "Kumpulan")}
            </button>
          </div>
          <span class="muted-xs">${
            d.mode === "Group"
              ? tr(app, "Group size: up to 3 helpers. Each member must meet the screening requirements.", "Saiz kumpulan: sehingga 3 pembantu. Setiap ahli mesti memenuhi syarat saringan.")
              : tr(app, "Group size: shown only when Group is selected. Each member must meet the screening requirements.", "Saiz kumpulan: dipaparkan hanya apabila Kumpulan dipilih. Setiap ahli mesti memenuhi syarat saringan.")
          }</span>

          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="s09Name">${tr(app, "Full name", "Nama penuh")} <span class="field-req">*</span></label>
              <input id="s09Name" class="field-input" type="text" value="${escapeHtml(d.name)}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="s09Email">${tr(app, "Email", "E-mel")} <span class="field-req">*</span></label>
              <input id="s09Email" class="field-input" type="email" value="${escapeHtml(d.email)}" />
            </div>
            <div class="field-group full-span">
              <label class="field-label" for="s09Skills">${tr(app, "Skills or experience", "Kemahiran atau pengalaman")} <span class="field-req">*</span></label>
              <input id="s09Skills" class="field-input" type="text" value="${escapeHtml(d.skills)}" />
            </div>
            <div class="field-group full-span">
              <label class="field-label" for="s09Avail">${tr(app, "Availability", "Ketersediaan")} <span class="field-req">*</span></label>
              <input id="s09Avail" class="field-input" type="text" value="${escapeHtml(d.availability)}" />
            </div>
          </div>

          <label class="checkbox-label is-indigo">
            <input type="checkbox" id="s09AgeCheck" ${d.ageChecked ? "checked" : ""} />
            <span>${tr(app, "I am 18+ and agree to the staff safeguarding briefing before starting.", "Saya berumur 18+ dan bersetuju menghadiri taklimat keselamatan staf sebelum bermula.")}</span>
          </label>

          <div class="field-group">
            <label class="field-label" for="s09Notes">${tr(app, "Anything the team should know? (optional)", "Ada apa-apa yang perlu pasukan ketahui? (pilihan)")}</label>
            <input id="s09Notes" class="field-input" type="text" value="${escapeHtml(d.notes)}" />
          </div>

          <div class="callout-box stack-sm" style="gap:4px;">
            <strong class="body-sm">${tr(app, "Approval comes first", "Kelulusan diutamakan")}</strong>
            <p class="muted-xs">${tr(app, "Submitting does not reserve a place. Staff will review your application and confirm whether you can join.", "Menghantar permohonan tidak menempah tempat. Staf akan menyemak permohonan dan mengesahkan penyertaan anda.")}</p>
          </div>
        </div>

        <div class="callout-box callout-indigo stack-sm">
          <h2 class="h2-navy">${tr(app, "Review before you submit", "Semak sebelum anda hantar")}</h2>
          <span class="muted-xs">${tr(app, "Application not yet sent", "Permohonan belum dihantar")}</span>
          <hr class="divider-line" />
          <strong class="body-sm">${tr(app, "School-supply sorting", "Pengisihan bekalan sekolah")}</strong>
          <span class="muted-xs">${tr(app, "School Essentials Drive · SE-014 Harapan Shelter · Petaling Jaya", "Kempen Kelengkapan Sekolah · SE-014 Rumah Harapan · Petaling Jaya")}</span>
          <span class="muted-xs" style="padding-top:4px;">${tr(app, "Selected shift · at the shelter", "Syif dipilih · di rumah perlindungan")}</span>
          <strong class="body-sm">14 Nov 2026 · 09:00–12:00</strong>
          <span class="muted-xs">${tr(app, "Places before approval", "Tempat sebelum kelulusan")}</span>
          <strong class="body-sm tabular">${volOpen} ${tr(app, "of", "daripada")} ${s.volTarget} ${tr(app, "available", "tersedia")}</strong>
          <hr class="divider-line" />
          <span class="muted-xs">${tr(app, "Applicant", "Pemohon")}</span>
          <strong class="body-sm" id="s09SummaryApplicant">${escapeHtml(d.name)} · ${escapeHtml(modeDisplay)}</strong>
          <p class="muted-xs">${escapeHtml(d.email)} · ${tr(app, "Basic sorting Full shift available · 18+ briefing acknowledged", "Pengisihan asas Syif penuh tersedia · Taklimat 18+ diakui")}</p>

          <label class="checkbox-label is-indigo">
            <input type="checkbox" id="s09ReviewCheck" ${d.reviewChecked ? "checked" : ""} />
            <span>${tr(app, "I have reviewed the shift and my application details.", "Saya telah menyemak syif dan butiran permohonan saya.")}</span>
          </label>

          <div class="row-actions" style="padding-top:4px;">
            <button type="button" class="btn btn-indigo" id="s09SubmitBtn" ${d.ageChecked && d.reviewChecked ? "" : "disabled"}>${tr(app, "Submit application", "Hantar permohonan")}</button>
            <button type="button" class="btn btn-outline" data-go="s08">${tr(app, "Back", "Kembali")}</button>
          </div>
          <div style="padding-top:2px;">
            <button type="button" class="link-btn link-btn-indigo link-btn-underline" data-go="s08">${tr(app, "Cancel application", "Batal permohonan")}</button>
          </div>
        </div>
      </div>
    `;

    mount.querySelectorAll("[data-vol-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        d.mode = btn.dataset.volMode;
        app.renderActiveScreen();
      });
    });

    const syncVol = () => {
      d.name = mount.querySelector("#s09Name").value || "Jordan Lee";
      d.email = mount.querySelector("#s09Email").value || "jordan@example.org";
      d.skills = mount.querySelector("#s09Skills").value;
      d.availability = mount.querySelector("#s09Avail").value;
      d.notes = mount.querySelector("#s09Notes").value;
      d.ageChecked = mount.querySelector("#s09AgeCheck").checked;
      d.reviewChecked = mount.querySelector("#s09ReviewCheck").checked;
      mount.querySelector("#s09SummaryApplicant").textContent = `${d.name} · ${mapDisplay(app, MS_MAPS.mode, d.mode)}`;
      mount.querySelector("#s09SubmitBtn").disabled = !(d.ageChecked && d.reviewChecked);
    };

    mount.querySelectorAll("input").forEach((el) => {
      el.addEventListener("input", syncVol);
      el.addEventListener("change", syncVol);
    });

    mount.querySelector("#s09SubmitBtn").addEventListener("click", () => {
      app.submitVolunteerFromS09();
    });
    mount.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => app.navigateTo(btn.dataset.go));
    });
  }

  // ==========================================================================
  // S10 · Volunteer status (10 / 15)
  // ==========================================================================
  function renderS10(mount, app) {
    const s = app.state;
    const vApp = s.s10ActiveApplication;
    const volOpen = Math.max(0, s.volTarget - s.volFilled);
    const isAccepted = vApp.status === "accepted";
    const isWithdrawn = vApp.status === "withdrawn";
    const modeDisplay = mapDisplay(app, MS_MAPS.mode, vApp.mode);

    mount.innerHTML = `
      ${renderHeaderBreadcrumb(tr(app, `Home / My contributions / Volunteer application ${vApp.ref}`, `Laman Utama / Sumbangan saya / Permohonan sukarelawan ${vApp.ref}`), getSupporterLabel(app))}

      <div class="page-title-group">
        <h1 class="page-title">${
          isAccepted
            ? tr(app, "Your volunteer place is confirmed", "Tempat sukarelawan anda disahkan")
            : tr(app, "Your application is under review", "Permohonan anda sedang disemak")
        }</h1>
        <p class="page-subtitle">${escapeHtml(vApp.ref)} · ${tr(app, "School-supply sorting · School Essentials Drive SE-014", "Pengisihan bekalan sekolah · Kempen Kelengkapan Sekolah SE-014")}</p>
      </div>

      <div class="split-7-5">
        <div class="surface-card card-pad stack-md">
          <div class="stack-sm">
            <h2 class="h2-navy">${tr(app, `We have your application, ${escapeHtml(vApp.name.split(" ")[0])}`, `Kami telah menerima permohonan anda, ${escapeHtml(vApp.name.split(" ")[0])}`)}</h2>
            <div>
              <span class="pill-badge ${
                isWithdrawn ? "pill-rose" : isAccepted ? "pill-mint" : "pill-amber"
              }">${
                isWithdrawn
                  ? tr(app, "Withdrawn", "Ditarik balik")
                  : isAccepted
                  ? tr(app, "Accepted", "Diterima")
                  : tr(app, "Pending approval", "Menunggu kelulusan")
              }</span>
            </div>
            <p class="body-sm">${
              isAccepted
                ? tr(app, "Staff accepted your application. Arrive for the staff safeguarding briefing before starting on 14 Nov.", "Staf telah menerima permohonan anda. Hadir untuk taklimat keselamatan staf sebelum bermula pada 14 Nov.")
                : tr(app, "Harapan Shelter will review your availability and screening acknowledgement. Wait for acceptance before attending.", "Rumah Harapan akan menyemak ketersediaan dan pengakuan saringan anda. Tunggu kelulusan sebelum hadir.")
            }</p>
          </div>

          <div class="grid-2">
            <div>
              <span class="muted-xs" style="display:block;">${tr(app, "Shift at Harapan Shelter, Petaling Jaya", "Syif di Rumah Harapan, Petaling Jaya")}</span>
              <strong class="body-sm">14 Nov 2026 · 09:00–12:00</strong>
            </div>
            <div>
              <span class="muted-xs" style="display:block;">${tr(app, "Applied as", "Memohon sebagai")}</span>
              <strong class="body-sm">${escapeHtml(modeDisplay)} · ${escapeHtml(vApp.name)}</strong>
            </div>
          </div>

          <p class="muted-xs">${tr(
            app,
            `Basic sorting · 18+ · Staff safeguarding briefing acknowledged · ${volOpen} of ${s.volTarget} places available${isAccepted ? " now." : " before approval. No place is reserved yet."}`,
            `Pengisihan asas · 18+ · Taklimat keselamatan staf diakui · ${volOpen} daripada ${s.volTarget} tempat tersedia${isAccepted ? " sekarang." : " sebelum kelulusan. Belum ada tempat ditempah."}`
          )}</p>
          <hr class="divider-line" />
          <div class="row-actions">
            <button type="button" class="btn btn-indigo" data-go="s08">${tr(app, "Return to opportunities", "Kembali ke senarai peluang")}</button>
            <button type="button" class="btn btn-outline" id="s10WithdrawBtn" ${isWithdrawn ? "disabled" : ""}>${tr(app, "Withdraw application", "Tarik balik permohonan")}</button>
          </div>
          <span class="muted-xs">${tr(app, "Withdrawal asks for confirmation before removing your application.", "Penarikan balik memerlukan pengesahan sebelum membuang permohonan anda.")}</span>
        </div>

        <div class="surface-card card-pad stack-sm">
          <h2 class="h2-navy">${tr(app, "Your volunteering record", "Rekod sukarelawan anda")}</h2>
          <div><span class="pill-badge pill-slate">${tr(app, "Locked · Hours and certificate", "Dikunci · Jam dan sijil")}</span></div>
          <strong class="body-sm">${tr(app, "No hours credited yet", "Tiada jam dikreditkan lagi")}</strong>
          <p class="muted-xs">${tr(app, "Staff must confirm attendance after the shift. Applying or being accepted does not earn verified hours.", "Staf mesti mengesahkan kehadiran selepas syif. Memohon atau diterima tidak mengira jam yang disahkan.")}</p>
          <div>
            <button type="button" class="btn btn-outline" disabled>${tr(app, "Certificate unavailable", "Sijil tidak tersedia")}</button>
          </div>
          <div>
            <button type="button" class="link-btn link-btn-indigo link-btn-underline" id="s10HelpBtn">${tr(app, "Contact the shelter / Get help", "Hubungi rumah perlindungan / Dapatkan bantuan")}</button>
          </div>
        </div>
      </div>

      <span class="section-kicker-upper">${tr(app, "ALTERNATE UI STATES · Examples only, not your current application or credit", "KEADAAN UI ALTERNATIF · Contoh sahaja, bukan permohonan atau kredit semasa anda")}</span>

      <div class="grid-3">
        <div class="surface-card card-pad stack-sm">
          <h3 class="h3-navy">${tr(app, "If accepted", "Jika diterima")}</h3>
          <p class="muted-xs">${tr(app, "Your place is confirmed. Arrive for the staff briefing before sorting on 14 Nov, 09:00–12:00.", "Tempat anda disahkan. Hadir untuk taklimat staf sebelum pengisihan pada 14 Nov, 09:00–12:00.")}</p>
          <button type="button" class="link-btn link-btn-indigo link-btn-underline" data-go="s11">${tr(app, "View staff approval (S11)", "Lihat kelulusan staf (S11)")}</button>
        </div>
        <div class="surface-card card-pad stack-sm">
          <h3 class="h3-navy">${tr(app, "If declined", "Jika ditolak")}</h3>
          <p class="muted-xs">${tr(app, "“This shift is now full.” No place was reserved. Choose another opportunity or contact the shelter.", "“Syif ini telah penuh.” Tiada tempat ditempah. Pilih peluang lain atau hubungi rumah perlindungan.")}</p>
          <button type="button" class="link-btn link-btn-indigo link-btn-underline" data-go="s08">${tr(app, "Browse other opportunities", "Semak peluang lain")}</button>
        </div>
        <div class="surface-card card-pad stack-sm">
          <h3 class="h3-navy">${tr(app, "Future · after attendance", "Masa hadapan · selepas kehadiran")}</h3>
          <p class="muted-xs">${tr(app, "Only after staff confirm 14 Nov 2026, 09:00–12:00: 3 verified hours. Certificate then unlocks.", "Hanya selepas staf mengesahkan 14 Nov 2026, 09:00–12:00: 3 jam disahkan. Sijil kemudiannya dibuka.")}</p>
          <button type="button" class="link-btn link-btn-indigo link-btn-underline" id="s10View3dBtn">${tr(app, "View 3D volunteer station (S02)", "Lihat stesen sukarelawan 3D (S02)")}</button>
        </div>
      </div>
    `;

    mount.querySelector("#s10View3dBtn").addEventListener("click", () => {
      app.openS02In3D("volunteers");
    });

    mount.querySelector("#s10WithdrawBtn").addEventListener("click", () => {
      app.withdrawVolunteerApplication();
    });
    mount.querySelector("#s10HelpBtn").addEventListener("click", () => app.openHelpModal("help"));
    mount.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => app.navigateTo(btn.dataset.go));
    });
  }

  // ==========================================================================
  // S11 · Organisation manage requests (11 / 15)
  // ==========================================================================
  function renderS11(mount, app) {
    const s = app.state;
    const unfulfilled = Math.max(0, s.chairsTarget - s.chairsConfirmed);
    const moneyPct = Math.round((s.moneyConfirmed / s.moneyTarget) * 100);
    const moneyRem = Math.max(0, s.moneyTarget - s.moneyConfirmed);
    const volOpen = Math.max(0, s.volTarget - s.volFilled);
    const offer = s.s04ActiveOffer;
    const vApp = s.s10ActiveApplication;
    const condDisplay = mapDisplay(app, MS_MAPS.condition, offer.condition);
    const modeDisplay = mapDisplay(app, MS_MAPS.mode, vApp.mode);

    mount.innerHTML = `
      ${renderHeaderBreadcrumb(tr(app, "Home / For organisations / Manage requests", "Laman Utama / Untuk organisasi / Urus permintaan"), getStaffLabel(app))}

      <div class="page-title-group">
        <h1 class="page-title">${tr(app, "Manage School Essentials Drive", "Urus Kempen Kelengkapan Sekolah")}</h1>
        <p class="page-subtitle">SE-014 · ${tr(app, "Harapan Shelter, Petaling Jaya · Published · Deadline 14 Nov 2026", "Rumah Harapan, Petaling Jaya · Diterbitkan · Tarikh akhir 14 Nov 2026")}</p>
      </div>

      <!-- Top 3 KPI Summary Cards + Right Action Stack -->
      <div class="split-s11-kpi">
        <div class="surface-card card-pad-sm stack-sm" style="gap:4px;">
          <span class="section-kicker-upper">${tr(app, `GOODS · ${s.chairsTarget} school chairs target`, `BARANGAN · Sasaran ${s.chairsTarget} kerusi sekolah`)}</span>
          <strong class="body-sm tabular">${s.chairsConfirmed} ${tr(app, "received", "diterima")} · ${unfulfilled} ${tr(app, "unfulfilled", "belum dipenuhi")}</strong>
          <span class="muted-xs">${s.chairsPending} ${tr(app, "awaiting collection; not received", "menunggu kutipan; belum diterima")}</span>
        </div>

        <div class="surface-card card-pad-sm stack-sm" style="gap:4px;">
          <span class="section-kicker-upper">${tr(app, `MONEY · RM${s.moneyTarget} target`, `WANG · Sasaran RM${s.moneyTarget}`)}</span>
          <strong class="body-sm tabular">RM${s.moneyConfirmed} ${tr(app, "confirmed", "disahkan")} · RM${moneyRem} ${tr(app, "remaining", "berbaki")}</strong>
          <span class="muted-xs">${moneyPct}% · ${tr(app, "confirmed payments only", "bayaran disahkan sahaja")}</span>
        </div>

        <div class="surface-card card-pad-sm stack-sm" style="gap:4px;">
          <span class="section-kicker-upper">${tr(app, "TIME · School-supply sorting", "MASA · Pengisihan bekalan sekolah")}</span>
          <strong class="body-sm tabular">${volOpen} ${tr(app, "of", "daripada")} ${s.volTarget} ${tr(app, "places available", "tempat tersedia")}</strong>
          <span class="muted-xs">14 Nov 2026 · 09:00–12:00</span>
        </div>

        <div class="stack-sm" style="justify-content:center;">
          <button type="button" class="btn btn-teal" data-go="s12">${tr(app, "Create request", "Cipta permintaan")}</button>
          <button type="button" class="btn btn-outline" data-go="s15">${tr(app, "Predictive Analytics (S15)", "Analitik Ramalan (S15)")}</button>
          <button type="button" class="btn btn-outline" id="s11View3dBtn">${tr(app, "View 3D room", "Lihat bilik 3D")}</button>
        </div>
      </div>

      <!-- Main Staff Workspace -->
      <div class="grid-2">
        <!-- Left Stack -->
        <div class="stack-md">
          <div class="surface-card card-pad stack-sm">
            <h2 class="h2-navy">${tr(app, "Pending offers and applications", "Tawaran dan permohonan tertunda")}</h2>
            <table class="data-table">
              <thead>
                <tr>
                  <th>${tr(app, "Reference / Supporter", "Rujukan / Penyokong")}</th>
                  <th>${tr(app, "Contribution / Status", "Sumbangan / Status")}</th>
                </tr>
              </thead>
              <tbody>
                <tr class="list-row-active">
                  <td>
                    <strong class="body-sm">${escapeHtml(offer.ref)} · Jordan Lee</strong><br />
                    <button type="button" class="link-btn link-btn-underline" data-go="s04">${tr(app, "Review selected offer &rarr;", "Semak tawaran dipilih &rarr;")}</button>
                  </td>
                  <td>
                    <span class="body-sm" style="display:block;">${s.chairsPending} ${tr(app, "chairs · Pending handover", "kerusi · Menunggu serahan")}</span>
                    <span class="pill-badge ${s.chairsPending === 0 ? "pill-mint" : "pill-amber"}">${
                      s.chairsPending === 0
                        ? tr(app, "Confirmed", "Disahkan")
                        : offer.status === "accepted"
                        ? tr(app, "Accepted", "Diterima")
                        : tr(app, "Pending review", "Menunggu semakan")
                    }</span>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong class="body-sm">${escapeHtml(vApp.ref)} · ${escapeHtml(vApp.name)}</strong><br />
                    <span class="muted-xs">${escapeHtml(modeDisplay)} · ${tr(app, "Basic sorting · 18+", "Pengisihan asas · 18+")}</span>
                  </td>
                  <td>
                    <span class="pill-badge ${vApp.status === "accepted" ? "pill-mint" : "pill-amber"}">${
                      vApp.status === "accepted" ? tr(app, "Accepted", "Diterima") : tr(app, "Pending approval", "Menunggu kelulusan")
                    }</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="surface-card card-pad stack-sm">
            <h2 class="h2-navy">${tr(app, "Volunteer review", "Semakan sukarelawan")} · ${escapeHtml(vApp.ref)}</h2>
            <p class="body-sm">${tr(app, "Full shift available · Screening acknowledged. Acceptance reserves a place, not verified hours.", "Syif penuh tersedia · Saringan diakui. Penerimaan menempah tempat, bukan jam yang disahkan.")}</p>
            <div class="row-actions">
              <button type="button" class="btn btn-teal" id="s11AcceptVolBtn" ${s.volFilled >= s.volTarget ? "disabled" : ""}>${tr(app, "Accept applicant", "Terima pemohon")}</button>
              <button type="button" class="btn btn-outline" id="s11DeclineVolBtn">${tr(app, "Decline", "Tolak")}</button>
            </div>
            <div class="row-between" style="padding-top:4px;">
              <span class="muted-xs">${tr(app, "After 14 Nov, check actual 09:00–12:00 attendance before crediting 3 hours.", "Selepas 14 Nov, semak kehadiran sebenar 09:00–12:00 sebelum mengkreditkan 3 jam.")}</span>
              <span class="pill-badge pill-slate">${tr(app, "Attendance · locked", "Kehadiran · dikunci")}</span>
            </div>
          </div>
        </div>

        <!-- Right Staff Review Panel -->
        <div class="surface-card card-pad stack-md">
          <div class="stack-sm">
            <h2 class="h2-navy">${tr(app, "Review goods offer", "Semak tawaran barangan")} · ${escapeHtml(offer.ref)}</h2>
            <p class="muted-xs">${offer.qty} ${tr(app, "school chairs", "kerusi sekolah")} · ${escapeHtml(condDisplay)} · ${escapeHtml(offer.dimensions)} ${tr(app, "each", "setiap satu")} · ${escapeHtml(offer.description)} · Jordan Lee · jordan@example.org</p>
            <div class="row-actions">
              <button type="button" class="btn btn-teal" id="s11AcceptOfferBtn">${tr(app, "Accept offer", "Terima tawaran")}</button>
              <button type="button" class="btn btn-outline" id="s11ClarifyBtn">${tr(app, "Ask for clarification", "Minta penjelasan")}</button>
              <button type="button" class="btn btn-outline" id="s11DeclineOfferBtn">${tr(app, "Decline", "Tolak")}</button>
            </div>
            <span class="muted-xs">${tr(app, "Clarify or decline requires a reason the supporter can act on.", "Penjelasan atau penolakan memerlukan sebab yang boleh diambil tindakan oleh penyokong.")}</span>
          </div>

          <hr class="divider-line" />

          <div class="stack-sm">
            <span class="muted-xs">${tr(app, "Collection proposal", "Cadangan kutipan")} · ${
              offer.status === "accepted" ? tr(app, "accepted", "diterima") : tr(app, "pending acceptance", "menunggu penerimaan")
            }</span>
            <strong class="body-sm">Petaling Jaya · ${escapeHtml(offer.date)} · ${escapeHtml(offer.window)}</strong>
            <p class="muted-xs">${tr(app, "Pickup · Transport help requested, not guaranteed. Agree arrangements and share the address privately after acceptance.", "Kutipan · Bantuan pengangkutan dimohon, tidak dijamin. Persetujui aturan dan kongsi alamat secara peribadi selepas penerimaan.")}</p>

            <label class="field-label" for="s11ReceiptQtyInput">${tr(app, "Actual quantity received · after handover", "Kuantiti sebenar diterima · selepas serahan")}</label>
            <div class="row-actions" style="flex-wrap:nowrap;">
              <input id="s11ReceiptQtyInput" class="field-input" type="number" min="0" max="${s.chairsPending}" value="${s.chairsPending > 0 ? s.chairsPending : ""}" placeholder="${tr(app, "Not recorded", "Belum direkodkan")}" />
              <button type="button" class="btn ${s.s11ReceiptChecked && s.chairsPending > 0 ? "btn-teal" : "btn-outline"}" id="s11ConfirmReceiptBtn" ${
                s.s11ReceiptChecked && s.chairsPending > 0 ? "" : "disabled"
              } style="white-space:nowrap;">${
                s.s11ReceiptChecked && s.chairsPending > 0
                  ? tr(app, "Confirm receipt", "Sahkan penerimaan")
                  : tr(app, "Confirm receipt · locked", "Sahkan penerimaan · dikunci")
              }</button>
            </div>

            <label class="checkbox-label">
              <input type="checkbox" id="s11ReceiptCheck" ${s.s11ReceiptChecked ? "checked" : ""} />
              <span>${tr(app, "After handover, check the actual quantity and condition before confirming.", "Selepas serahan, semak kuantiti sebenar dan keadaan sebelum mengesahkan.")}</span>
            </label>

            <p class="muted-xs">${tr(
              app,
              `Only receipt updates the goods target. Confirming ${s.chairsPending} pending chairs updates received count to ${Math.min(s.chairsTarget, s.chairsConfirmed + s.chairsPending)} / ${s.chairsTarget} in S01, S02, S15, and the 3D drive room.`,
              `Hanya penerimaan mengemas kini sasaran barangan. Mengesahkan ${s.chairsPending} kerusi tertunda mengemas kini jumlah diterima kepada ${Math.min(s.chairsTarget, s.chairsConfirmed + s.chairsPending)} / ${s.chairsTarget} dalam S01, S02, S15, dan bilik kempen 3D.`
            )}</p>
          </div>
        </div>
      </div>

      <div class="row-between">
        <span class="muted-xs">${tr(app, "Organisation details checked · Individual requests are not guaranteed.", "Butiran organisasi disemak · Permintaan individu tidak dijamin.")}</span>
        <button type="button" class="link-btn link-btn-underline" data-go="s02">${tr(app, "Edit SE-014 / View public request", "Sunting SE-014 / Lihat permintaan awam")}</button>
      </div>
    `;

    mount.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => app.navigateTo(btn.dataset.go));
    });
    mount.querySelector("#s11View3dBtn").addEventListener("click", () => {
      app.open3DModal("overview");
    });

    mount.querySelector("#s11AcceptOfferBtn").addEventListener("click", () => {
      offer.status = "accepted";
      app.playOfferChime();
      app.showToast(
        tr(
          app,
          `Offer ${offer.ref} accepted — ready for handover confirmation.`,
          `Tawaran ${offer.ref} diterima — sedia untuk pengesahan serahan.`
        ),
        "teal"
      );
      app.renderActiveScreen();
    });
    mount.querySelector("#s11ClarifyBtn").addEventListener("click", () => {
      app.showToast(
        tr(
          app,
          `Clarification prompt sent to Jordan Lee for ${offer.ref}.`,
          `Permintaan penjelasan dihantar kepada Jordan Lee untuk ${offer.ref}.`
        ),
        "amber"
      );
    });
    mount.querySelector("#s11DeclineOfferBtn").addEventListener("click", () => {
      app.showToast(
        tr(
          app,
          "Prototype note: declining requires entering a staff reason.",
          "Nota prototaip: penolakan memerlukan sebab daripada staf."
        ),
        "amber"
      );
    });

    mount.querySelector("#s11ReceiptCheck").addEventListener("change", (e) => {
      s.s11ReceiptChecked = e.target.checked;
      app.renderActiveScreen();
    });
    mount.querySelector("#s11ConfirmReceiptBtn").addEventListener("click", () => {
      const qty = Math.max(1, Number(mount.querySelector("#s11ReceiptQtyInput").value) || s.chairsPending);
      app.staffConfirmChairReceipt(qty);
    });

    mount.querySelector("#s11AcceptVolBtn").addEventListener("click", () => {
      app.staffApproveVolunteer();
    });
    mount.querySelector("#s11DeclineVolBtn").addEventListener("click", () => {
      app.showToast(
        tr(
          app,
          "Volunteer application declined (prototype sample).",
          "Permohonan sukarelawan ditolak (sampel prototaip)."
        ),
        "amber"
      );
    });
  }

  // ==========================================================================
  // S12 · Create organisation request and preview (12 / 15)
  // ==========================================================================
  function renderS12(mount, app) {
    const s = app.state;
    const d = s.s12RequestDraft;

    mount.innerHTML = `
      ${renderHeaderBreadcrumb(tr(app, "Home / For organisations / Manage requests / Create request", "Laman Utama / Untuk organisasi / Urus permintaan / Cipta permintaan"), getStaffLabel(app))}

      <div class="page-title-group">
        <h1 class="page-title">${tr(app, "Create a request", "Cipta permintaan")}</h1>
        <p class="page-subtitle">${tr(app, "Start with the essentials. Review how your request will look before making it public. * Required", "Mulakan dengan perkara asas. Semak bagaimana permintaan anda akan kelihatan sebelum dipaparkan kepada umum. * Wajib")}</p>
      </div>

      <div class="split-7-5">
        <div class="surface-card card-pad stack-md">
          <h2 class="h2-navy">${tr(app, "Request details", "Butiran permintaan")}</h2>

          <div class="callout-box callout-indigo stack-sm">
            <span class="section-kicker-upper text-indigo">${tr(app, "AI assistant · Human review required", "Pembantu AI · Semakan manusia diperlukan")}</span>
            <div class="row-actions">
              <button type="button" class="btn btn-outline" id="s12AiDraftBtn">${tr(app, "Draft with AI", "Draf dengan AI")}</button>
              <button type="button" class="btn btn-outline" id="s12TranslateBtn">${tr(app, "Translate to Bahasa Melayu", "Terjemah ke Bahasa Melayu")}</button>
            </div>
          </div>

          <div class="choice-grid">
            ${["Goods", "Money", "Volunteers"]
              .map((cat) => {
                const isActive = d.category === cat;
                return `<button type="button" class="choice-btn${isActive ? " active" : ""}" data-req-cat="${cat}">
                  ${isActive ? '<span class="step-dot is-current"></span>' : ""}${mapDisplay(app, MS_MAPS.reqCat, cat)}
                </button>`;
              })
              .join("")}
          </div>
          <span class="muted-xs">${tr(app, "Money shows target and purpose fields; Volunteers shows shift, places and screening fields when selected.", "Wang memaparkan medan sasaran dan tujuan; Sukarelawan memaparkan medan syif, tempat dan saringan apabila dipilih.")}</span>

          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="s12Drive">${tr(app, "Drive", "Kempen")} <span class="field-req">*</span></label>
              <input id="s12Drive" class="field-input" type="text" value="${escapeHtml(d.drive)}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="s12Title">${tr(app, "Request title", "Tajuk permintaan")} <span class="field-req">*</span></label>
              <input id="s12Title" class="field-input" type="text" value="${escapeHtml(d.title)}" />
            </div>
            <div class="field-group full-span">
              <label class="field-label" for="s12Purpose">${tr(app, "Purpose", "Tujuan")} <span class="field-req">*</span></label>
              <input id="s12Purpose" class="field-input" type="text" value="${escapeHtml(d.purpose)}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="s12Qty">${tr(app, "Quantity needed", "Kuantiti diperlukan")} <span class="field-req">*</span></label>
              <input id="s12Qty" class="field-input" type="text" value="${escapeHtml(d.quantity)}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="s12Loc">${tr(app, "Location", "Lokasi")} <span class="field-req">*</span></label>
              <input id="s12Loc" class="field-input" type="text" value="${escapeHtml(d.location)}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="s12Deadline">${tr(app, "Deadline", "Tarikh akhir")} <span class="field-req">*</span></label>
              <input id="s12Deadline" class="field-input" type="text" value="${escapeHtml(d.deadline)}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="s12Urgency">${tr(app, "Urgency", "Tahap segera")} <span class="field-req">*</span></label>
              <select id="s12Urgency" class="field-select is-urgent">
                <option value="Urgent" ${d.urgency === "Urgent" ? "selected" : ""}>${tr(app, "Urgent", "Segera")}</option>
                <option value="Standard" ${d.urgency === "Standard" ? "selected" : ""}>${tr(app, "Standard", "Biasa")}</option>
              </select>
            </div>
            <div class="field-group full-span">
              <label class="field-label" for="s12Condition">${tr(app, "Condition requirements", "Syarat keadaan")} <span class="field-req">*</span></label>
              <input id="s12Condition" class="field-input" type="text" value="${escapeHtml(d.conditionReq)}" />
            </div>
            <div class="field-group full-span">
              <label class="field-label" for="s12Handover">${tr(app, "Handover requirements", "Syarat serahan")} <span class="field-req">*</span></label>
              <input id="s12Handover" class="field-input" type="text" value="${escapeHtml(d.handoverReq)}" />
            </div>
          </div>
        </div>

        <!-- Right Live Public Preview -->
        <div class="stack-md">
          <div class="callout-box stack-sm">
            <h2 class="h2-navy">${tr(app, "Live public preview", "Pratonton awam langsung")}</h2>
            <span class="muted-xs">${
              d.published ? tr(app, "Published · Public preview", "Diterbitkan · Pratonton awam") : tr(app, "Draft · Not public", "Draf · Tidak awam")
            }</span>
            <hr class="divider-line" />
            <h3 class="h2-navy" id="s12PreviewTitle">${escapeHtml(d.title)}</h3>
            <span class="muted-xs">${tr(app, "Harapan Shelter", "Rumah Harapan")} · ${escapeHtml(d.location)} · SE-014</span>
            <strong class="body-sm" id="s12PreviewQty">${escapeHtml(d.quantity)} · ${tr(app, "Deadline", "Tarikh akhir")} ${escapeHtml(d.deadline)}</strong>
            <p class="body-sm" id="s12PreviewDesc">${escapeHtml(d.purpose)} ${escapeHtml(d.conditionReq)}</p>
            <div><span class="pill-badge pill-mint">${tr(app, "Organisation details checked", "Butiran organisasi disemak")}</span></div>
            <div>
              <button type="button" class="link-btn link-btn-underline" id="s12EditFocusBtn">${tr(app, "Edit preview details", "Sunting butiran pratonton")}</button>
            </div>
            <p class="muted-xs">${tr(
              app,
              `Exact collection addresses stay private. This draft describes the ${escapeHtml(d.quantity)} target, not additional items.`,
              `Alamat kutipan sebenar dirahsiakan. Draf ini menerangkan sasaran ${escapeHtml(d.quantity)}, bukan barangan tambahan.`
            )}</p>
          </div>

          <div class="surface-card card-pad stack-md">
            <label class="checkbox-label">
              <input type="checkbox" id="s12PublishCheck" ${d.checkedPreview ? "checked" : ""} />
              <span>${tr(app, "I checked the request details and preview.", "Saya telah menyemak butiran permintaan dan pratonton.")}</span>
            </label>
            <p class="muted-xs">${tr(app, "A checked organisation may publish; individual requests are not guaranteed.", "Organisasi yang telah disemak boleh menerbitkan; permintaan individu tidak dijamin.")}</p>
            <div class="row-actions">
              <button type="button" class="btn btn-teal" id="s12PublishBtn" ${d.checkedPreview && d.deadline.trim() ? "" : "disabled"}>${tr(app, "Publish request", "Terbitkan permintaan")}</button>
              <button type="button" class="btn btn-outline" id="s12SaveDraftBtn">${tr(app, "Save draft", "Simpan draf")}</button>
              <button type="button" class="btn btn-outline" data-go="s11">${tr(app, "Back", "Kembali")}</button>
            </div>
            <div class="callout-box callout-rose stack-sm" style="gap:4px;">
              <strong class="body-sm">${tr(app, "Alternate validation example", "Contoh pengesahan alternatif")}</strong>
              <p class="muted-xs">${tr(app, "Missing deadline? “Choose a date on or after today.” Publish is unavailable until corrected.", "Tarikh akhir tiada? “Pilih tarikh pada atau selepas hari ini.” Penerbitan tidak tersedia sehingga diperbetulkan.")}</p>
            </div>
          </div>
        </div>
      </div>
    `;

    mount.querySelectorAll("[data-req-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        d.category = btn.dataset.reqCat;
        if (d.category === "Money") {
          d.title = tr(app, "School-supply funding", "Dana bekalan sekolah");
          d.quantity = "RM500";
        } else if (d.category === "Volunteers") {
          d.title = tr(app, "School-supply sorting", "Pengisihan bekalan sekolah");
          d.quantity = tr(app, "6 volunteers", "6 sukarelawan");
        } else {
          d.title = tr(app, "School chairs", "Kerusi sekolah");
          d.quantity = tr(app, "20 chairs", "20 kerusi");
        }
        app.renderActiveScreen();
      });
    });

    const syncReq = () => {
      d.drive = mount.querySelector("#s12Drive").value;
      d.title = mount.querySelector("#s12Title").value || tr(app, "Untitled request", "Permintaan tanpa tajuk");
      d.purpose = mount.querySelector("#s12Purpose").value;
      d.quantity = mount.querySelector("#s12Qty").value;
      d.location = mount.querySelector("#s12Loc").value;
      d.deadline = mount.querySelector("#s12Deadline").value;
      d.urgency = mount.querySelector("#s12Urgency").value;
      d.conditionReq = mount.querySelector("#s12Condition").value;
      d.handoverReq = mount.querySelector("#s12Handover").value;
      d.checkedPreview = mount.querySelector("#s12PublishCheck").checked;
      mount.querySelector("#s12PreviewTitle").textContent = d.title;
      mount.querySelector("#s12PreviewQty").textContent = `${d.quantity} · ${tr(app, "Deadline", "Tarikh akhir")} ${d.deadline}`;
      mount.querySelector("#s12PreviewDesc").textContent = `${d.purpose} ${d.conditionReq}`;
      mount.querySelector("#s12PublishBtn").disabled = !(d.checkedPreview && d.deadline.trim());
    };

    mount.querySelectorAll("input, select").forEach((el) => {
      el.addEventListener("input", syncReq);
      el.addEventListener("change", syncReq);
    });

    mount.querySelector("#s12AiDraftBtn").addEventListener("click", () => {
      d.purpose = tr(
        app,
        "Create a safe, well-equipped learning space for Harapan Shelter students preparing for the new term.",
        "Mewujudkan ruang pembelajaran yang selamat dan lengkap untuk pelajar Rumah Harapan yang bersedia menghadapi penggal baharu."
      );
      app.showToast(
        tr(
          app,
          "AI draft suggestion inserted — human review required before publishing.",
          "Cadangan draf AI dimasukkan — semakan manusia diperlukan sebelum diterbitkan."
        ),
        "indigo"
      );
      app.renderActiveScreen();
    });
    mount.querySelector("#s12TranslateBtn").addEventListener("click", () => {
      d.title = "Kerusi sekolah";
      d.purpose = "Mewujudkan ruang pembelajaran yang selamat dan selesa untuk penghuni Rumah Harapan.";
      d.conditionReq = "Keadaan baik, tempat duduk bersih dan rangka kukuh.";
      app.showToast(
        tr(
          app,
          "Draft translated to Bahasa Melayu for staff review.",
          "Draf telah diterjemahkan ke Bahasa Melayu untuk semakan staf."
        ),
        "indigo"
      );
      app.renderActiveScreen();
    });
    mount.querySelector("#s12EditFocusBtn").addEventListener("click", () => {
      mount.querySelector("#s12Title").focus();
    });
    mount.querySelector("#s12SaveDraftBtn").addEventListener("click", () => {
      d.published = false;
      app.showToast(tr(app, "Request draft saved locally.", "Draf permintaan disimpan secara tempatan."), "slate");
    });
    mount.querySelector("#s12PublishBtn").addEventListener("click", () => {
      d.published = true;
      app.playConfirmChime();
      app.showToast(
        tr(
          app,
          `Published "${d.title}" for Harapan Shelter (SE-014).`,
          `"${d.title}" diterbitkan untuk Rumah Harapan (SE-014).`
        ),
        "teal"
      );
      app.navigateTo("s11");
    });
    mount.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => app.navigateTo(btn.dataset.go));
    });
  }

  // ==========================================================================
  // S13 · Log in (13 / 15)
  // ==========================================================================
  function renderS13(mount, app) {
    const s = app.state;
    mount.innerHTML = `
      ${renderHeaderBreadcrumb(tr(app, "Home / Log in", "Laman Utama / Log masuk"), tr(app, "You're browsing as a guest", "Anda melayari sebagai tetamu"))}

      <div class="page-title-group">
        <h1 class="page-title">${tr(app, "Welcome back", "Selamat kembali")}</h1>
        <p class="page-subtitle">${tr(app, "Log in to keep track of your help and pick up where you left off. Fields marked * are required.", "Log masuk untuk menjejaki bantuan anda dan sambung dari tempat anda berhenti. Medan bertanda * adalah wajib.")}</p>
      </div>

      <div class="split-8-4">
        <div class="surface-card card-pad stack-md">
          <h2 class="h2-navy">${tr(app, "Log in to HeartsConnect", "Log masuk ke HeartsConnect")}</h2>

          <div class="field-group">
            <label class="field-label" for="s13Email">${tr(app, "Email", "E-mel")} <span class="field-req">*</span></label>
            <input id="s13Email" class="field-input" type="email" placeholder="${tr(app, "Enter your email address", "Masukkan alamat e-mel anda")}" value="${escapeHtml(s.s13Email)}" />
            <span class="muted-xs">${tr(app, "Use the email address linked to your account.", "Gunakan alamat e-mel yang dipautkan ke akaun anda.")}</span>
          </div>

          <div class="field-group">
            <label class="field-label" for="s13Password">${tr(app, "Password", "Kata laluan")} <span class="field-req">*</span></label>
            <div class="input-pw-wrap">
              <input id="s13Password" class="field-input" type="password" placeholder="${tr(app, "Enter your password", "Masukkan kata laluan anda")}" />
              <button type="button" class="pw-toggle-btn" id="s13PwToggle">${tr(app, "Show", "Tunjuk")}</button>
            </div>
          </div>

          <div class="row-between">
            <label class="checkbox-label">
              <input type="checkbox" id="s13Remember" />
              <span>${tr(app, "Remember me on this device (optional)", "Ingat saya pada peranti ini (pilihan)")}</span>
            </label>
            <button type="button" class="link-btn link-btn-underline" id="s13ForgotBtn">${tr(app, "Forgot password?", "Lupa kata laluan?")}</button>
          </div>

          <span class="muted-xs">${tr(app, "Before continuing, check your email format and enter your password. Passwords are case-sensitive.", "Sebelum meneruskan, semak format e-mel dan masukkan kata laluan anda. Kata laluan peka huruf besar/kecil.")}</span>

          <div class="row-actions">
            <button type="button" class="btn btn-teal" id="s13LoginBtn">${tr(app, "Log in", "Log masuk")}</button>
            <button type="button" class="btn btn-outline" data-go="s01">${tr(app, "Back to home", "Kembali ke laman utama")}</button>
          </div>

          <hr class="divider-line" />

          <div class="stack-sm" style="gap:4px;">
            <span class="body-sm">${tr(app, "New to HeartsConnect?", "Baharu di HeartsConnect?")} <button type="button" class="link-btn link-btn-underline" data-go="s14">${tr(app, "Create an account &rarr;", "Cipta akaun &rarr;")}</button></span>
            <span class="muted-xs">${tr(app, "On a shared device? Leave “Remember me” unchecked and log out when you're done.", "Pada peranti kongsi? Biarkan “Ingat saya” tidak ditanda dan log keluar setelah selesai.")}</span>
          </div>
        </div>

        <div class="stack-md">
          <div class="callout-box stack-sm">
            <h3 class="h2-navy">${tr(app, "Your help, in one place", "Bantuan anda, di satu tempat")}</h3>
            <p class="muted-xs">${tr(app, "Return to the contributions and communities you care about.", "Kembali kepada sumbangan dan komuniti yang anda prihatinkan.")}</p>
            <strong class="body-sm">${tr(app, "Follow your contributions", "Ikuti sumbangan anda")}</strong>
            <span class="muted-xs">${tr(app, "Check goods offers, donations and volunteer applications.", "Semak tawaran barangan, derma dan permohonan sukarelawan.")}</span>
            <strong class="body-sm">${tr(app, "Know what happens next", "Ketahui langkah seterusnya")}</strong>
            <span class="muted-xs">${tr(app, "Review updates and the next steps for your support.", "Semak kemas kini dan langkah seterusnya untuk sokongan anda.")}</span>
            <strong class="body-sm">${tr(app, "Keep your details private", "Pastikan butiran anda peribadi")}</strong>
            <span class="muted-xs">${tr(app, "Never share your password with an organisation or volunteer.", "Jangan sekali-kali berkongsi kata laluan anda dengan organisasi atau sukarelawan.")}</span>
          </div>

          <div class="callout-box stack-sm" style="gap:4px;">
            <h3 class="h3-navy">${tr(app, "Prototype only", "Prototaip sahaja")}</h3>
            <p class="muted-xs">${tr(app, "This is a sample login screen, not working authentication. Do not enter real email addresses or passwords.", "Ini ialah skrin log masuk sampel, bukan pengesahan sebenar. Jangan masukkan alamat e-mel atau kata laluan sebenar.")}</p>
          </div>

          <div>
            <span class="muted-xs">${tr(app, "Need a hand?", "Perlukan bantuan?")} <button type="button" class="link-btn link-btn-underline" id="s13HelpBtn">${tr(app, "Get help &rarr;", "Dapatkan bantuan &rarr;")}</button></span>
          </div>
        </div>
      </div>
    `;

    const pwInput = mount.querySelector("#s13Password");
    const pwToggle = mount.querySelector("#s13PwToggle");
    pwToggle.addEventListener("click", () => {
      const hidden = pwInput.type === "password";
      pwInput.type = hidden ? "text" : "password";
      pwToggle.textContent = hidden ? tr(app, "Hide", "Sembunyi") : tr(app, "Show", "Tunjuk");
    });
    mount.querySelector("#s13ForgotBtn").addEventListener("click", () => {
      app.showToast(tr(app, "Sample prototype: password reset link simulated.", "Prototaip sampel: pautan tetapan semula kata laluan disimulasikan."), "teal");
    });
    mount.querySelector("#s13LoginBtn").addEventListener("click", () => {
      s.isGuest = false;
      app.playClickCue();
      app.showToast(tr(app, "Signed in as Jordan Lee (Sample supporter).", "Log masuk sebagai Jordan Lee (Penyokong sampel)."), "teal");
      app.navigateTo("s01");
    });
    mount.querySelector("#s13HelpBtn").addEventListener("click", () => app.openHelpModal("help"));
    mount.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => app.navigateTo(btn.dataset.go));
    });
  }

  // ==========================================================================
  // S14 · Sign up (14 / 15)
  // ==========================================================================
  function renderS14(mount, app) {
    const s = app.state;
    const role = s.s14JoinAs;
    const roleDisplay = mapDisplay(app, MS_MAPS.joinRole, role);

    mount.innerHTML = `
      ${renderHeaderBreadcrumb(tr(app, "Home / Sign up", "Laman Utama / Daftar"), tr(app, "You're browsing as a guest", "Anda melayari sebagai tetamu"))}

      <div class="page-title-group">
        <h1 class="page-title">${tr(app, "A little help starts here", "Sedikit bantuan bermula di sini")}</h1>
        <p class="page-subtitle">${tr(app, "Create an account to support your community in your own way. Fields marked * are required.", "Cipta akaun untuk menyokong komuniti anda mengikut cara anda sendiri. Medan bertanda * adalah wajib.")}</p>
      </div>

      <div class="split-8-4">
        <div class="surface-card card-pad stack-md">
          <h2 class="h2-navy">${tr(app, "Your account details", "Butiran akaun anda")}</h2>

          <div class="field-group">
            <span class="field-label">${tr(app, "I'm joining as", "Saya menyertai sebagai")} <span class="field-req">*</span></span>
            <div class="choice-grid">
              ${["Individual", "Business", "Organisation"]
                .map((opt) => {
                  const isActive = role === opt;
                  return `<button type="button" class="choice-btn${isActive ? " active" : ""}" data-join-role="${opt}">
                    ${isActive ? '<span class="step-dot is-current"></span>' : '<span class="step-dot"></span>'}${mapDisplay(app, MS_MAPS.joinRole, opt)}
                  </button>`;
                })
                .join("")}
            </div>
            <span class="muted-xs">${escapeHtml(roleDisplay)} ${tr(
              app,
              "selected · Offer goods, donate or volunteer. You can edit your choice before continuing.",
              "dipilih · Tawar barangan, derma atau jadi sukarelawan. Anda boleh menyunting pilihan sebelum meneruskan."
            )}</span>
          </div>

          <div class="form-grid-2">
            <div class="field-group">
              <label class="field-label" for="s14Name">${tr(app, "Full name", "Nama penuh")} <span class="field-req">*</span></label>
              <input id="s14Name" class="field-input" type="text" placeholder="${tr(app, "Enter your full name", "Masukkan nama penuh anda")}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="s14Email">${tr(app, "Email", "E-mel")} <span class="field-req">*</span></label>
              <input id="s14Email" class="field-input" type="email" placeholder="${tr(app, "Enter your email address", "Masukkan alamat e-mel anda")}" />
            </div>
            <div class="field-group">
              <label class="field-label" for="s14Pw">${tr(app, "Password", "Kata laluan")} <span class="field-req">*</span></label>
              <div class="input-pw-wrap">
                <input id="s14Pw" class="field-input" type="password" placeholder="${tr(app, "Create a password", "Cipta kata laluan")}" />
                <button type="button" class="pw-toggle-btn" data-pw-for="s14Pw">${tr(app, "Show", "Tunjuk")}</button>
              </div>
            </div>
            <div class="field-group">
              <label class="field-label" for="s14PwConfirm">${tr(app, "Confirm password", "Sahkan kata laluan")} <span class="field-req">*</span></label>
              <div class="input-pw-wrap">
                <input id="s14PwConfirm" class="field-input" type="password" placeholder="${tr(app, "Re-enter your password", "Masukkan semula kata laluan anda")}" />
                <button type="button" class="pw-toggle-btn" data-pw-for="s14PwConfirm">${tr(app, "Show", "Tunjuk")}</button>
              </div>
            </div>
          </div>

          <span class="muted-xs">${tr(app, "Use at least 8 characters, including a letter and a number. Both password entries must match.", "Gunakan sekurang-kurangnya 8 aksara, termasuk huruf dan nombor. Kedua-dua kata laluan mesti sepadan.")}</span>

          <label class="checkbox-label">
            <input type="checkbox" id="s14Agree" />
            <span>${tr(app, "I agree to the", "Saya bersetuju dengan")} <button type="button" class="link-btn link-btn-underline" id="s14TermsBtn">${tr(app, "Terms of use", "Terma penggunaan")}</button> ${tr(app, "and acknowledge the", "dan mengakui")} <button type="button" class="link-btn link-btn-underline" id="s14PrivacyBtn">${tr(app, "Privacy notice", "Notis privasi")}</button>. *</span>
          </label>

          <span class="muted-xs">${tr(app, "Before continuing, complete every required field, check your email format and tick the acknowledgement above.", "Sebelum meneruskan, lengkapkan setiap medan wajib, semak format e-mel dan tandakan pengakuan di atas.")}</span>

          <div class="row-actions">
            <button type="button" class="btn btn-teal" id="s14CreateBtn">${tr(app, "Create account", "Cipta akaun")}</button>
            <button type="button" class="btn btn-outline" data-go="s01">${tr(app, "Back to home", "Kembali ke laman utama")}</button>
          </div>

          <hr class="divider-line" />
          <span class="body-sm">${tr(app, "Already have an account?", "Sudah mempunyai akaun?")} <button type="button" class="link-btn link-btn-underline" data-go="s13">${tr(app, "Log in &rarr;", "Log masuk &rarr;")}</button></span>
        </div>

        <div class="stack-md">
          <div class="callout-box stack-sm">
            <h3 class="h2-navy">${tr(app, "Make your help count", "Jadikan bantuan anda bermakna")}</h3>
            <p class="muted-xs">${tr(app, "One account, practical ways to connect with local needs.", "Satu akaun, cara praktikal untuk berhubung dengan keperluan tempatan.")}</p>
            <p class="muted-xs"><strong>${tr(app, "Individual", "Individu")} ·</strong> ${tr(app, "Give useful items, fund essentials or offer your time.", "Beri barangan berguna, biayai keperluan asas atau tawarkan masa anda.")}</p>
            <p class="muted-xs"><strong>${tr(app, "Business", "Perniagaan")} ·</strong> ${tr(app, "Coordinate support on behalf of your business.", "Selaraskan sokongan bagi pihak perniagaan anda.")}</p>
            <strong class="body-sm">${tr(app, "Joining as an organisation?", "Menyertai sebagai organisasi?")}</strong>
            <p class="muted-xs">${tr(
              app,
              "If you select Organisation, we'll ask for organisation details next. These need review before requests can be published. Registration is not automatic verification.",
              "Jika anda memilih Organisasi, kami akan meminta butiran organisasi seterusnya. Ini memerlukan semakan sebelum permintaan dapat diterbitkan. Pendaftaran bukan pengesahan automatik."
            )}</p>
          </div>

          <div class="callout-box stack-sm" style="gap:4px;">
            <h3 class="h3-navy">${tr(app, "Your privacy matters", "Privasi anda penting")}</h3>
            <p class="muted-xs">${tr(app, "Prototype only · No account is created and no details are collected. Do not enter real personal information or passwords.", "Prototaip sahaja · Tiada akaun dicipta dan tiada butiran dikumpul. Jangan masukkan maklumat peribadi atau kata laluan sebenar.")}</p>
          </div>

          <div>
            <span class="muted-xs">${tr(app, "Questions before joining?", "Ada soalan sebelum menyertai?")} <button type="button" class="link-btn link-btn-underline" id="s14HelpBtn">${tr(app, "Get help &rarr;", "Dapatkan bantuan &rarr;")}</button></span>
          </div>
        </div>
      </div>
    `;

    mount.querySelectorAll("[data-join-role]").forEach((btn) => {
      btn.addEventListener("click", () => {
        s.s14JoinAs = btn.dataset.joinRole;
        app.renderActiveScreen();
      });
    });

    mount.querySelectorAll("[data-pw-for]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const input = mount.querySelector(`#${btn.dataset.pwFor}`);
        const hidden = input.type === "password";
        input.type = hidden ? "text" : "password";
        btn.textContent = hidden ? tr(app, "Hide", "Sembunyi") : tr(app, "Show", "Tunjuk");
      });
    });

    mount.querySelector("#s14CreateBtn").addEventListener("click", () => {
      s.isGuest = false;
      app.playClickCue();
      app.showToast(
        tr(
          app,
          `Sample ${roleDisplay} account preview created for Jordan Lee.`,
          `Pratonton akaun sampel ${roleDisplay} dicipta untuk Jordan Lee.`
        ),
        "teal"
      );
      app.navigateTo(role === "Organisation" ? "s11" : "s01");
    });
    mount.querySelector("#s14TermsBtn").addEventListener("click", () => app.openHelpModal("privacy"));
    mount.querySelector("#s14PrivacyBtn").addEventListener("click", () => app.openHelpModal("privacy"));
    mount.querySelector("#s14HelpBtn").addEventListener("click", () => app.openHelpModal("help"));
    mount.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => app.navigateTo(btn.dataset.go));
    });
  }

  // ==========================================================================
  // S15 · Predictive shortage analytics and impact (15 / 15)
  // ==========================================================================
  function renderS15(mount, app) {
    const s = app.state;
    const suppliedChairs = s.chairsConfirmed + s.chairsPending;
    const chairGap = Math.max(0, s.chairsTarget - suppliedChairs);
    const unfulfilled = Math.max(0, s.chairsTarget - s.chairsConfirmed);
    const moneyPct = Math.round((s.moneyConfirmed / s.moneyTarget) * 100);
    const volHours = s.volFilled * 3 + 12;
    const reusedItems = 20 + s.chairsConfirmed;
    const confPct = (s.chairsConfirmed / s.chairsTarget) * 100;
    const pendPct = (s.chairsPending / s.chairsTarget) * 100;

    // Map live suppliedChairs onto final chart coordinate (y: 25 = top 24, 0 = bottom 156)
    const endY = Math.max(24, 156 - (suppliedChairs / 25) * 132);

    mount.innerHTML = `
      ${renderHeaderBreadcrumb(tr(app, "Home / Organisation portal / Predictive analytics", "Laman Utama / Portal organisasi / Analitik ramalan"), getStaffLabel(app))}

      <div class="page-header-row">
        <div class="page-title-group">
          <h1 class="page-title">${tr(app, "Predictive shortage analytics &amp; impact", "Analitik ramalan kekurangan &amp; impak")}</h1>
          <p class="page-subtitle">${tr(app, "Harapan Shelter · School Essentials Drive (SE-014) · 14 Nov 2026 deadline", "Rumah Harapan · Kempen Kelengkapan Sekolah (SE-014) · Tarikh akhir 14 Nov 2026")}</p>
        </div>
        <div class="row-actions">
          <button type="button" class="btn btn-outline" id="s15View3dBtn">${tr(app, "View 3D room", "Lihat bilik 3D")}</button>
          <button type="button" class="btn btn-outline" data-go="s11">${tr(app, "Back to Manage Requests", "Kembali ke Urus Permintaan")}</button>
        </div>
      </div>

      <!-- Top 4 KPI Cards -->
      <div class="grid-4">
        <div class="surface-card card-pad stack-sm" style="gap:6px;">
          <span class="body-sm" style="font-weight:600; color:var(--navy-title);">${tr(app, "Projected 30-Day Chair Gap", "Unjuran Jurang Kerusi 30 Hari")}</span>
          <div class="stat-lg text-danger tabular">${
            chairGap === 0
              ? tr(app, "0 chairs", "0 kerusi")
              : `−${chairGap} ${tr(app, "chairs", "kerusi")}`
          }</div>
          <span class="muted-xs">${tr(app, "Projected supply vs. target", "Unjuran bekalan berbanding sasaran")}</span>
        </div>
        <div class="surface-card card-pad stack-sm" style="gap:6px;">
          <span class="body-sm" style="font-weight:600; color:var(--navy-title);">${tr(app, "Current Fulfillment Rate", "Kadar Pemenuhan Semasa")}</span>
          <div class="stat-lg text-teal tabular">${moneyPct}%</div>
          <span class="muted-xs">RM${s.moneyConfirmed} ${tr(app, "of", "daripada")} RM${s.moneyTarget} ${tr(app, "confirmed", "disahkan")}</span>
        </div>
        <div class="surface-card card-pad stack-sm" style="gap:6px;">
          <span class="body-sm" style="font-weight:600; color:var(--navy-title);">${tr(app, "Verified Volunteer Hours", "Jam Sukarelawan Disahkan")}</span>
          <div class="stat-lg text-indigo tabular">${volHours} ${tr(app, "hrs", "jam")}</div>
          <span class="muted-xs">${tr(app, "Staff-confirmed hours · Sample", "Jam disahkan staf · Sampel")}</span>
        </div>
        <div class="surface-card card-pad stack-sm" style="gap:6px;">
          <span class="body-sm" style="font-weight:600; color:var(--navy-title);">${tr(app, "Reused Items Diverted", "Barangan Diguna Semula")}</span>
          <div class="stat-lg text-teal tabular">${reusedItems} ${tr(app, "items", "unit")}</div>
          <span class="muted-xs">${tr(app, "SDG 12 · Sample impact", "SDG 12 · Impak sampel")}</span>
        </div>
      </div>

      <!-- Forecast Chart + Urgency Alerts -->
      <div class="split-8-4">
        <div class="surface-card card-pad stack-sm">
          <div class="row-between">
            <h2 class="h2-navy">${tr(app, "School chair supply forecast", "Ramalan bekalan kerusi sekolah")}</h2>
            <span class="section-kicker-upper text-teal">${tr(app, "SAMPLE FORECAST DATA", "DATA RAMALAN SAMPEL")}</span>
          </div>

          <div class="chart-wrap">
            <svg viewBox="0 0 640 190" width="100%" height="190" role="img" aria-label="${tr(app, "School chair supply forecast chart", "Carta ramalan bekalan kerusi sekolah")}">
              <!-- Projection shaded area (31 Oct to 14 Nov) -->
              <rect x="330" y="20" width="280" height="136" fill="#EFF6FF" />
              <text x="338" y="14" font-size="10" font-weight="600" fill="#64748B">${tr(app, "PROJECTION", "UNJURAN")}</text>

              <!-- Horizontal gridlines & Y labels -->
              ${[0, 5, 10, 15, 20, 25]
                .map((val) => {
                  const y = 156 - (val / 25) * 132;
                  return `
                    <line x1="42" y1="${y}" x2="610" y2="${y}" stroke="#E2E8F0" stroke-width="1" />
                    <text x="32" y="${y + 4}" text-anchor="end" font-size="11" fill="#64748B">${val}</text>
                  `;
                })
                .join("")}

              <!-- X axis labels -->
              <text x="52" y="176" text-anchor="middle" font-size="11" fill="#64748B">${tr(app, "17 Oct", "17 Okt")}</text>
              <text x="191" y="176" text-anchor="middle" font-size="11" fill="#64748B">${tr(app, "24 Oct", "24 Okt")}</text>
              <text x="330" y="176" text-anchor="middle" font-size="11" fill="#64748B">${tr(app, "31 Oct", "31 Okt")}</text>
              <text x="470" y="176" text-anchor="middle" font-size="11" fill="#64748B">7 Nov</text>
              <text x="604" y="176" text-anchor="end" font-size="11" fill="#64748B">14 Nov</text>

              <!-- Expected demand (dashed indigo) -->
              <polyline fill="none" stroke="#4F46E5" stroke-width="2.5" stroke-dasharray="6,4"
                points="52,114 191,103 330,92 470,71 604,50" />

              <!-- Historical + projected supply (solid teal) -->
              <polyline fill="none" stroke="#0F766E" stroke-width="3"
                points="52,145 191,130 330,114 470,98 604,${endY.toFixed(1)}" />
            </svg>
          </div>

          <div class="legend-items" style="font-size:12px;">
            <span class="legend-item">
              <span class="legend-dot" style="background:#0F766E;"></span>
              <span style="color:#0F766E; font-weight:600;">${tr(app, "Historical + projected supply", "Bekalan sejarah + unjuran")}</span>
            </span>
            <span class="legend-item">
              <span style="display:inline-block; width:14px; border-top:2px solid #4F46E5;"></span>
              <span style="color:#0F3D5E; font-weight:600;">${tr(app, "Expected demand", "Permintaan dijangka")}</span>
            </span>
          </div>
        </div>

        <div class="surface-card card-pad stack-md">
          <h2 class="h2-navy">${tr(app, "Urgency alerts", "Amaran kecemasan")}</h2>
          <div class="callout-box callout-rose stack-sm" style="gap:6px;">
            <span class="section-kicker-upper text-danger">${
              chairGap > 0 ? tr(app, "HIGH RISK", "RISIKO TINGGI") : tr(app, "ON TRACK", "MENGIKUT JADUAL")
            }</span>
            <strong class="body-sm text-danger" style="font-size:14px;">${
              chairGap > 0
                ? tr(app, "School chairs projected short before 14 Nov", "Kerusi sekolah diunjurkan tidak mencukupi sebelum 14 Nov")
                : tr(app, "School chair target reached before 14 Nov", "Sasaran kerusi sekolah dicapai sebelum 14 Nov")
            }</strong>
            <p class="body-sm">${tr(
              app,
              `Sample projection: ${suppliedChairs} chairs supplied against demand for ${s.chairsTarget}.`,
              `Unjuran sampel: ${suppliedChairs} kerusi dibekalkan berbanding permintaan sebanyak ${s.chairsTarget}.`
            )}</p>
          </div>
          <div>
            <button type="button" class="btn btn-teal" data-go="s12">${tr(app, "Create Targeted Appeal", "Cipta Rayuan Bersasar")}</button>
          </div>
          <span class="muted-xs">${tr(app, "FR 21 · Predictive Data Analytics", "FR 21 · Analitik Data Ramalan")}</span>
        </div>
      </div>

      <!-- Bottom Pledged vs Confirmed Breakdown -->
      <div class="surface-card card-pad stack-sm">
        <div class="row-between">
          <h2 class="h2-navy">${tr(app, "Pledged vs. confirmed breakdown", "Pecahan ikrar berbanding disahkan")}</h2>
          <span class="muted-xs">${tr(app, `School chairs · ${s.chairsTarget} target`, `Kerusi sekolah · sasaran ${s.chairsTarget}`)}</span>
        </div>

        <div class="progress-track">
          <div class="progress-seg seg-emerald" style="width:${confPct}%"></div>
          <div class="progress-seg seg-amber" style="width:${pendPct}%"></div>
        </div>

        <div class="legend-items" style="font-size:12px;">
          <span class="legend-item">
            <span class="legend-dot dot-confirmed"></span>
            <strong class="text-navy">${s.chairsConfirmed} ${tr(app, "staff-confirmed receipts", "penerimaan disahkan staf")}</strong>
          </span>
          <span class="legend-item">
            <span class="legend-dot dot-pending"></span>
            <strong style="color:#92400E;">${s.chairsPending} ${tr(app, "awaiting collection (not received)", "menunggu kutipan (belum diterima)")}</strong>
          </span>
          <span class="legend-item">
            <span class="legend-dot" style="background:#64748B;"></span>
            <strong class="text-navy">${chairGap} ${tr(app, "not yet pledged", "belum diikrar")}</strong>
          </span>
        </div>

        <p class="muted-xs">${unfulfilled} ${tr(app, "chairs remain unfulfilled until receipt is confirmed.", "kerusi masih belum dipenuhi sehingga penerimaan disahkan.")}</p>
      </div>
    `;

    mount.querySelectorAll("[data-go]").forEach((btn) => {
      btn.addEventListener("click", () => app.navigateTo(btn.dataset.go));
    });
    mount.querySelector("#s15View3dBtn").addEventListener("click", () => {
      app.open3DModal("overview");
    });
  }

  // Export screen renderers cleanly
  window.HeartsConnectScreens = {
    s01: renderS01,
    s02: renderS02,
    s03: renderS03,
    s04: renderS04,
    s05: renderS05,
    s06: renderS06,
    s07: renderS07,
    s08: renderS08,
    s09: renderS09,
    s10: renderS10,
    s11: renderS11,
    s12: renderS12,
    s13: renderS13,
    s14: renderS14,
    s15: renderS15
  };

  // Render initial screen (#s01..#s15, default S01) once screens.js has registered
  if (window.HeartsConnectApp) {
    const hashId = (window.location && window.location.hash ? window.location.hash : "")
      .replace("#", "")
      .toLowerCase();
    if (hashId === "s16") {
      window.HeartsConnectApp.openS02In3D("overview");
    } else if (hashId && window.HeartsConnectScreens[hashId]) {
      window.HeartsConnectApp.navigateTo(hashId);
    } else {
      window.HeartsConnectApp.renderActiveScreen();
    }
  }
})();
