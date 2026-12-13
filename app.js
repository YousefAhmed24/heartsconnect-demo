/* ==========================================================================
   HeartsConnect — Integrated 15-Screen Prototype (S01–S15)
   Harapan Shelter • School Essentials Drive (SE-014)
   Standard Web APIs:
     1. WebGL (OpenGL ES 2.0/3.0 web standard via Three.js r128)
     2. W3C Web Audio API (AudioContext, OscillatorNode, GainNode)
     3. W3C Web Speech API (window.speechSynthesis)
   ========================================================================== */

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. Exact Baseline Data & Live Application State
  // --------------------------------------------------------------------------
  const BASELINE = Object.freeze({
    chairsConfirmed: 8,    // Solid emerald 3D chairs
    chairsPending: 5,      // Translucent amber 3D chairs (awaiting collection)
    chairsTarget: 20,      // Remaining 7 = wireframe unfulfilled slots
    moneyConfirmed: 300,   // RM300 confirmed (60% of RM500)
    moneyTarget: 500,
    volFilled: 2,          // 2 filled volunteer stations (4 of 6 places available)
    volTarget: 6
  });

  function makeDefaultSessionHistory() {
    return [
      {
        ref: "GDS-005",
        type: "goods",
        title: "5 school chairs · Good condition",
        titleMs: "5 kerusi sekolah · Keadaan baik",
        org: "Harapan Shelter · Petaling Jaya",
        orgMs: "Rumah Harapan · Petaling Jaya",
        status: "pending",
        statusLabel: "Pending review",
        actionLabel: "Track or edit offer"
      },
      {
        ref: "VOL-006",
        type: "volunteer",
        title: "School-supply sorting · 14 Nov",
        titleMs: "Pengisihan bekalan sekolah · 14 Nov",
        org: "Harapan Shelter · Petaling Jaya",
        orgMs: "Rumah Harapan · Petaling Jaya",
        status: "pending",
        statusLabel: "Pending approval",
        actionLabel: "View application"
      }
    ];
  }

  const state = {
    chairsConfirmed: BASELINE.chairsConfirmed,
    chairsPending: BASELINE.chairsPending,
    chairsTarget: BASELINE.chairsTarget,
    moneyConfirmed: BASELINE.moneyConfirmed,
    moneyTarget: BASELINE.moneyTarget,
    volFilled: BASELINE.volFilled,
    volTarget: BASELINE.volTarget,
    lang: "en",            // "en" | "ms"
    audioMuted: false,
    ambientEnabled: false,
    activePreset: "overview",
    isSpeaking: false,
    currentScreen: "s01",
    s02ViewMode: "cards",  // "cards" | "3d"
    s02FocusedZone: "overview", // "overview" | "chairs" | "funding" | "volunteers"
    isGuest: false,
    showS01AiBanner: true,
    s01SearchQuery: "",
    s01TypeFilter: "all",
    s01CityFilter: "Petaling Jaya",
    s03OfferDraft: {
      itemName: "School chairs",
      category: "Furniture",
      qty: 5,
      condition: "Good condition",
      dimensions: "45 × 45 × 80 cm",
      photoAttached: false,
      photoLabel: "Upload photo · No file selected",
      description: "Sturdy frames and clean seats, ready for pickup.",
      city: "Petaling Jaya",
      handover: "Pickup / Delivery",
      date: "12 Nov 2026",
      window: "10:00–12:00",
      requestTransport: true,
      confirmedReview: true
    },
    s04ActiveOffer: {
      ref: "GDS-005",
      qty: 5,
      condition: "Good condition",
      dimensions: "45 × 45 × 80 cm",
      description: "Sturdy frames and clean seats",
      city: "Petaling Jaya",
      date: "12 Nov 2026",
      window: "10:00–12:00",
      status: "pending"
    },
    s05DonationDraft: {
      amount: 25,
      isCustom: false,
      frequency: "One-off",
      tip: 0,
      checkedSummary: true
    },
    s06LastPayment: null,
    s09VolunteerDraft: {
      mode: "Individual",
      name: "Jordan Lee",
      email: "jordan@example.org",
      skills: "Basic sorting and packing; happy to follow staff guidance.",
      availability: "14 Nov 2026 · Full shift, 09:00–12:00",
      notes: "No additional support requested.",
      ageChecked: true,
      reviewChecked: true
    },
    s10ActiveApplication: {
      ref: "VOL-006",
      mode: "Individual",
      name: "Jordan Lee",
      status: "pending"
    },
    s11ReceiptChecked: false,
    s12RequestDraft: {
      category: "Goods",
      drive: "School Essentials Drive · SE-014",
      title: "School chairs",
      purpose: "Create a safe, well-equipped learning space for shelter residents.",
      quantity: "20 chairs",
      location: "Petaling Jaya",
      deadline: "14 Nov 2026",
      urgency: "Urgent",
      conditionReq: "Good condition, clean seats and safe, sturdy frames.",
      handoverReq: "Agree pickup or delivery after acceptance; transport not guaranteed.",
      checkedPreview: true,
      published: false
    },
    s13Email: "",
    s14JoinAs: "Individual",
    sessionHistory: makeDefaultSessionHistory()
  };

  // --------------------------------------------------------------------------
  // 2. Bilingual Copy (English en-US & Bahasa Melayu ms-MY)
  // --------------------------------------------------------------------------
  const I18N = {
    en: {
      pageTitle: "HeartsConnect — Community Support Prototype (S01–S15)",
      brandWordmark: "HeartsConnect",
      brandTag: "ASSIGNMENT 2 PROTOTYPE",
      navFindNeeds: "Find needs",
      navOfferGoods: "Offer goods",
      navDonate: "Donate",
      navVolunteer: "Volunteer",
      navContributions: "My contributions",
      navAccount: "Account",
      navHelp: "Help",
      navOrgPortal: "Organisation portal",
      navLogin: "Log in",
      navSignup: "Sign up",
      readStatus: "Listen",
      stopReading: "Stop",
      audioOn: "Sound: ON",
      audioMuted: "Sound: OFF",
      a11yContext: (s) => {
        const volOpen = Math.max(0, s.volTarget - s.volFilled);
        return `Drive SE-014 live · ${s.chairsConfirmed}/${s.chairsTarget} chairs · RM${s.moneyConfirmed} · ${volOpen} vol open`;
      },
      footerLeft: "Prototype • Sample data • No real payments",
      footerTech: "Tech & APIs",
      footerPrivacy: "Privacy",
      footerHelp: "Get help",
      threeModal: {
        eyebrow: "WEBGL 3D DRIVE ROOM · SE-014",
        title: "Harapan Shelter · Live 3D Drive Room",
        sub: "Drag to rotate · Scroll to zoom · Synchronized live with SE-014",
        presets: {
          overview: "Overview",
          chairs: "School chairs",
          funding: "Funding pillar",
          volunteers: "Volunteer table"
        },
        legendConfirmed: "Confirmed received",
        legendPending: "Awaiting collection (not received)",
        legendEmpty: "Unfulfilled",
        orbitHint: "Drag to rotate · Scroll to zoom",
        closeAria: "Close 3D room dialog"
      },
      ai: {
        fabLabel: "AI Assistant",
        title: "HeartsConnect AI Assistant",
        badge: "Sample AI · Rule-based prototype",
        placeholder: "Ask about needs, shortages, or drafting...",
        sendBtn: "Send",
        closeAria: "Close AI Assistant",
        welcomeHtml:
          `Hi! I&rsquo;m the <strong>HeartsConnect AI Assistant</strong>. Pick a quick prompt below or ask about ` +
          `live <strong>SE-014</strong> progress, shortages, donating, or drafting a staff appeal.`,
        chips: [
          { label: "I have 5 chairs in PJ", prompt: "I have 5 chairs in PJ" },
          { label: "I have extra rice & food in PJ", prompt: "I have extra rice & food in PJ" },
          { label: "What's the most urgent shortage?", prompt: "What's the most urgent shortage?" },
          { label: "How can I donate RM25 or volunteer?", prompt: "How can I donate RM25 or volunteer?" },
          { label: "Draft an urgent BM appeal for staff", prompt: "Draft an urgent BM appeal for staff" }
        ]
      },
      screenMap: [
        { id: "s01", label: "S01 · Home & Find Needs" },
        { id: "s02", label: "S02 · Organisation & Drive Details (+3D)" },
        { id: "s03", label: "S03 · Offer Goods" },
        { id: "s04", label: "S04 · Goods Offer Tracking" },
        { id: "s05", label: "S05 · Donate" },
        { id: "s06", label: "S06 · Review Donation" },
        { id: "s07", label: "S07 · My Contributions & Confirmation" },
        { id: "s08", label: "S08 · Volunteer Opportunities" },
        { id: "s09", label: "S09 · Volunteer Application" },
        { id: "s10", label: "S10 · Volunteer Status" },
        { id: "s11", label: "S11 · Organisation Manage Requests" },
        { id: "s12", label: "S12 · Create Request & Preview" },
        { id: "s13", label: "S13 · Log In" },
        { id: "s14", label: "S14 · Sign Up" },
        { id: "s15", label: "S15 · Predictive Analytics & Impact" }
      ],
      webglActive: "WebGL Active",
      webglUnavailable: "WebGL Unavailable",
      audioActive: "Web Audio Active",
      audioStandby: "Web Audio Ready (Auto)",
      audioMutedStatus: "Web Audio Muted",
      audioUnavailable: "Web Audio Unavailable",
      speechReady: "Web Speech Ready (EN / BM)",
      speechSpeaking: "Speaking (EN)...",
      speechUnavailable: "Web Speech Unavailable",
      toasts: {
        confirmedChairs: (moved, total) => `Confirmed +${moved} pending chairs (${total}/20 received)`,
        offeredChair: (pending) => `Offered +1 chair to awaiting collection (${pending} pending)`,
        chairsFull: "All 20 chair slots are already committed or received.",
        addedMoney: (added, total) => `Confirmed +RM${added} funding (RM${total}/RM${state.moneyTarget})`,
        moneyFull: "Supply funding target of RM500 is already 100% funded.",
        approvedVol: (filled, open) => `Volunteer station #${filled} approved (${open} of 6 places open)`,
        volFull: "All 6 volunteer sorting stations are filled.",
        resetDone: "Baseline SE-014 restored (8 chairs, 5 pending, RM300, 2 volunteers).",
        cameraPreset: (name) => `Camera focused: ${name}`,
        audioMutedToast: "Sound off (audio cues silenced).",
        audioUnmutedToast: "Sound on — Web Audio cues active.",
        speechStarted: "Reading current screen status aloud (EN).",
        speechUnavailable: "Web Speech API is not supported in this browser.",
        offerSent: (ref, pending) => `Offer ${ref} sent to Harapan Shelter (${pending} awaiting collection).`,
        offerWithdrawn: (ref) => `Offer ${ref} withdrawn.`,
        donationConfirmed: (ref, added) => `Simulated payment ${ref} confirmed (+RM${added} to SE-014).`,
        donationLogged: (ref) => `Simulated payment ${ref} logged (RM500 funding target already 100%).`,
        volSubmitted: (ref) => `Application ${ref} submitted for staff review.`,
        volWithdrawn: (ref) => `Application ${ref} withdrawn.`,
        staffChairsConfirmed: (moved, confirmed, target) => `Staff confirmed receipt of +${moved} chairs (${confirmed}/${target} received).`,
        aiBmLoaded: "Urgent BM appeal loaded into S12 for human staff review."
      },
      speakStatus: (s) => {
        const unfulfilled = Math.max(0, s.chairsTarget - s.chairsConfirmed);
        const pct = Math.round((s.moneyConfirmed / s.moneyTarget) * 100);
        const volOpen = Math.max(0, s.volTarget - s.volFilled);
        const gap = Math.max(0, s.chairsTarget - (s.chairsConfirmed + s.chairsPending));
        switch (s.currentScreen) {
          case "s03":
            return `Screen 3: Offer goods for School Essentials Drive S E zero one four. Draft is ${s.s03OfferDraft.qty} ${s.s03OfferDraft.itemName.toLowerCase()}, handover on ${s.s03OfferDraft.date}, ${s.s03OfferDraft.window}. Note: Beta plan stores handover photos in cloud object storage.`;
          case "s04":
            return `Screen 4: Goods offer tracking for reference ${s.s04ActiveOffer.ref}. Status is ${s.s04ActiveOffer.status}, ${s.s04ActiveOffer.qty} school chairs in ${s.s04ActiveOffer.city}, scheduled ${s.s04ActiveOffer.date}, ${s.s04ActiveOffer.window}.`;
          case "s05":
            return `Screen 5: Donate to Harapan Shelter. Current selected amount is ${s.s05DonationDraft.amount} Ringgit Malaysia, frequency ${s.s05DonationDraft.frequency}, with zero Ringgit platform fee.`;
          case "s06":
            return `Screen 6: Review donation to Harapan Shelter. Amount ${s.s05DonationDraft.amount} Ringgit Malaysia plus ${s.s05DonationDraft.tip} Ringgit tip, ${s.s05DonationDraft.frequency}. Simulated prototype payment.`;
          case "s07":
            return `Screen 7: My contributions and confirmation. Showing ${s.sessionHistory.length} activity records for Drive S E zero one four. Latest funds total ${s.moneyConfirmed} of ${s.moneyTarget} Ringgit confirmed.`;
          case "s08":
            return `Screen 8: Volunteer opportunities. School-supply sorting on 14 November 2026 has ${volOpen} of ${s.volTarget} places available at Harapan Shelter.`;
          case "s09":
            return `Screen 9: Volunteer application draft for ${s.s09VolunteerDraft.name}, applying as ${s.s09VolunteerDraft.mode}, shift ${s.s09VolunteerDraft.availability}.`;
          case "s10":
            return `Screen 10: Volunteer application status for reference ${s.s10ActiveApplication.ref}. Applicant ${s.s10ActiveApplication.name}, status is ${s.s10ActiveApplication.status}.`;
          case "s11":
            return `Screen 11: Organisation portal manage requests. ${s.chairsPending} chairs awaiting collection confirmation, ${s.chairsConfirmed} of ${s.chairsTarget} received, and ${volOpen} volunteer places remaining.`;
          case "s12":
            return `Screen 12: Create request and preview for ${s.s12RequestDraft.title}, target ${s.s12RequestDraft.quantity}, status ${s.s12RequestDraft.published ? "published live" : "draft preview"}.`;
          case "s13":
            return `Screen 13: Log in to HeartsConnect as a supporter or verified organisation staff member.`;
          case "s14":
            return `Screen 14: Sign up to HeartsConnect as ${s.s14JoinAs}.`;
          case "s15":
            return `Screen 15: Predictive Analytics and Impact for Drive S E zero one four. Chairs need forecast: ${gap > 0 ? `${gap} chair gap remaining` : "target fully covered"}. Funding is at ${pct} percent with ${s.moneyConfirmed} Ringgit confirmed.`;
          default:
            return (
              `Harapan Shelter, Drive S E zero one four status update. ` +
              `School chairs: ${s.chairsConfirmed} confirmed received out of ${s.chairsTarget} target, ` +
              `with ${s.chairsPending} awaiting collection and ${unfulfilled} still unfulfilled. ` +
              `School supplies funding: ${s.moneyConfirmed} Malaysian Ringgit confirmed out of ${s.moneyTarget} Ringgit, which is ${pct} percent. ` +
              `Supply sorting volunteers: ${s.volFilled} of ${s.volTarget} stations filled, leaving ${volOpen} places available.`
            );
        }
      }
    },
    ms: {
      pageTitle: "HeartsConnect — Prototaip Sokongan Komuniti (S01–S15)",
      brandWordmark: "HeartsConnect",
      brandTag: "PROTOTAIP TUGASAN 2",
      navFindNeeds: "Cari keperluan",
      navOfferGoods: "Tawar barangan",
      navDonate: "Derma",
      navVolunteer: "Sukarelawan",
      navContributions: "Sumbangan saya",
      navAccount: "Akaun",
      navHelp: "Bantuan",
      navOrgPortal: "Portal organisasi",
      navLogin: "Log masuk",
      navSignup: "Daftar",
      readStatus: "Dengar",
      stopReading: "Henti",
      audioOn: "Bunyi: AKTIF",
      audioMuted: "Bunyi: SENYAP",
      a11yContext: (s) => {
        const volOpen = Math.max(0, s.volTarget - s.volFilled);
        return `Kempen SE-014 · ${s.chairsConfirmed}/${s.chairsTarget} kerusi · RM${s.moneyConfirmed} · ${volOpen} tempat terbuka`;
      },
      footerLeft: "Prototaip • Data sampel • Tiada bayaran sebenar",
      footerTech: "Teknologi & API",
      footerPrivacy: "Privasi",
      footerHelp: "Bantuan",
      threeModal: {
        eyebrow: "BILIK KEMPEN 3D WEBGL · SE-014",
        title: "Rumah Harapan · Bilik Kempen 3D Langsung",
        sub: "Seret untuk putar · Tatal untuk zum · Disegerakkan secara langsung dengan SE-014",
        presets: {
          overview: "Gambaran keseluruhan",
          chairs: "Kerusi sekolah",
          funding: "Tiang dana",
          volunteers: "Meja sukarelawan"
        },
        legendConfirmed: "Disahkan diterima",
        legendPending: "Menunggu kutipan (belum diterima)",
        legendEmpty: "Belum dipenuhi",
        orbitHint: "Seret untuk putar · Tatal untuk zum",
        closeAria: "Tutup dialog bilik 3D"
      },
      ai: {
        fabLabel: "Pembantu AI",
        title: "Pembantu AI HeartsConnect",
        badge: "AI Sampel · Prototaip berasaskan peraturan",
        placeholder: "Tanya tentang keperluan, kekurangan, atau draf...",
        sendBtn: "Hantar",
        closeAria: "Tutup Pembantu AI",
        welcomeHtml:
          `Hai! Saya <strong>Pembantu AI HeartsConnect</strong>. Pilih gesaan pantas di bawah atau tanya tentang ` +
          `kemajuan langsung <strong>SE-014</strong>, kekurangan, derma, atau merangka rayuan staf.`,
        chips: [
          { label: "Saya ada 5 kerusi di PJ", prompt: "Saya ada 5 kerusi di PJ" },
          { label: "Saya ada lebihan beras & makanan di PJ", prompt: "Saya ada lebihan beras & makanan di PJ" },
          { label: "Apakah kekurangan paling mendesak?", prompt: "Apakah kekurangan paling mendesak?" },
          { label: "Bagaimana cara derma RM25 atau jadi sukarelawan?", prompt: "Bagaimana cara derma RM25 atau jadi sukarelawan?" },
          { label: "Rangka rayuan BM segera untuk staf", prompt: "Rangka rayuan BM segera untuk staf" }
        ]
      },
      screenMap: [
        { id: "s01", label: "S01 · Laman Utama & Cari Keperluan" },
        { id: "s02", label: "S02 · Butiran Organisasi & Kempen (+3D)" },
        { id: "s03", label: "S03 · Tawar Barangan" },
        { id: "s04", label: "S04 · Penjejakan Tawaran Barangan" },
        { id: "s05", label: "S05 · Derma" },
        { id: "s06", label: "S06 · Semak Derma" },
        { id: "s07", label: "S07 · Sumbangan Saya & Pengesahan" },
        { id: "s08", label: "S08 · Peluang Sukarelawan" },
        { id: "s09", label: "S09 · Permohonan Sukarelawan" },
        { id: "s10", label: "S10 · Status Sukarelawan" },
        { id: "s11", label: "S11 · Portal Organisasi Urus Permintaan" },
        { id: "s12", label: "S12 · Cipta Permintaan & Pratonton" },
        { id: "s13", label: "S13 · Log Masuk" },
        { id: "s14", label: "S14 · Daftar Akaun" },
        { id: "s15", label: "S15 · Analitik Ramalan & Impak" }
      ],
      webglActive: "WebGL Aktif",
      webglUnavailable: "WebGL Tidak Tersedia",
      audioActive: "Web Audio Aktif",
      audioStandby: "Web Audio Sedia (Auto)",
      audioMutedStatus: "Web Audio Senyap",
      audioUnavailable: "Web Audio Tidak Tersedia",
      speechReady: "Web Speech Sedia (EN / BM)",
      speechSpeaking: "Membaca (BM)...",
      speechUnavailable: "Web Speech Tidak Tersedia",
      toasts: {
        confirmedChairs: (moved, total) => `Disahkan +${moved} kerusi tertunda (${total}/20 diterima)`,
        offeredChair: (pending) => `Ditawar +1 kerusi untuk kutipan (${pending} menunggu)`,
        chairsFull: "Kesemua 20 slot kerusi telah diisi atau ditawarkan.",
        addedMoney: (added, total) => `Disahkan +RM${added} dana (RM${total}/RM${state.moneyTarget})`,
        moneyFull: "Sasaran dana RM500 telah pun mencapai 100%.",
        approvedVol: (filled, open) => `Stesen sukarelawan #${filled} diluluskan (${open} daripada 6 kosong)`,
        volFull: "Kesemua 6 stesen sukarelawan telah penuh.",
        resetDone: "Data asas SE-014 dipulihkan (8 kerusi, 5 tertunda, RM300, 2 sukarelawan).",
        cameraPreset: (name) => `Kamera difokuskan: ${name}`,
        audioMutedToast: "Bunyi dimatikan (isyarat audio disenyapkan).",
        audioUnmutedToast: "Bunyi diaktifkan — isyarat Web Audio aktif.",
        speechStarted: "Membaca status skrin semasa dengan kuat (BM).",
        speechUnavailable: "API Web Speech tidak disokong dalam pelayar ini.",
        offerSent: (ref, pending) => `Tawaran ${ref} dihantar ke Rumah Harapan (${pending} menunggu kutipan).`,
        offerWithdrawn: (ref) => `Tawaran ${ref} telah ditarik balik.`,
        donationConfirmed: (ref, added) => `Bayaran simulasi ${ref} disahkan (+RM${added} kepada SE-014).`,
        donationLogged: (ref) => `Bayaran simulasi ${ref} direkodkan (sasaran dana RM500 sudah mencapai 100%).`,
        volSubmitted: (ref) => `Permohonan ${ref} dihantar untuk semakan staf.`,
        volWithdrawn: (ref) => `Permohonan ${ref} telah ditarik balik.`,
        staffChairsConfirmed: (moved, confirmed, target) => `Staf mengesahkan penerimaan +${moved} kerusi (${confirmed}/${target} diterima).`,
        aiBmLoaded: "Rayuan BM segera dimuatkan ke S12 untuk semakan staf manusia."
      },
      speakStatus: (s) => {
        const unfulfilled = Math.max(0, s.chairsTarget - s.chairsConfirmed);
        const pct = Math.round((s.moneyConfirmed / s.moneyTarget) * 100);
        const volOpen = Math.max(0, s.volTarget - s.volFilled);
        const gap = Math.max(0, s.chairsTarget - (s.chairsConfirmed + s.chairsPending));
        switch (s.currentScreen) {
          case "s03":
            return `Skrin 3: Tawar barangan untuk Kempen Kelengkapan Sekolah S E kosong satu empat. Draf ialah ${s.s03OfferDraft.qty} kerusi sekolah pada ${s.s03OfferDraft.date}. Foto disimpan di storan objek awan dalam pelan Beta.`;
          case "s04":
            return `Skrin 4: Penjejakan tawaran barangan ${s.s04ActiveOffer.ref}. Status ${s.s04ActiveOffer.status}, ${s.s04ActiveOffer.qty} kerusi sekolah di ${s.s04ActiveOffer.city}.`;
          case "s05":
            return `Skrin 5: Derma kepada Rumah Harapan. Jumlah dipilih ialah ${s.s05DonationDraft.amount} Ringgit Malaysia dengan yuran platform sifar Ringgit.`;
          case "s06":
            return `Skrin 6: Semakan derma ${s.s05DonationDraft.amount} Ringgit Malaysia kepada Rumah Harapan. Bayaran simulasi prototaip.`;
          case "s07":
            return `Skrin 7: Sumbangan saya dan pengesahan. Menunjukkan ${s.sessionHistory.length} rekod aktiviti untuk Kempen S E kosong satu empat.`;
          case "s08":
            return `Skrin 8: Peluang sukarelawan. Pengisihan bekalan sekolah pada 14 November mempunyai ${volOpen} daripada ${s.volTarget} tempat tersedia.`;
          case "s09":
            return `Skrin 9: Draf permohonan sukarelawan untuk ${s.s09VolunteerDraft.name}, mod ${s.s09VolunteerDraft.mode}.`;
          case "s10":
            return `Skrin 10: Status permohonan sukarelawan ${s.s10ActiveApplication.ref} ialah ${s.s10ActiveApplication.status}.`;
          case "s11":
            return `Skrin 11: Portal organisasi urus permintaan. ${s.chairsPending} kerusi menunggu pengesahan penerimaan dan ${volOpen} tempat sukarelawan masih ada.`;
          case "s12":
            return `Skrin 12: Cipta permintaan dan pratonton untuk ${s.s12RequestDraft.title}, sasaran ${s.s12RequestDraft.quantity}.`;
          case "s13":
            return `Skrin 13: Log masuk ke HeartsConnect sebagai penyokong atau organisasi.`;
          case "s14":
            return `Skrin 14: Daftar akaun baharu HeartsConnect sebagai ${s.s14JoinAs}.`;
          case "s15":
            return `Skrin 15: Analitik Ramalan untuk Kempen S E kosong satu empat. Ramalan kerusi: ${gap > 0 ? `kekurangan ${gap} kerusi` : "sasaran dipenuhi"}. Dana pada ${pct} peratus.`;
          default:
            return (
              `Status terkini Rumah Harapan untuk kempen S E kosong satu empat. ` +
              `Kerusi sekolah: ${s.chairsConfirmed} telah disahkan diterima daripada sasaran ${s.chairsTarget}, ` +
              `dengan ${s.chairsPending} masih menunggu kutipan dan ${unfulfilled} masih belum dipenuhi. ` +
              `Dana bekalan sekolah: ${s.moneyConfirmed} Ringgit Malaysia disahkan daripada sasaran ${s.moneyTarget} Ringgit, bersamaan ${pct} peratus. ` +
              `Sukarelawan pengisihan bekalan: ${s.volFilled} daripada ${s.volTarget} stesen telah diisi, dan ${volOpen} tempat masih terbuka.`
            );
        }
      }
    }
  };

  function t() {
    return I18N[state.lang];
  }

  // --------------------------------------------------------------------------
  // 3. DOM References
  // --------------------------------------------------------------------------
  const dom = {
    brandHomeBtn: document.getElementById("brandHomeBtn"),
    brandWordmark: document.getElementById("brandWordmark"),
    brandTag: document.getElementById("brandTag"),
    navFindNeeds: document.getElementById("navFindNeeds"),
    navOfferGoods: document.getElementById("navOfferGoods"),
    navDonate: document.getElementById("navDonate"),
    navVolunteer: document.getElementById("navVolunteer"),
    navRightStandard: document.getElementById("navRightStandard"),
    navRightGuest: document.getElementById("navRightGuest"),
    navContributions: document.getElementById("navContributions"),
    navAccount: document.getElementById("navAccount"),
    navHelp: document.getElementById("navHelp"),
    navOrgPortal: document.getElementById("navOrgPortal"),
    navLogin: document.getElementById("navLogin"),
    navSignup: document.getElementById("navSignup"),
    navHelpGuest: document.getElementById("navHelpGuest"),
    navOrgPortalGuest: document.getElementById("navOrgPortalGuest"),
    navButtons: Array.from(document.querySelectorAll(".nav-item")),

    a11yContextLabel: document.getElementById("a11yContextLabel"),
    langEnBtn: document.getElementById("langEnBtn"),
    langMsBtn: document.getElementById("langMsBtn"),
    readStatusBtn: document.getElementById("readStatusBtn"),
    readStatusText: document.getElementById("readStatusText"),
    audioToggleBtn: document.getElementById("audioToggleBtn"),
    audioToggleText: document.getElementById("audioToggleText"),

    screenMount: document.getElementById("screenMount"),
    webglStaging: document.getElementById("webglStaging"),
    webglCanvas: document.getElementById("webglCanvas"),

    threeModalBackdrop: document.getElementById("threeModalBackdrop"),
    threeModalDialog: document.getElementById("threeModalDialog"),
    threeModalEyebrow: document.getElementById("threeModalEyebrow"),
    threeModalTitle: document.getElementById("threeModalTitle"),
    threeModalSub: document.getElementById("threeModalSub"),
    threeModalCloseBtn: document.getElementById("threeModalCloseBtn"),
    threeModalCanvasHost: document.getElementById("threeModalCanvasHost"),
    threeModalLegendConfirmed: document.getElementById("threeModalLegendConfirmed"),
    threeModalLegendPending: document.getElementById("threeModalLegendPending"),
    threeModalLegendEmpty: document.getElementById("threeModalLegendEmpty"),
    threeModalOrbitHint: document.getElementById("threeModalOrbitHint"),
    presetButtons: Array.from(document.querySelectorAll("#threeModalDialog .preset-btn")),

    footerLeft: document.getElementById("footerLeft"),
    footerTechBtn: document.getElementById("footerTechBtn"),
    footerPrivacyBtn: document.getElementById("footerPrivacyBtn"),
    footerHelpBtn: document.getElementById("footerHelpBtn"),
    footerPageNum: document.getElementById("footerPageNum"),

    protoModalBackdrop: document.getElementById("protoModalBackdrop"),
    protoModalDialog: document.getElementById("protoModalDialog"),
    protoModalEyebrow: document.getElementById("protoModalEyebrow"),
    protoModalTitle: document.getElementById("protoModalTitle"),
    protoModalBody: document.getElementById("protoModalBody"),
    protoModalCloseBtn: document.getElementById("protoModalCloseBtn"),

    aiFabBtn: document.getElementById("aiFabBtn"),
    aiFabLabel: document.getElementById("aiFabLabel"),
    aiDrawer: document.getElementById("aiDrawer"),
    aiDrawerTitle: document.getElementById("aiDrawerTitle"),
    aiDrawerBadge: document.getElementById("aiDrawerBadge"),
    aiCloseBtn: document.getElementById("aiCloseBtn"),
    aiMessages: document.getElementById("aiMessages"),
    aiChipRow: document.getElementById("aiChipRow"),
    aiInputForm: document.getElementById("aiInputForm"),
    aiInput: document.getElementById("aiInput"),
    aiSendBtn: document.getElementById("aiSendBtn")
  };

  // --------------------------------------------------------------------------
  // 3b. Multi-Shelter Sample Drives (Live SE-014 + 3 Selangor Sample Drives)
  // --------------------------------------------------------------------------
  function getSampleDrives() {
    const isMs = state.lang === "ms";
    const chairsUnfulfilled = Math.max(0, state.chairsTarget - state.chairsConfirmed);
    const chairsConfPct = (state.chairsConfirmed / state.chairsTarget) * 100;
    const chairsPendPct = (state.chairsPending / state.chairsTarget) * 100;
    const moneyPct = Math.round((state.moneyConfirmed / state.moneyTarget) * 100);
    const moneyRem = Math.max(0, state.moneyTarget - state.moneyConfirmed);
    const volOpen = Math.max(0, state.volTarget - state.volFilled);
    const volPct = (state.volFilled / state.volTarget) * 100;

    return [
      {
        id: "SE-014",
        featured: true,
        title: isMs ? "Kempen Kelengkapan Sekolah · SE-014" : "School Essentials Drive · SE-014",
        org: isMs ? "Rumah Harapan" : "Harapan Shelter",
        location: "Petaling Jaya",
        deadline: "14 Nov 2026",
        badge: isMs ? "Menerima sokongan" : "Accepting support",
        subtitle: isMs
          ? "Rumah Harapan · Petaling Jaya · Tarikh akhir 14 Nov 2026 · Satu kempen, tiga cara membantu"
          : "Harapan Shelter · Petaling Jaya · Deadline 14 Nov 2026 · One drive, three ways to help",
        goods: {
          title: isMs ? "Kerusi sekolah" : "School chairs",
          headline: isMs ? `${chairsUnfulfilled} kerusi masih diperlukan` : `${chairsUnfulfilled} chairs still needed`,
          confirmedPct: chairsConfPct,
          pendingPct: chairsPendPct,
          meta: isMs
            ? `${state.chairsConfirmed} daripada ${state.chairsTarget} diterima · ${state.chairsPending} menunggu kutipan. Barangan tertunda belum memenuhi sasaran.`
            : `${state.chairsConfirmed} of ${state.chairsTarget} received · ${state.chairsPending} awaiting collection. Pending goods do not fulfil the target.`,
          cta: isMs ? "Tawar kerusi" : "Offer chairs"
        },
        money: {
          title: isMs ? "Dana bekalan sekolah" : "School-supply funding",
          headline: isMs ? `RM${moneyRem} berbaki` : `RM${moneyRem} remaining`,
          pct: moneyPct,
          meta: isMs
            ? `RM${state.moneyConfirmed} daripada RM${state.moneyTarget} disahkan · ${moneyPct}% dibiayai. Bantu beli kelengkapan untuk penghuni.`
            : `RM${state.moneyConfirmed} of RM${state.moneyTarget} confirmed · ${moneyPct}% funded. Help purchase supplies for residents.`,
          cta: isMs ? "Derma untuk keperluan ini" : "Donate to this need"
        },
        time: {
          title: isMs ? "Pengisihan bekalan sekolah" : "School-supply sorting",
          headline: isMs ? `${volOpen} daripada ${state.volTarget} tempat tersedia` : `${volOpen} of ${state.volTarget} places available`,
          pct: volPct,
          meta: isMs
            ? "14 Nov 2026 · 09:00–12:00 Di rumah perlindungan · Pengisihan asas · Umur 18+"
            : "14 Nov 2026 · 09:00–12:00 At the shelter · Basic sorting · Age 18+",
          cta: isMs ? "Lihat syif sukarelawan" : "View volunteer shift"
        },
        searchIndex: "se-014 school essentials drive kempen kelengkapan sekolah harapan shelter rumah harapan petaling jaya school chairs kerusi sekolah furniture perabot supply funding dana bekalan sorting pengisihan volunteer sukarelawan"
      },
      {
        id: "FD-022",
        featured: false,
        title: isMs ? "Kempen Dapur Komuniti · FD-022" : "Community Pantry Drive · FD-022",
        org: isMs ? "Dapur Komuniti Rumah Cahaya" : "Rumah Cahaya Community Kitchen",
        location: "Petaling Jaya",
        deadline: "20 Nov 2026",
        badge: isMs ? "Senarai sampel" : "Sample listing",
        subtitle: isMs
          ? "Dapur Komuniti Rumah Cahaya · Petaling Jaya · Tarikh akhir 20 Nov 2026 · Senarai sampel"
          : "Rumah Cahaya Community Kitchen · Petaling Jaya · Deadline 20 Nov 2026 · Sample listing",
        goods: {
          title: isMs ? "Beras & makanan dalam tin" : "Dry rice & canned food",
          headline: isMs ? "16 pek masih diperlukan" : "16 packs still needed",
          confirmedPct: (14 / 30) * 100,
          pendingPct: (4 / 30) * 100,
          meta: isMs
            ? "14 daripada 30 pek diterima · 4 menunggu kutipan. Barangan tertunda belum memenuhi sasaran."
            : "14 of 30 packs received · 4 awaiting collection. Pending goods do not fulfil the target.",
          cta: isMs ? "Tawar barangan" : "Offer goods"
        },
        money: {
          title: isMs ? "Bahan masakan mingguan" : "Weekly meal ingredients",
          headline: isMs ? "RM180 berbaki" : "RM180 remaining",
          pct: 55,
          meta: isMs
            ? "RM220 daripada RM400 disahkan · 55% dibiayai. Sokong barangan dapur komuniti mingguan."
            : "RM220 of RM400 confirmed · 55% funded. Support weekly community kitchen groceries.",
          cta: isMs ? "Derma" : "Donate"
        },
        time: {
          title: isMs ? "Pembungkusan makanan hujung minggu" : "Weekend meal packing",
          headline: isMs ? "3 daripada 5 tempat tersedia" : "3 of 5 places available",
          pct: 40,
          meta: isMs
            ? "16 Nov 2026 · 10:00–13:00 Dapur Petaling Jaya · Pembungkusan makanan · Umur 18+"
            : "16 Nov 2026 · 10:00–13:00 Petaling Jaya kitchen · Food packing · Age 18+",
          cta: isMs ? "Lihat syif sukarelawan" : "View volunteer shift"
        },
        searchIndex: "fd-022 community pantry drive dapur komuniti rumah cahaya community kitchen petaling jaya dry rice beras canned food makanan weekly meal ingredients weekend meal packing pembungkusan"
      },
      {
        id: "ED-019",
        featured: false,
        title: isMs ? "Kempen Hab Pembelajaran Belia · ED-019" : "Youth Learning Hub Drive · ED-019",
        org: isMs ? "Hab Belia Taman Sejahtera" : "Taman Sejahtera Youth Hub",
        location: "Subang Jaya",
        deadline: "25 Nov 2026",
        badge: isMs ? "Senarai sampel" : "Sample listing",
        subtitle: isMs
          ? "Hab Belia Taman Sejahtera · Subang Jaya · Tarikh akhir 25 Nov 2026 · Senarai sampel"
          : "Taman Sejahtera Youth Hub · Subang Jaya · Deadline 25 Nov 2026 · Sample listing",
        goods: {
          title: isMs ? "Komputer riba terpakai & buku teks" : "Used laptops & textbooks",
          headline: isMs ? "4 set masih diperlukan" : "4 sets still needed",
          confirmedPct: (2 / 6) * 100,
          pendingPct: (1 / 6) * 100,
          meta: isMs
            ? "2 daripada 6 diterima · 1 menunggu kutipan. Barangan tertunda belum memenuhi sasaran."
            : "2 of 6 received · 1 awaiting collection. Pending goods do not fulfil the target.",
          cta: isMs ? "Tawar barangan" : "Offer goods"
        },
        money: {
          title: isMs ? "Buku latihan ulang kaji" : "Revision workbooks",
          headline: isMs ? "RM150 berbaki" : "RM150 remaining",
          pct: 75,
          meta: isMs
            ? "RM450 daripada RM600 disahkan · 75% dibiayai. Membantu melengkapkan pek ulang kaji sekolah menengah."
            : "RM450 of RM600 confirmed · 75% funded. Helps equip secondary revision packs.",
          cta: isMs ? "Derma" : "Donate"
        },
        time: {
          title: isMs ? "Bimbingan kerja rumah" : "Homework mentoring",
          headline: isMs ? "2 daripada 4 tempat tersedia" : "2 of 4 places available",
          pct: 50,
          meta: isMs
            ? "18 Nov 2026 · 15:00–17:00 Hab Subang Jaya · Sokongan belajar belia · Umur 18+"
            : "18 Nov 2026 · 15:00–17:00 Subang Jaya hub · Youth study support · Age 18+",
          cta: isMs ? "Lihat syif sukarelawan" : "View volunteer shift"
        },
        searchIndex: "ed-019 youth learning hub drive hab pembelajaran belia taman sejahtera subang jaya used laptops komputer riba textbooks buku teks revision workbooks homework mentoring bimbingan kerja rumah education pendidikan"
      },
      {
        id: "HR-031",
        featured: false,
        title: isMs ? "Kempen Bantuan Banjir & Kebersihan · HR-031" : "Flood & Hygiene Relief Drive · HR-031",
        org: "Pusat Komuniti Harmoni",
        location: "Shah Alam",
        deadline: "30 Nov 2026",
        badge: isMs ? "Senarai sampel" : "Sample listing",
        subtitle: isMs
          ? "Pusat Komuniti Harmoni · Shah Alam · Tarikh akhir 30 Nov 2026 · Senarai sampel"
          : "Pusat Komuniti Harmoni · Shah Alam · Deadline 30 Nov 2026 · Sample listing",
        goods: {
          title: isMs ? "Kit kebersihan & bantuan banjir" : "Hygiene & flood-relief kits",
          headline: isMs ? "15 kit masih diperlukan" : "15 kits still needed",
          confirmedPct: (10 / 25) * 100,
          pendingPct: (5 / 25) * 100,
          meta: isMs
            ? "10 daripada 25 diterima · 5 menunggu kutipan. Barangan tertunda belum memenuhi sasaran."
            : "10 of 25 received · 5 awaiting collection. Pending goods do not fulfil the target.",
          cta: isMs ? "Tawar barangan" : "Offer goods"
        },
        money: {
          title: isMs ? "Dana pengangkutan kecemasan" : "Emergency transport fund",
          headline: isMs ? "RM280 berbaki" : "RM280 remaining",
          pct: 65,
          meta: isMs
            ? "RM520 daripada RM800 disahkan · 65% dibiayai. Menyokong logistik penghantaran komuniti segera."
            : "RM520 of RM800 confirmed · 65% funded. Supports urgent community dispatch logistics.",
          cta: isMs ? "Derma" : "Donate"
        },
        time: {
          title: isMs ? "Memuatkan van bekalan" : "Supply van loading",
          headline: isMs ? "5 daripada 8 tempat tersedia" : "5 of 8 places available",
          pct: 37.5,
          meta: isMs
            ? "21 Nov 2026 · 08:30–11:30 Depot Shah Alam · Pembungkusan penghantaran · Umur 18+"
            : "21 Nov 2026 · 08:30–11:30 Shah Alam depot · Dispatch packing · Age 18+",
          cta: isMs ? "Lihat syif sukarelawan" : "View volunteer shift"
        },
        searchIndex: "hr-031 flood hygiene relief drive bantuan banjir kebersihan pusat komuniti harmoni shah alam hygiene kits kit kebersihan emergency transport fund dana pengangkutan supply van loading"
      }
    ];
  }

  // --------------------------------------------------------------------------
  // 4. Toast Notification Manager (Global S01–S15, bottom-left clears AI drawer)
  // --------------------------------------------------------------------------
  let toastTimer = null;
  let globalToastEl = null;

  function ensureGlobalToast() {
    if (globalToastEl || !document.body || typeof document.createElement !== "function") return;
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:fixed;bottom:64px;left:24px;z-index:90;pointer-events:none;max-width:360px;";
    const banner = document.createElement("div");
    banner.className = "toast-banner tone-teal";
    banner.hidden = true;
    banner.innerHTML = '<span class="toast-dot"></span><span class="toast-message"></span>';
    wrap.appendChild(banner);
    document.body.appendChild(wrap);
    globalToastEl = banner;
  }

  function showToast(message, tone = "teal") {
    ensureGlobalToast();
    if (globalToastEl) {
      globalToastEl.querySelector(".toast-message").textContent = message;
      globalToastEl.className = `toast-banner tone-${tone}`;
      globalToastEl.hidden = false;
    }

    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(() => {
      if (globalToastEl) globalToastEl.hidden = true;
    }, 3400);
  }

  // --------------------------------------------------------------------------
  // 5. W3C Web Audio API Synthesizer (Auto-plays on state changes)
  // --------------------------------------------------------------------------
  class SoundEngine {
    constructor() {
      this.audioCtx = null;
      this.masterGain = null;
      this.sfxGain = null;
      this.compressor = null;
      this.supported = Boolean(window.AudioContext || window.webkitAudioContext);
    }

    ensureContext() {
      if (!this.supported) return false;
      if (!this.audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.audioCtx = new AudioCtx();

        this.masterGain = this.audioCtx.createGain();
        this.masterGain.gain.value = state.audioMuted ? 0 : 1;

        this.sfxGain = this.audioCtx.createGain();
        this.sfxGain.gain.value = 1.0;

        if (typeof this.audioCtx.createDynamicsCompressor === "function") {
          this.compressor = this.audioCtx.createDynamicsCompressor();
          this.sfxGain.connect(this.compressor);
          this.compressor.connect(this.masterGain);
        } else {
          this.sfxGain.connect(this.masterGain);
        }
        this.masterGain.connect(this.audioCtx.destination);

        this.audioCtx.onstatechange = () => {
          updateAudioUI();
        };
      }

      if (this.audioCtx.state === "suspended") {
        this.audioCtx.resume().then(() => updateAudioUI()).catch(() => {});
      }
      return true;
    }

    isActive() {
      return Boolean(this.audioCtx && this.audioCtx.state === "running");
    }

    setMuted(muted) {
      if (!this.ensureContext()) return;
      const now = this.audioCtx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, now, 0.02);
    }

    _playTone({ freq, type = "triangle", startOffset = 0, duration = 0.42, peakGain = 0.36, attack = 0.012 }) {
      if (!this.ensureContext() || state.audioMuted) return;

      const schedule = () => {
        if (!this.audioCtx || state.audioMuted) return;
        const now = this.audioCtx.currentTime + startOffset;

        const osc = this.audioCtx.createOscillator();
        const overtone = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        const overtoneGain = this.audioCtx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);

        overtone.type = "sine";
        overtone.frequency.setValueAtTime(freq * 2, now);
        overtoneGain.gain.value = 0.25;

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(peakGain, now + attack);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        overtone.connect(overtoneGain);
        overtoneGain.connect(gain);
        gain.connect(this.sfxGain);

        osc.start(now);
        overtone.start(now);
        osc.stop(now + duration + 0.04);
        overtone.stop(now + duration + 0.04);
      };

      if (this.audioCtx.state === "suspended") {
        this.audioCtx
          .resume()
          .then(() => {
            updateAudioUI();
            schedule();
          })
          .catch(() => {});
      } else {
        schedule();
      }
    }

    playConfirmArpeggio() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        this._playTone({
          freq,
          type: idx === notes.length - 1 ? "triangle" : "sine",
          startOffset: idx * 0.065,
          duration: 0.48,
          peakGain: 0.38
        });
      });
    }

    playOfferAmberChime() {
      this._playTone({ freq: 440.0, type: "triangle", startOffset: 0, duration: 0.36, peakGain: 0.36 });
      this._playTone({ freq: 554.37, type: "sine", startOffset: 0.08, duration: 0.42, peakGain: 0.36 });
    }

    playFundingTriad(isLarge) {
      const chord = isLarge ? [349.23, 440.0, 523.25, 698.46] : [349.23, 440.0, 523.25];
      chord.forEach((freq, idx) => {
        this._playTone({
          freq,
          type: idx === 0 ? "triangle" : "sine",
          startOffset: idx * 0.04,
          duration: 0.52,
          peakGain: 0.3
        });
      });
    }

    playVolunteerChime() {
      this._playTone({ freq: 659.25, type: "sine", startOffset: 0, duration: 0.35, peakGain: 0.36 });
      this._playTone({ freq: 880.0, type: "triangle", startOffset: 0.075, duration: 0.46, peakGain: 0.38 });
    }

    playCameraCue() {
      this._playTone({ freq: 587.33, type: "sine", startOffset: 0, duration: 0.14, peakGain: 0.18, attack: 0.008 });
    }

    playResetCue() {
      const notes = [659.25, 493.88, 392.0];
      notes.forEach((freq, idx) => {
        this._playTone({
          freq,
          type: "sine",
          startOffset: idx * 0.065,
          duration: 0.34,
          peakGain: 0.28
        });
      });
    }
  }

  // --------------------------------------------------------------------------
  // 6. W3C Web Speech API Voice Accessibility Engine
  // --------------------------------------------------------------------------
  class SpeechEngine {
    constructor(soundEngine) {
      this.soundEngine = soundEngine;
      this.supported = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
      this.voices = [];
      this.activeUtterance = null;
      this.cueTimer = null;

      if (this.supported) {
        this._refreshVoices();
        if (typeof window.speechSynthesis.addEventListener === "function") {
          window.speechSynthesis.addEventListener("voiceschanged", () => this._refreshVoices());
        } else {
          window.speechSynthesis.onvoiceschanged = () => this._refreshVoices();
        }
      }
    }

    _refreshVoices() {
      try {
        this.voices = window.speechSynthesis.getVoices() || [];
      } catch (_) {
        this.voices = [];
      }
    }

    _pickVoice(targetLang) {
      if (!this.voices.length) this._refreshVoices();
      const lower = targetLang.toLowerCase();
      const prefix = lower.split("-")[0];

      return (
        this.voices.find((v) => v.lang.toLowerCase() === lower) ||
        this.voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ||
        (prefix === "ms" ? this.voices.find((v) => v.lang.toLowerCase().startsWith("id")) : null) ||
        null
      );
    }

    stop() {
      if (this.cueTimer) {
        clearTimeout(this.cueTimer);
        this.cueTimer = null;
      }
      if (!this.supported) return;
      window.speechSynthesis.cancel();
      this.activeUtterance = null;
      state.isSpeaking = false;
      updateSpeechUI();
    }

    _speakText(text, { isStatusReadout = false, delayMs = 0 } = {}) {
      if (!this.supported) return;
      if (this.cueTimer) {
        clearTimeout(this.cueTimer);
        this.cueTimer = null;
      }

      const wasBusy = Boolean(window.speechSynthesis.speaking || window.speechSynthesis.pending);
      if (wasBusy) {
        window.speechSynthesis.cancel();
      }

      const run = () => {
        const langCode = state.lang === "ms" ? "ms-MY" : "en-US";
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = langCode;
        utterance.rate = isStatusReadout ? 0.98 : 1.04;
        utterance.pitch = 1.0;

        const voice = this._pickVoice(langCode);
        if (voice) {
          utterance.voice = voice;
        }

        this.activeUtterance = utterance;

        utterance.onstart = () => {
          state.isSpeaking = true;
          updateSpeechUI();
        };

        const finish = () => {
          if (this.activeUtterance === utterance) {
            this.activeUtterance = null;
            state.isSpeaking = false;
            updateSpeechUI();
          }
        };

        utterance.onend = finish;
        utterance.onerror = finish;

        state.isSpeaking = true;
        updateSpeechUI();
        window.speechSynthesis.speak(utterance);
      };

      // Chrome needs a brief pause after cancel() before speak() so the utterance is not dropped
      const wait = Math.max(delayMs, wasBusy ? 55 : 0);
      if (wait > 0) {
        this.cueTimer = setTimeout(run, wait);
      } else {
        run();
      }
    }

    speakCue(text) {
      if (!this.supported || state.audioMuted || !text) return;
      this._speakText(text, { isStatusReadout: false, delayMs: 0 });
    }

    speakStatus() {
      if (!this.supported) {
        showToast(t().toasts.speechUnavailable, "amber");
        return;
      }

      if (state.isSpeaking) {
        this.stop();
        return;
      }

      showToast(t().toasts.speechStarted, "indigo");
      this._speakText(t().speakStatus(state), { isStatusReadout: true, delayMs: 0 });
    }
  }

  // --------------------------------------------------------------------------
  // 7. Real-Time 3D WebGL Scene (Three.js r128 — Daylight Studio)
  // --------------------------------------------------------------------------
  class Scene3D {
    constructor(canvas) {
      this.canvas = canvas;
      this.ready = false;
      this.renderer = null;
      this.scene = null;
      this.camera = null;

      this.chairs = [];
      this.innerPillar = null;
      this.pillarCap = null;
      this.targetPillarScaleY = (state.moneyConfirmed / state.moneyTarget) * 4.2;
      this.volOrbs = [];

      this.matConfirmed = null;
      this.matPending = null;
      this.matEmpty = null;
      this.matVolFilled = null;
      this.matVolEmpty = null;

      this.presets = {
        overview: { target: [0.4, 1.0, 0.2], theta: 0.24, phi: 1.04, radius: 15.8 },
        chairs: { target: [-4.2, 0.48, 2.1], theta: 0.42, phi: 1.04, radius: 7.4 },
        funding: { target: [1.3, 2.35, -2.5], theta: -0.28, phi: 1.24, radius: 7.6 },
        volunteers: { target: [4.5, 0.9, 2.2], theta: 0.46, phi: 1.0, radius: 7.0 }
      };

      this.currentOrbit = {
        target: new THREE.Vector3(...this.presets.overview.target),
        theta: this.presets.overview.theta,
        phi: this.presets.overview.phi,
        radius: this.presets.overview.radius
      };
      this.desiredOrbit = {
        target: new THREE.Vector3(...this.presets.overview.target),
        theta: this.presets.overview.theta,
        phi: this.presets.overview.phi,
        radius: this.presets.overview.radius
      };

      this.isDragging = false;
      this.dragMoved = false;
      this.lastPointer = { x: 0, y: 0 };
      this.lastTime = performance.now();
      this.elapsed = 0;

      this._init();
    }

    _init() {
      if (typeof window.THREE === "undefined") {
        this._handleUnavailable("Three.js library failed to load.");
        return;
      }

      try {
        this.renderer = new THREE.WebGLRenderer({
          canvas: this.canvas,
          antialias: true,
          alpha: false,
          powerPreference: "high-performance"
        });
      } catch (err) {
        this._handleUnavailable(err && err.message ? err.message : "WebGL context creation failed.");
        return;
      }

      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      // Daylight Studio Background & Fog
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0xF1F5F9);
      this.scene.fog = new THREE.FogExp2(0xF1F5F9, 0.016);

      const width = this.canvas.clientWidth || 720;
      const height = this.canvas.clientHeight || 420;
      this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      this.renderer.setSize(width, height, false);

      this._buildMaterials();
      this._buildLighting();
      this._buildFloor();
      this._buildChairsZone();
      this._buildFundingPillarZone();
      this._buildVolunteerTableZone();
      this._bindOrbitControls();
      this._handleResize();

      this.syncFromState(false);
      this._applyCameraTransform();

      this.ready = true;
      this._startRenderLoop();
    }

    _handleUnavailable(reason) {
      this.ready = false;
      this.unavailableReason = `${t().webglUnavailable}: ${reason}`;
    }

    _buildMaterials() {
      this.matConfirmed = new THREE.MeshStandardMaterial({
        color: 0x10B981,
        roughness: 0.45,
        metalness: 0.05
      });

      this.matPending = new THREE.MeshStandardMaterial({
        color: 0xF59E0B,
        roughness: 0.4,
        metalness: 0.05,
        transparent: true,
        opacity: 0.78
      });

      this.matEmpty = new THREE.MeshBasicMaterial({
        color: 0x94A3B8,
        wireframe: true,
        transparent: true,
        opacity: 0.85
      });

      this.matVolFilled = new THREE.MeshStandardMaterial({
        color: 0x4F46E5,
        roughness: 0.35,
        metalness: 0.08
      });

      this.matVolEmpty = new THREE.MeshBasicMaterial({
        color: 0x94A3B8,
        wireframe: true,
        transparent: true,
        opacity: 0.88
      });
    }

    _buildLighting() {
      // Clean daylight studio lighting — zero neon point lights
      this.scene.add(new THREE.HemisphereLight(0xFFFFFF, 0xCBD5E1, 0.9));

      const dirLight = new THREE.DirectionalLight(0xFFFFFF, 0.8);
      dirLight.position.set(10, 16, 10);
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.width = 2048;
      dirLight.shadow.mapSize.height = 2048;
      dirLight.shadow.camera.near = 2;
      dirLight.shadow.camera.far = 40;
      const d = 12.5;
      dirLight.shadow.camera.left = -d;
      dirLight.shadow.camera.right = d;
      dirLight.shadow.camera.top = d;
      dirLight.shadow.camera.bottom = -d;
      dirLight.shadow.bias = -0.0005;
      this.scene.add(dirLight);
    }

    _buildFloor() {
      // White architectural platform (0xFFFFFF, roughness 0.9)
      const platformGeo = new THREE.CylinderGeometry(11.4, 11.7, 0.34, 64);
      const platformMat = new THREE.MeshStandardMaterial({
        color: 0xFFFFFF,
        roughness: 0.9,
        metalness: 0.04
      });
      const platform = new THREE.Mesh(platformGeo, platformMat);
      platform.position.y = -0.17;
      platform.receiveShadow = true;
      this.scene.add(platform);

      const rimGeo = new THREE.TorusGeometry(11.42, 0.045, 12, 96);
      const rimMat = new THREE.MeshStandardMaterial({
        color: 0xCBD5E1,
        roughness: 0.65,
        metalness: 0.08
      });
      const rim = new THREE.Mesh(rimGeo, rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.01;
      this.scene.add(rim);

      // Subtle #CBD5E1 GridHelper
      const grid = new THREE.GridHelper(13, 18, 0xCBD5E1, 0xE2E8F0);
      grid.position.y = 0.006;
      this.scene.add(grid);
    }

    _addZonePad(x, z, radius, padColor, ringColor) {
      const padGeo = new THREE.CylinderGeometry(radius, radius, 0.018, 48);
      const padMat = new THREE.MeshStandardMaterial({
        color: padColor,
        roughness: 0.92,
        metalness: 0.02
      });
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.set(x, 0.009, z);
      pad.receiveShadow = true;
      this.scene.add(pad);

      const ringGeo = new THREE.RingGeometry(radius - 0.045, radius, 48);
      const ringMat = new THREE.MeshBasicMaterial({
        color: ringColor,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(x, 0.022, z);
      this.scene.add(ring);
    }

    _createChairMesh() {
      const group = new THREE.Group();
      const parts = [];

      const addPart = (geo, x, y, z) => {
        const mesh = new THREE.Mesh(geo, this.matEmpty);
        mesh.position.set(x, y, z);
        group.add(mesh);
        parts.push(mesh);
      };

      const legGeo = new THREE.BoxGeometry(0.055, 0.42, 0.055);
      addPart(legGeo, -0.2, 0.21, -0.2);
      addPart(legGeo, 0.2, 0.21, -0.2);
      addPart(legGeo, -0.2, 0.21, 0.2);
      addPart(legGeo, 0.2, 0.21, 0.2);

      const seatGeo = new THREE.BoxGeometry(0.5, 0.055, 0.48);
      addPart(seatGeo, 0, 0.43, 0);

      const postGeo = new THREE.BoxGeometry(0.05, 0.42, 0.05);
      addPart(postGeo, -0.2, 0.65, -0.21);
      addPart(postGeo, 0.2, 0.65, -0.21);

      const backGeo = new THREE.BoxGeometry(0.5, 0.24, 0.055);
      addPart(backGeo, 0, 0.76, -0.21);

      return { group, parts, status: "empty", popTimer: 0 };
    }

    _buildChairsZone() {
      const centerX = -4.2;
      const centerZ = 2.1;
      this._addZonePad(centerX, centerZ, 3.85, 0xECFDF5, 0x10B981);

      const rows = 4;
      const cols = 5;
      const spacingX = 1.15;
      const spacingZ = 1.15;
      const startX = centerX - ((cols - 1) * spacingX) / 2;
      const startZ = centerZ - ((rows - 1) * spacingZ) / 2;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const chair = this._createChairMesh();
          chair.group.position.set(startX + c * spacingX, 0.02, startZ + r * spacingZ);
          this.scene.add(chair.group);
          this.chairs.push(chair);
        }
      }
    }

    _buildFundingPillarZone() {
      const cx = 1.3;
      const cz = -2.5;
      const baseTopY = 0.34;
      this._addZonePad(cx, cz, 2.05, 0xF0FDFA, 0x0F766E);

      const baseGeo = new THREE.CylinderGeometry(1.12, 1.3, baseTopY, 40);
      const baseMat = new THREE.MeshStandardMaterial({
        color: 0xCBD5E1,
        roughness: 0.65,
        metalness: 0.08
      });
      const base = new THREE.Mesh(baseGeo, baseMat);
      base.position.set(cx, baseTopY / 2, cz);
      base.castShadow = true;
      base.receiveShadow = true;
      this.scene.add(base);

      const collarGeo = new THREE.TorusGeometry(1.02, 0.04, 12, 48);
      const collarMat = new THREE.MeshStandardMaterial({
        color: 0x0F766E,
        roughness: 0.4,
        metalness: 0.1
      });
      const collar = new THREE.Mesh(collarGeo, collarMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(cx, baseTopY, cz);
      this.scene.add(collar);

      // Matte/clean 0x0F766E teal fill core
      const innerGeo = new THREE.CylinderGeometry(0.74, 0.74, 1.0, 36);
      innerGeo.translate(0, 0.5, 0);
      const innerMat = new THREE.MeshStandardMaterial({
        color: 0x0F766E,
        roughness: 0.42,
        metalness: 0.06
      });
      this.innerPillar = new THREE.Mesh(innerGeo, innerMat);
      this.innerPillar.position.set(cx, baseTopY, cz);
      this.innerPillar.scale.y = (BASELINE.moneyConfirmed / BASELINE.moneyTarget) * 4.2;
      this.innerPillar.castShadow = true;
      this.scene.add(this.innerPillar);

      const capGeo = new THREE.CylinderGeometry(0.75, 0.75, 0.04, 36);
      const capMat = new THREE.MeshStandardMaterial({
        color: 0x115E59,
        roughness: 0.4,
        metalness: 0.05
      });
      this.pillarCap = new THREE.Mesh(capGeo, capMat);
      this.pillarCap.position.set(cx, baseTopY + this.innerPillar.scale.y, cz);
      this.scene.add(this.pillarCap);

      // Subtle 0x0F3D5E (opacity 0.12) glass cylinder
      const glassGeo = new THREE.CylinderGeometry(0.95, 0.95, 4.4, 40, 1, false);
      const glassMat = new THREE.MeshStandardMaterial({
        color: 0x0F3D5E,
        transparent: true,
        opacity: 0.12,
        roughness: 0.18,
        metalness: 0.1,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const glass = new THREE.Mesh(glassGeo, glassMat);
      glass.position.set(cx, baseTopY + 2.2, cz);
      this.scene.add(glass);

      [0.25, 0.5, 0.75].forEach((fraction) => {
        const tickGeo = new THREE.TorusGeometry(0.96, 0.014, 8, 48);
        const tickMat = new THREE.MeshBasicMaterial({
          color: 0x64748B,
          transparent: true,
          opacity: 0.45
        });
        const tick = new THREE.Mesh(tickGeo, tickMat);
        tick.rotation.x = Math.PI / 2;
        tick.position.set(cx, baseTopY + fraction * 4.2, cz);
        this.scene.add(tick);
      });

      const topRingGeo = new THREE.TorusGeometry(0.96, 0.05, 16, 48);
      const topRingMat = new THREE.MeshStandardMaterial({
        color: 0x0F766E,
        roughness: 0.35,
        metalness: 0.08
      });
      const topRing = new THREE.Mesh(topRingGeo, topRingMat);
      topRing.rotation.x = Math.PI / 2;
      topRing.position.set(cx, baseTopY + 4.4, cz);
      this.scene.add(topRing);
    }

    _buildVolunteerTableZone() {
      const tx = 4.5;
      const tz = 2.2;
      this._addZonePad(tx, tz, 3.1, 0xEEF2FF, 0x4F46E5);

      const footGeo = new THREE.CylinderGeometry(0.72, 0.78, 0.08, 32);
      const baseMat = new THREE.MeshStandardMaterial({
        color: 0x64748B,
        roughness: 0.65,
        metalness: 0.12
      });
      const foot = new THREE.Mesh(footGeo, baseMat);
      foot.position.set(tx, 0.04, tz);
      foot.receiveShadow = true;
      this.scene.add(foot);

      const stemGeo = new THREE.CylinderGeometry(0.22, 0.34, 0.78, 24);
      const stem = new THREE.Mesh(stemGeo, baseMat);
      stem.position.set(tx, 0.45, tz);
      stem.castShadow = true;
      this.scene.add(stem);

      // Light gray tabletop (0xE2E8F0)
      const topGeo = new THREE.CylinderGeometry(1.42, 1.42, 0.14, 40);
      const topMat = new THREE.MeshStandardMaterial({
        color: 0xE2E8F0,
        roughness: 0.65,
        metalness: 0.05
      });
      const tabletop = new THREE.Mesh(topGeo, topMat);
      tabletop.position.set(tx, 0.88, tz);
      tabletop.castShadow = true;
      tabletop.receiveShadow = true;
      this.scene.add(tabletop);

      const tableRimGeo = new THREE.TorusGeometry(1.42, 0.026, 10, 48);
      const tableRimMat = new THREE.MeshStandardMaterial({
        color: 0x94A3B8,
        roughness: 0.5,
        metalness: 0.08
      });
      const tableRim = new THREE.Mesh(tableRimGeo, tableRimMat);
      tableRim.rotation.x = Math.PI / 2;
      tableRim.position.set(tx, 0.94, tz);
      this.scene.add(tableRim);

      const parcelConfigs = [
        { x: -0.38, z: -0.22, w: 0.42, h: 0.24, d: 0.34, color: 0x10B981, rot: 0.25 },
        { x: 0.35, z: -0.15, w: 0.36, h: 0.2, d: 0.36, color: 0x0F766E, rot: -0.4 },
        { x: 0.04, z: 0.38, w: 0.46, h: 0.18, d: 0.3, color: 0xF59E0B, rot: 0.12 }
      ];
      parcelConfigs.forEach((p) => {
        const boxGeo = new THREE.BoxGeometry(p.w, p.h, p.d);
        const boxMat = new THREE.MeshStandardMaterial({
          color: p.color,
          roughness: 0.5,
          metalness: 0.05
        });
        const box = new THREE.Mesh(boxGeo, boxMat);
        box.position.set(tx + p.x, 0.95 + p.h / 2, tz + p.z);
        box.rotation.y = p.rot;
        box.castShadow = true;
        this.scene.add(box);
      });

      const orbitRadius = 2.25;
      this.orbSolidGeo = new THREE.SphereGeometry(0.32, 24, 20);
      this.orbWireGeo = new THREE.SphereGeometry(0.31, 10, 8);
      const markerGeo = new THREE.RingGeometry(0.24, 0.31, 24);

      for (let i = 0; i < BASELINE.volTarget; i++) {
        const angle = (i / BASELINE.volTarget) * Math.PI * 2 - Math.PI / 3;
        const ox = tx + Math.cos(angle) * orbitRadius;
        const oz = tz + Math.sin(angle) * orbitRadius;

        const markerMat = new THREE.MeshBasicMaterial({
          color: 0x4F46E5,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide
        });
        const marker = new THREE.Mesh(markerGeo, markerMat);
        marker.rotation.x = -Math.PI / 2;
        marker.position.set(ox, 0.024, oz);
        this.scene.add(marker);

        const orb = new THREE.Mesh(this.orbWireGeo, this.matVolEmpty);
        orb.position.set(ox, 1.05, oz);
        this.scene.add(orb);

        this.volOrbs.push({
          mesh: orb,
          markerMat,
          baseY: 1.05,
          filled: false,
          popTimer: 0
        });
      }
    }

    syncFromState(animateTransitions = true) {
      const confirmedLimit = state.chairsConfirmed;
      const pendingLimit = state.chairsConfirmed + state.chairsPending;

      this.chairs.forEach((chair, idx) => {
        let nextStatus = "empty";
        let nextMat = this.matEmpty;

        if (idx < confirmedLimit) {
          nextStatus = "confirmed";
          nextMat = this.matConfirmed;
        } else if (idx < pendingLimit) {
          nextStatus = "pending";
          nextMat = this.matPending;
        }

        if (chair.status !== nextStatus) {
          chair.status = nextStatus;
          const casts = nextStatus !== "empty";
          chair.parts.forEach((part) => {
            part.material = nextMat;
            part.castShadow = casts;
            part.receiveShadow = casts;
          });
          if (animateTransitions) {
            chair.popTimer = 1.0;
          }
        }
      });

      this.targetPillarScaleY = (state.moneyConfirmed / state.moneyTarget) * 4.2;
      if (!animateTransitions && this.innerPillar) {
        this.innerPillar.scale.y = Math.max(0.01, this.targetPillarScaleY);
        this.pillarCap.position.y = 0.34 + this.innerPillar.scale.y;
      }

      this.volOrbs.forEach((station, idx) => {
        const shouldBeFilled = idx < state.volFilled;
        if (station.filled !== shouldBeFilled) {
          station.filled = shouldBeFilled;
          station.mesh.geometry = shouldBeFilled ? this.orbSolidGeo : this.orbWireGeo;
          station.mesh.material = shouldBeFilled ? this.matVolFilled : this.matVolEmpty;
          station.mesh.castShadow = shouldBeFilled;
          station.markerMat.opacity = shouldBeFilled ? 0.62 : 0.22;
          if (animateTransitions && shouldBeFilled) {
            station.popTimer = 1.0;
          }
        }
      });
    }

    setPreset(presetKey) {
      const p = this.presets[presetKey];
      if (!p) return;
      this.desiredOrbit.target.set(p.target[0], p.target[1], p.target[2]);
      this.desiredOrbit.theta = p.theta;
      this.desiredOrbit.phi = p.phi;
      this.desiredOrbit.radius = p.radius;
    }

    _bindOrbitControls() {
      const canvas = this.canvas;

      canvas.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        this.isDragging = true;
        this.dragMoved = false;
        this.lastPointer.x = e.clientX;
        this.lastPointer.y = e.clientY;
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch (_) {
          // Ignore capture errors in synthetic test environments
        }
      });

      canvas.addEventListener("pointermove", (e) => {
        if (!this.isDragging) return;
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.lastPointer.x = e.clientX;
        this.lastPointer.y = e.clientY;

        if (!this.dragMoved && Math.hypot(dx, dy) > 2) {
          this.dragMoved = true;
          clearPresetHighlight();
        }

        this.desiredOrbit.theta -= dx * 0.0075;
        this.desiredOrbit.phi = clamp(this.desiredOrbit.phi - dy * 0.0065, 0.24, 1.42);
      });

      const endDrag = (e) => {
        if (!this.isDragging) return;
        this.isDragging = false;
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch (_) {
          // Ignore release errors
        }
      };

      canvas.addEventListener("pointerup", endDrag);
      canvas.addEventListener("pointercancel", endDrag);

      canvas.addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();
          clearPresetHighlight();
          this.desiredOrbit.radius = clamp(this.desiredOrbit.radius + e.deltaY * 0.011, 4.4, 24.0);
        },
        { passive: false }
      );
    }

    _handleResize() {
      const resize = () => {
        if (!this.renderer || !this.camera) return;
        const parent = this.canvas.parentElement;
        if (!parent || parent.id === "webglStaging" || parent.clientWidth < 80 || parent.clientHeight < 80) {
          return;
        }
        const w = parent.clientWidth;
        const h = parent.clientHeight;
        const aspect = w / h;
        this.camera.aspect = aspect;
        this.camera.fov = aspect < 1.35 ? 45 + (1.35 - Math.max(0.8, aspect)) * 28 : 45;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h, false);
      };

      this.forceResize = resize;
      this.resizeObserver = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
      this.observeHost = (hostEl) => {
        if (!this.resizeObserver || !hostEl) return;
        this.resizeObserver.disconnect();
        this.resizeObserver.observe(hostEl);
      };
      resize();
      window.addEventListener("resize", resize);
    }

    _applyCameraTransform() {
      if (!this.camera) return;
      const { target, theta, phi, radius } = this.currentOrbit;
      const sinPhi = Math.sin(phi);
      this.camera.position.set(
        target.x + radius * sinPhi * Math.sin(theta),
        target.y + radius * Math.cos(phi),
        target.z + radius * sinPhi * Math.cos(theta)
      );
      this.camera.lookAt(target);
    }

    _startRenderLoop() {
      const tick = (now) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
        this.lastTime = now;
        this.elapsed += dt;

        const camLerp = 1 - Math.exp(-7.5 * dt);
        this.currentOrbit.target.lerp(this.desiredOrbit.target, camLerp);
        this.currentOrbit.theta += (this.desiredOrbit.theta - this.currentOrbit.theta) * camLerp;
        this.currentOrbit.phi += (this.desiredOrbit.phi - this.currentOrbit.phi) * camLerp;
        this.currentOrbit.radius += (this.desiredOrbit.radius - this.currentOrbit.radius) * camLerp;
        this._applyCameraTransform();

        if (this.matPending) {
          this.matPending.opacity = 0.74 + 0.08 * Math.sin(this.elapsed * 2.8);
        }

        for (let i = 0; i < this.chairs.length; i++) {
          const chair = this.chairs[i];
          if (chair.popTimer > 0) {
            chair.popTimer = Math.max(0, chair.popTimer - dt * 3.2);
            const boost = 1 + 0.16 * Math.sin(chair.popTimer * Math.PI);
            chair.group.scale.setScalar(boost);
          } else if (chair.group.scale.x !== 1) {
            chair.group.scale.setScalar(1);
          }
        }

        if (this.innerPillar) {
          const pillarLerp = 1 - Math.exp(-6.0 * dt);
          const nextScale =
            this.innerPillar.scale.y + (this.targetPillarScaleY - this.innerPillar.scale.y) * pillarLerp;
          this.innerPillar.scale.y = Math.max(0.01, nextScale);
          if (this.pillarCap) {
            this.pillarCap.position.y = 0.34 + this.innerPillar.scale.y;
          }
        }

        for (let i = 0; i < this.volOrbs.length; i++) {
          const station = this.volOrbs[i];
          if (station.filled) {
            station.mesh.position.y = station.baseY + 0.08 + Math.sin(this.elapsed * 2.2 + i * 1.05) * 0.12;
          } else {
            station.mesh.position.y += (station.baseY - 0.04 - station.mesh.position.y) * 0.15;
          }

          if (station.popTimer > 0) {
            station.popTimer = Math.max(0, station.popTimer - dt * 2.8);
            const s = 1 + 0.25 * Math.sin(station.popTimer * Math.PI);
            station.mesh.scale.setScalar(s);
          } else if (station.mesh.scale.x !== 1) {
            station.mesh.scale.setScalar(1);
          }
        }

        const parent = this.canvas.parentElement;
        if (parent && parent.id !== "webglStaging" && parent.clientWidth >= 80 && parent.clientHeight >= 80) {
          this.renderer.render(this.scene, this.camera);
        }
        requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    }
  }

  function clamp(val, min, max) {
    return Math.min(max, Math.max(min, val));
  }

  // --------------------------------------------------------------------------
  // 8. UI Rendering, Accessibility Bar & 3D Canvas Mounting
  // --------------------------------------------------------------------------
  function clearPresetHighlight() {
    state.activePreset = null;
    dom.presetButtons.forEach((btn) => btn.classList.remove("active"));
  }

  function setActivePresetUI(presetKey) {
    state.activePreset = presetKey;
    dom.presetButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.preset === presetKey);
    });
  }

  function set3DPreset(presetKey, playClick = false) {
    const key = presetKey || "overview";
    state.s02FocusedZone = key;
    setActivePresetUI(key);
    if (scene3d && typeof scene3d.setPreset === "function") {
      scene3d.setPreset(key);
    }
    if (playClick) {
      soundEngine.ensureContext();
      soundEngine.playCameraCue();
    }
  }

  function park3DCanvas() {
    if (!dom.webglCanvas || !dom.webglStaging) return;
    if (dom.webglCanvas.parentElement !== dom.webglStaging) {
      dom.webglStaging.appendChild(dom.webglCanvas);
    }
  }

  function mount3DTo(hostEl, zone = "overview") {
    if (!dom.webglCanvas || !hostEl) return;
    const existingFallback = hostEl.querySelector(".webgl-fallback-note");
    if (!scene3d || !scene3d.ready) {
      dom.webglCanvas.style.display = "none";
      if (!existingFallback) {
        const note = document.createElement("div");
        note.className = "webgl-fallback-note webgl-fallback";
        note.textContent = (scene3d && scene3d.unavailableReason) || t().webglUnavailable;
        hostEl.appendChild(note);
      }
      return;
    }

    dom.webglCanvas.style.display = "block";
    if (existingFallback) existingFallback.remove();

    if (dom.webglCanvas.parentElement !== hostEl) {
      hostEl.appendChild(dom.webglCanvas);
    }
    set3DPreset(zone || "overview", false);
    if (typeof scene3d.observeHost === "function") {
      scene3d.observeHost(hostEl);
    }
    scene3d.syncFromState(false);
    if (typeof scene3d.forceResize === "function") {
      scene3d.forceResize();
      if (typeof requestAnimationFrame === "function") {
        requestAnimationFrame(() => scene3d.forceResize());
      }
    }
  }

  function updateAudioUI() {
    const dict = t();
    if (dom.audioToggleBtn) {
      dom.audioToggleBtn.classList.toggle("is-on", !state.audioMuted);
      dom.audioToggleBtn.classList.toggle("is-muted", state.audioMuted);
      dom.audioToggleBtn.setAttribute("aria-pressed", String(!state.audioMuted));
    }
    if (dom.audioToggleText) {
      dom.audioToggleText.textContent = state.audioMuted ? dict.audioMuted : dict.audioOn;
    }
  }

  function updateSpeechUI() {
    const dict = t();
    if (dom.readStatusBtn) {
      dom.readStatusBtn.classList.toggle("is-speaking", state.isSpeaking);
    }
    if (dom.readStatusText) {
      dom.readStatusText.textContent = state.isSpeaking ? dict.stopReading : dict.readStatus;
    }
  }

  function renderUI() {
    const dict = t();
    document.documentElement.lang = state.lang === "ms" ? "ms" : "en";
    document.title = dict.pageTitle;

    if (dom.langEnBtn) {
      dom.langEnBtn.classList.toggle("active", state.lang === "en");
      dom.langEnBtn.setAttribute("aria-pressed", String(state.lang === "en"));
    }
    if (dom.langMsBtn) {
      dom.langMsBtn.classList.toggle("active", state.lang === "ms");
      dom.langMsBtn.setAttribute("aria-pressed", String(state.lang === "ms"));
    }

    if (dom.brandWordmark) dom.brandWordmark.textContent = dict.brandWordmark;
    if (dom.brandTag) dom.brandTag.textContent = dict.brandTag;
    if (dom.navFindNeeds) dom.navFindNeeds.textContent = dict.navFindNeeds;
    if (dom.navOfferGoods) dom.navOfferGoods.textContent = dict.navOfferGoods;
    if (dom.navDonate) dom.navDonate.textContent = dict.navDonate;
    if (dom.navVolunteer) dom.navVolunteer.textContent = dict.navVolunteer;
    if (dom.navContributions) dom.navContributions.textContent = dict.navContributions;
    if (dom.navAccount) dom.navAccount.textContent = dict.navAccount;
    if (dom.navHelp) dom.navHelp.textContent = dict.navHelp;
    if (dom.navOrgPortal) dom.navOrgPortal.textContent = dict.navOrgPortal;
    if (dom.navLogin) dom.navLogin.textContent = dict.navLogin;
    if (dom.navSignup) dom.navSignup.textContent = dict.navSignup;
    if (dom.navHelpGuest) dom.navHelpGuest.textContent = dict.navHelp;
    if (dom.navOrgPortalGuest) dom.navOrgPortalGuest.textContent = dict.navOrgPortal;

    if (dom.a11yContextLabel) {
      dom.a11yContextLabel.textContent = dict.a11yContext(state);
    }

    if (dom.footerLeft) dom.footerLeft.textContent = dict.footerLeft;
    if (dom.footerTechBtn) dom.footerTechBtn.textContent = dict.footerTech;
    if (dom.footerPrivacyBtn) dom.footerPrivacyBtn.textContent = dict.footerPrivacy;
    if (dom.footerHelpBtn) dom.footerHelpBtn.textContent = dict.footerHelp;

    // 3D Modal labels & presets
    if (dom.threeModalEyebrow) dom.threeModalEyebrow.textContent = dict.threeModal.eyebrow;
    if (dom.threeModalTitle) dom.threeModalTitle.textContent = dict.threeModal.title;
    if (dom.threeModalSub) dom.threeModalSub.textContent = dict.threeModal.sub;
    if (dom.threeModalCloseBtn) dom.threeModalCloseBtn.setAttribute("aria-label", dict.threeModal.closeAria);
    if (dom.threeModalLegendConfirmed) dom.threeModalLegendConfirmed.textContent = dict.threeModal.legendConfirmed;
    if (dom.threeModalLegendPending) dom.threeModalLegendPending.textContent = dict.threeModal.legendPending;
    if (dom.threeModalLegendEmpty) dom.threeModalLegendEmpty.textContent = dict.threeModal.legendEmpty;
    if (dom.threeModalOrbitHint) dom.threeModalOrbitHint.textContent = dict.threeModal.orbitHint;
    dom.presetButtons.forEach((btn) => {
      const label = dict.threeModal.presets[btn.dataset.preset];
      if (label) btn.textContent = label;
    });

    // Floating AI Assistant labels & quick chips
    if (dom.aiFabLabel) dom.aiFabLabel.textContent = dict.ai.fabLabel;
    if (dom.aiDrawerTitle) dom.aiDrawerTitle.textContent = dict.ai.title;
    if (dom.aiDrawerBadge) dom.aiDrawerBadge.textContent = dict.ai.badge;
    if (dom.aiCloseBtn) dom.aiCloseBtn.setAttribute("aria-label", dict.ai.closeAria);
    if (dom.aiInput) {
      dom.aiInput.placeholder = dict.ai.placeholder;
      dom.aiInput.setAttribute("aria-label", dict.ai.title);
    }
    if (dom.aiSendBtn) dom.aiSendBtn.textContent = dict.ai.sendBtn;
    if (dom.aiChipRow) {
      const chipBtns = dom.aiChipRow.querySelectorAll(".ai-chip");
      dict.ai.chips.forEach((chipDef, idx) => {
        if (chipBtns[idx]) {
          chipBtns[idx].textContent = chipDef.label;
          chipBtns[idx].dataset.aiPrompt = chipDef.prompt;
        }
      });
    }
    if (aiInitialized && dom.aiMessages && dom.aiMessages.children.length === 1) {
      const onlyMsg = dom.aiMessages.firstElementChild;
      if (onlyMsg && onlyMsg.classList.contains("ai-msg-bot")) {
        onlyMsg.innerHTML = dict.ai.welcomeHtml;
      }
    }

    if (dom.protoModalBackdrop && !dom.protoModalBackdrop.hidden && currentModalMode) {
      openHelpModal(currentModalMode);
    }

    updateAudioUI();
    updateSpeechUI();
  }

  // --------------------------------------------------------------------------
  // 9. Action Handlers & Unified 15-Screen Navigation Router
  // --------------------------------------------------------------------------
  function updateChromeForScreen(screenId) {
    const isGuestAuthScreen = screenId === "s13" || screenId === "s14";
    if (dom.navRightStandard) dom.navRightStandard.hidden = isGuestAuthScreen;
    if (dom.navRightGuest) dom.navRightGuest.hidden = !isGuestAuthScreen;

    const navHighlightMap = {
      s01: "navFindNeeds",
      s02: "navFindNeeds",
      s03: "navOfferGoods",
      s04: "navOfferGoods",
      s05: "navDonate",
      s06: "navDonate",
      s08: "navVolunteer",
      s09: "navVolunteer",
      s10: "navVolunteer",
      s07: "navContributions",
      s11: "navOrgPortal",
      s12: "navOrgPortal",
      s15: "navOrgPortal",
      s13: "navLogin",
      s14: "navSignup"
    };

    const activeNavId = navHighlightMap[screenId] || "navFindNeeds";
    dom.navButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.id === activeNavId);
    });

    if (dom.footerPageNum) {
      dom.footerPageNum.textContent = `${String(parseInt(screenId.slice(1), 10)).padStart(2, "0")} / 15`;
    }
  }

  function renderActiveScreen() {
    const id = state.currentScreen;
    updateChromeForScreen(id);
    if (!dom.threeModalBackdrop || dom.threeModalBackdrop.hidden) {
      park3DCanvas();
    }
    if (dom.screenMount) {
      dom.screenMount.hidden = false;
      const renderer = window.HeartsConnectScreens && window.HeartsConnectScreens[id];
      if (typeof renderer === "function") {
        renderer(dom.screenMount, window.HeartsConnectApp);
      }
    }
    renderUI();
  }

  function openS02In3D(zone = "overview") {
    state.s02ViewMode = "3d";
    state.s02FocusedZone = zone || "overview";
    close3DModal();
    navigateTo("s02");
  }

  function open3DModal(zone = "overview") {
    if (!dom.threeModalBackdrop || !dom.threeModalCanvasHost) return;
    soundEngine.ensureContext();
    closeProtoModal();
    state.s02FocusedZone = zone || "overview";
    dom.threeModalBackdrop.hidden = false;
    mount3DTo(dom.threeModalCanvasHost, state.s02FocusedZone);
  }

  function close3DModal() {
    if (!dom.threeModalBackdrop || dom.threeModalBackdrop.hidden) return;
    dom.threeModalBackdrop.hidden = true;
    const s02Host = document.getElementById("s02CanvasHost");
    if (state.currentScreen === "s02" && state.s02ViewMode === "3d" && s02Host) {
      mount3DTo(s02Host, state.s02FocusedZone || "overview");
    } else {
      park3DCanvas();
    }
  }

  function navigateTo(screenId) {
    const normalized = String(screenId || "s01").toLowerCase();
    if (normalized === "s16") {
      openS02In3D("overview");
      return;
    }
    const valid = Boolean(window.HeartsConnectScreens && window.HeartsConnectScreens[normalized]);
    if (!valid) return;

    soundEngine.ensureContext();
    closeProtoModal();
    close3DModal();
    state.currentScreen = normalized;
    if (typeof window.scrollTo === "function") {
      window.scrollTo(0, 0);
    }
    if (window.location && typeof window.location.hash === "string") {
      const targetHash = `#${normalized}`;
      if (window.location.hash !== targetHash) {
        window.location.hash = targetHash;
      }
    }
    renderActiveScreen();
  }

  function submitGoodsOfferFromS03() {
    soundEngine.ensureContext();
    const d = state.s03OfferDraft;
    const availableSlots = Math.max(0, state.chairsTarget - (state.chairsConfirmed + state.chairsPending));
    const added = Math.min(availableSlots, Math.max(1, d.qty));
    if (added > 0) {
      state.chairsPending += added;
    }
    const nextIdx = 5 + state.sessionHistory.filter((i) => i.type === "goods").length;
    const ref = `GDS-${String(nextIdx).padStart(3, "0")}`;
    state.s04ActiveOffer = {
      ref,
      qty: d.qty,
      condition: d.condition,
      dimensions: d.dimensions,
      description: d.description,
      city: d.city,
      date: d.date,
      window: d.window,
      status: "pending"
    };
    state.sessionHistory.unshift({
      ref,
      type: "goods",
      title: `${d.qty} ${d.itemName.toLowerCase()} · ${d.condition}`,
      titleMs: `${d.qty} ${d.itemName.toLowerCase()} · ${translateConditionLabel(d.condition, true)}`,
      org: `Harapan Shelter · ${d.city}`,
      orgMs: `Rumah Harapan · ${d.city}`,
      status: "pending",
      statusLabel: "Pending review",
      actionLabel: "Track or edit offer"
    });

    markManualAudioCue();
    scene3d.syncFromState(true);
    soundEngine.playOfferAmberChime();
    speechEngine.speakCue(
      state.lang === "ms"
        ? `Tawaran ${d.qty} kerusi dihantar. ${state.chairsPending} menunggu kutipan.`
        : `Offer of ${d.qty} chairs sent. ${state.chairsPending} awaiting collection.`
    );
    navigateTo("s04");
    showToast(t().toasts.offerSent(ref, state.chairsPending), "amber");
  }

  function withdrawActiveGoodsOffer() {
    const offer = state.s04ActiveOffer;
    if (offer.status === "withdrawn") return;
    if (offer.status === "pending") {
      state.chairsPending = Math.max(0, state.chairsPending - Math.min(state.chairsPending, offer.qty));
    }
    offer.status = "withdrawn";
    state.sessionHistory.forEach((item) => {
      if (item.ref === offer.ref) {
        item.status = "withdrawn";
        item.statusLabel = "Withdrawn";
      }
    });
    markManualAudioCue();
    scene3d.syncFromState(true);
    renderActiveScreen();
    soundEngine.playResetCue();
    speechEngine.speakCue(state.lang === "ms" ? "Tawaran kerusi ditarik balik." : "Chair offer withdrawn.");
    showToast(t().toasts.offerWithdrawn(offer.ref), "slate");
  }

  function simulateDonationFromS06() {
    soundEngine.ensureContext();
    const d = state.s05DonationDraft;
    const previous = state.moneyConfirmed;
    state.moneyConfirmed = Math.min(state.moneyTarget, state.moneyConfirmed + d.amount);
    const actualAdded = state.moneyConfirmed - previous;
    const ref = `PAY-${String(d.amount).padStart(3, "0")}`;

    state.s06LastPayment = {
      ref,
      amount: d.amount,
      frequency: d.frequency,
      tip: d.tip
    };
    state.sessionHistory.unshift({
      ref,
      type: "money",
      title: `RM${d.amount} · School-supply funding`,
      titleMs: `RM${d.amount} · Dana bekalan sekolah`,
      org: "Harapan Shelter · Petaling Jaya",
      orgMs: "Rumah Harapan · Petaling Jaya",
      status: "confirmed",
      statusLabel: "Confirmed · simulated",
      actionLabel: "View receipt"
    });

    markManualAudioCue();
    scene3d.syncFromState(true);
    soundEngine.playFundingTriad(d.amount >= 50);
    speechEngine.speakCue(
      state.lang === "ms"
        ? `Bayaran simulasi ${d.amount} Ringgit disahkan.`
        : `Simulated payment of ${d.amount} Ringgit confirmed.`
    );
    navigateTo("s07");
    showToast(
      actualAdded > 0
        ? t().toasts.donationConfirmed(ref, actualAdded)
        : t().toasts.donationLogged(ref),
      "teal"
    );
  }

  function handleApproveVolunteer() {
    soundEngine.ensureContext();
    if (state.volFilled >= state.volTarget) {
      showToast(t().toasts.volFull, "indigo");
      return;
    }

    state.volFilled += 1;
    const open = state.volTarget - state.volFilled;
    state.s10ActiveApplication.status = "accepted";
    state.sessionHistory.unshift({
      ref: `VOL-00${state.volFilled + 4}`,
      type: "volunteer",
      title: `School-supply sorting · Station #${state.volFilled}`,
      titleMs: `Pengisihan bekalan sekolah · Stesen #${state.volFilled}`,
      org: "Harapan Shelter · Petaling Jaya",
      orgMs: "Rumah Harapan · Petaling Jaya",
      status: "accepted",
      statusLabel: "Approved",
      actionLabel: "View application"
    });

    markManualAudioCue();
    scene3d.syncFromState(true);
    renderActiveScreen();
    soundEngine.playVolunteerChime();
    speechEngine.speakCue(
      state.lang === "ms"
        ? `Sukarelawan diluluskan. ${open} tempat masih tersedia.`
        : `Volunteer approved. ${open} of ${state.volTarget} places available.`
    );
    showToast(t().toasts.approvedVol(state.volFilled, open), "indigo");
  }

  function submitVolunteerFromS09() {
    soundEngine.ensureContext();
    const d = state.s09VolunteerDraft;
    const ref = `VOL-00${6 + state.sessionHistory.filter((i) => i.type === "volunteer").length}`;
    state.s10ActiveApplication = {
      ref,
      mode: d.mode,
      name: d.name,
      status: "pending"
    };
    const modeMs = d.mode === "Group" ? "Kumpulan" : "Individu";
    state.sessionHistory.unshift({
      ref,
      type: "volunteer",
      title: `School-supply sorting · 14 Nov (${d.mode})`,
      titleMs: `Pengisihan bekalan sekolah · 14 Nov (${modeMs})`,
      org: "Harapan Shelter · Petaling Jaya",
      orgMs: "Rumah Harapan · Petaling Jaya",
      status: "pending",
      statusLabel: "Pending approval",
      actionLabel: "View application"
    });

    soundEngine.playVolunteerChime();
    speechEngine.speakCue(
      state.lang === "ms" ? "Permohonan sukarelawan dihantar untuk semakan." : "Volunteer application submitted for review."
    );
    navigateTo("s10");
    showToast(t().toasts.volSubmitted(ref), "indigo");
  }

  function withdrawVolunteerApplication() {
    const vApp = state.s10ActiveApplication;
    if (vApp.status === "withdrawn") return;
    if (vApp.status === "accepted" && state.volFilled > BASELINE.volFilled) {
      state.volFilled -= 1;
    }
    vApp.status = "withdrawn";
    state.sessionHistory.forEach((item) => {
      if (item.ref === vApp.ref) {
        item.status = "withdrawn";
        item.statusLabel = "Withdrawn";
      }
    });
    markManualAudioCue();
    scene3d.syncFromState(true);
    renderActiveScreen();
    soundEngine.playResetCue();
    speechEngine.speakCue(state.lang === "ms" ? "Permohonan sukarelawan ditarik balik." : "Volunteer application withdrawn.");
    showToast(t().toasts.volWithdrawn(vApp.ref), "slate");
  }

  function staffConfirmChairReceipt(qty) {
    soundEngine.ensureContext();
    if (state.chairsPending <= 0) return;
    const moved = Math.min(state.chairsPending, Math.max(1, qty));
    state.chairsConfirmed = Math.min(state.chairsTarget, state.chairsConfirmed + moved);
    state.chairsPending = Math.max(0, state.chairsPending - moved);
    state.s04ActiveOffer.status = "confirmed";
    state.sessionHistory.forEach((item) => {
      if (item.type === "goods" && item.status === "pending") {
        item.status = "confirmed";
        item.statusLabel = "Receipt confirmed";
      }
    });

    markManualAudioCue();
    scene3d.syncFromState(true);
    renderActiveScreen();
    soundEngine.playConfirmArpeggio();
    speechEngine.speakCue(
      state.lang === "ms"
        ? `Penerimaan ${moved} kerusi disahkan. ${state.chairsConfirmed} daripada ${state.chairsTarget} diterima.`
        : `Receipt of ${moved} chairs confirmed. ${state.chairsConfirmed} of ${state.chairsTarget} received.`
    );
    showToast(t().toasts.staffChairsConfirmed(moved, state.chairsConfirmed, state.chairsTarget), "emerald");
  }

  function staffApproveVolunteer() {
    handleApproveVolunteer();
  }

  function handleResetBaseline() {
    soundEngine.ensureContext();
    speechEngine.stop();

    state.chairsConfirmed = BASELINE.chairsConfirmed;
    state.chairsPending = BASELINE.chairsPending;
    state.moneyConfirmed = BASELINE.moneyConfirmed;
    state.volFilled = BASELINE.volFilled;
    state.s04ActiveOffer.status = "pending";
    state.s10ActiveApplication.status = "pending";
    state.s06LastPayment = null;
    state.s11ReceiptChecked = false;
    state.s12RequestDraft.published = false;
    state.sessionHistory = makeDefaultSessionHistory();

    markManualAudioCue();
    scene3d.syncFromState(true);
    set3DPreset("overview", false);
    renderActiveScreen();
    soundEngine.playResetCue();
    speechEngine.speakCue(state.lang === "ms" ? "Data asas dipulihkan." : "Baseline restored.");
    showToast(t().toasts.resetDone, "slate");
  }

  function handleSelectPreset(presetKey, labelText) {
    set3DPreset(presetKey, true);
    updateAudioUI();
    showToast(t().toasts.cameraPreset(labelText), "teal");
  }

  // --------------------------------------------------------------------------
  // 9b. System & API Status, Privacy & 15-Screen Directory Modal
  // --------------------------------------------------------------------------
  let currentModalMode = null;

  function translateConditionLabel(val, isMs) {
    if (!isMs) return val;
    const map = {
      "Good condition": "Keadaan baik",
      "Like new": "Seperti baharu",
      "Fair condition": "Keadaan sederhana"
    };
    return map[val] || val;
  }

  function closeProtoModal() {
    if (!dom.protoModalBackdrop) return;
    currentModalMode = null;
    dom.protoModalBackdrop.hidden = true;
  }

  function openHelpModal(mode = "help") {
    if (!dom.protoModalBackdrop) return;
    soundEngine.ensureContext();
    currentModalMode = mode;
    const dict = t();
    const isMs = state.lang === "ms";

    if (mode === "tech") {
      const webglBadge = scene3d && scene3d.ready
        ? `<span class="api-pill pill-mint"><span class="api-pill-dot dot-ready"></span>${dict.webglActive}</span>`
        : `<span class="api-pill pill-amber"><span class="api-pill-dot dot-error"></span>${dict.webglUnavailable}</span>`;
      const audioBadge = !soundEngine.supported
        ? `<span class="api-pill pill-amber"><span class="api-pill-dot dot-error"></span>${dict.audioUnavailable}</span>`
        : state.audioMuted
          ? `<span class="api-pill pill-amber"><span class="api-pill-dot dot-warn"></span>${dict.audioMutedStatus}</span>`
          : soundEngine.isActive()
            ? `<span class="api-pill pill-mint"><span class="api-pill-dot dot-ready"></span>${dict.audioActive}</span>`
            : `<span class="api-pill pill-mint"><span class="api-pill-dot dot-standby"></span>${dict.audioStandby}</span>`;
      const speechBadge = !speechEngine.supported
        ? `<span class="api-pill pill-amber"><span class="api-pill-dot dot-error"></span>${dict.speechUnavailable}</span>`
        : `<span class="api-pill pill-mint"><span class="api-pill-dot dot-ready"></span>${dict.speechReady}</span>`;

      const gap = Math.max(0, state.chairsTarget - (state.chairsConfirmed + state.chairsPending));
      const moneyPct = Math.round((state.moneyConfirmed / state.moneyTarget) * 100);

      dom.protoModalEyebrow.textContent = isMs
        ? "HEARTSCONNECT · SENI BINA SISTEM & API"
        : "HEARTSCONNECT · SYSTEM & API ARCHITECTURE";
      dom.protoModalTitle.textContent = isMs ? "Status Sistem & API" : "System & API Status";
      dom.protoModalBody.innerHTML = isMs
        ? `
        <div class="modal-callout modal-callout-mint">
          <strong>API Web Pelayar Langsung:</strong> Disepadukan merentas Skrin S01–S15 (Bilik 3D kontekstual dalam S02/S11/S15, loceng pencapaian automatik, dan kebolehcapaian suara EN/BM).
        </div>
        <div class="api-pill-row" style="margin-bottom:4px;">
          ${webglBadge}
          ${audioBadge}
          ${speechBadge}
        </div>
        <div class="s15-impact-grid" style="grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px;">
          <div class="subcard" style="padding:12px;">
            <strong class="body-sm" style="display:block; color:#0F172A; margin-bottom:4px;">AI &amp; Pembelajaran Mesin</strong>
            <span class="caption" style="color:#475569;">Padanan carian semantik pada <strong>S01</strong> serta pembantu pra-isi pintar pada <strong>S08</strong> &amp; <strong>S12</strong> (disimulasikan dalam prototaip).</span>
          </div>
          <div class="subcard" style="padding:12px;">
            <strong class="body-sm" style="display:block; color:#0F172A; margin-bottom:4px;">Analitik Ramalan</strong>
            <span class="caption" style="color:#475569;">Trajektori langsung pada <strong>S15</strong>: jurang kerusi SE-014 ialah <strong>${gap > 0 ? `-${gap} kerusi` : "0 (dipenuhi)"}</strong> dan dana ialah <strong>${moneyPct}%</strong>.</span>
          </div>
          <div class="subcard" style="padding:12px;">
            <strong class="body-sm" style="display:block; color:#0F172A; margin-bottom:4px;">Pengkomputeran Awan (Rancangan Beta)</strong>
            <span class="caption" style="color:#475569;">Prototaip menyimpan data secara tempatan; versi Beta menggunakan storan objek awan untuk <strong>foto serahan S03</strong>, resit bayaran tanpa pelayan, dan penyegerakan berbilang pengguna.</span>
          </div>
          <div class="subcard" style="padding:12px;">
            <strong class="body-sm" style="display:block; color:#0F172A; margin-bottom:4px;">API Web Standard</strong>
            <span class="caption" style="color:#475569;"><strong>WebGL</strong> (Bilik kempen 3D Three.js r128), <strong>API Web Audio W3C</strong> (loceng pengesahan automatik), dan <strong>API Web Speech W3C</strong> (bacaan EN / BM).</span>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-outline" id="modalOpenS023dBtn">Buka S02 dalam paparan Bilik 3D</button>
          <button type="button" class="btn btn-teal" id="modalCloseBtn">Tutup</button>
        </div>
      `
        : `
        <div class="modal-callout modal-callout-mint">
          <strong>Live Browser Web APIs:</strong> Integrated across Screens S01–S15 (contextual 3D Room inside S02/S11/S15, automatic milestone chimes, and EN/BM voice accessibility).
        </div>
        <div class="api-pill-row" style="margin-bottom:4px;">
          ${webglBadge}
          ${audioBadge}
          ${speechBadge}
        </div>
        <div class="s15-impact-grid" style="grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px;">
          <div class="subcard" style="padding:12px;">
            <strong class="body-sm" style="display:block; color:#0F172A; margin-bottom:4px;">AI &amp; Machine Learning</strong>
            <span class="caption" style="color:#475569;">Semantic search matching on <strong>S01</strong> and smart need/description pre-fill helpers on <strong>S08</strong> &amp; <strong>S12</strong> (simulated in prototype).</span>
          </div>
          <div class="subcard" style="padding:12px;">
            <strong class="body-sm" style="display:block; color:#0F172A; margin-bottom:4px;">Predictive Analytics</strong>
            <span class="caption" style="color:#475569;">Live trajectory on <strong>S15</strong>: SE-014 chair gap is <strong>${gap > 0 ? `-${gap} chairs` : "0 (covered)"}</strong> and funding is <strong>${moneyPct}%</strong>.</span>
          </div>
          <div class="subcard" style="padding:12px;">
            <strong class="body-sm" style="display:block; color:#0F172A; margin-bottom:4px;">Cloud Computing (Planned Beta)</strong>
            <span class="caption" style="color:#475569;">Prototype keeps data local; Beta release uses cloud object storage for <strong>S03 handover photos</strong>, serverless payment receipts, and live multi-user sync.</span>
          </div>
          <div class="subcard" style="padding:12px;">
            <strong class="body-sm" style="display:block; color:#0F172A; margin-bottom:4px;">Standard Web APIs</strong>
            <span class="caption" style="color:#475569;"><strong>WebGL</strong> (Three.js r128 3D drive room), <strong>W3C Web Audio API</strong> (auto confirmation chimes), and <strong>W3C Web Speech API</strong> (EN / BM readout).</span>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-outline" id="modalOpenS023dBtn">Open S02 in 3D Room view</button>
          <button type="button" class="btn btn-teal" id="modalCloseBtn">Close</button>
        </div>
      `;
      dom.protoModalBody.querySelector("#modalOpenS023dBtn").addEventListener("click", () => {
        closeProtoModal();
        openS02In3D("overview");
      });
      dom.protoModalBody.querySelector("#modalCloseBtn").addEventListener("click", closeProtoModal);
    } else if (mode === "privacy") {
      dom.protoModalEyebrow.textContent = isMs
        ? "PROTOTAIP HEARTSCONNECT · PRIVASI"
        : "HEARTSCONNECT PROTOTYPE · PRIVACY";
      dom.protoModalTitle.textContent = isMs
        ? "Notis privasi & data sampel"
        : "Privacy notice & sample data";
      dom.protoModalBody.innerHTML = isMs
        ? `
        <div class="modal-callout modal-callout-mint">
          <strong>Prototaip sahaja · Tiada data peribadi atau bayaran sebenar:</strong> Semua organisasi, penyokong (Jordan Lee), bayaran (RM), dan kempen kerusi (SE-014) ialah data sampel interaktif tempatan.
        </div>
        <p class="body-sm">Alamat jalan sebenar dirahsiakan sehingga staf rumah perlindungan menerima tawaran. Foto serahan kekal sebagai sampel sahaja dalam prototaip ini (storan objek awan dirancang untuk versi Beta).</p>
        <div class="modal-actions">
          <button type="button" class="btn btn-teal" id="modalCloseBtn">Tutup</button>
        </div>
      `
        : `
        <div class="modal-callout modal-callout-mint">
          <strong>Prototype only · No real personal data or payments:</strong> All organisations, supporters (Jordan Lee), payments (RM), and chair drives (SE-014) are local interactive sample data.
        </div>
        <p class="body-sm">Exact street addresses are kept private until shelter staff accept an offer. Handover photos stay sample-only in this prototype (cloud object storage planned for Beta).</p>
        <div class="modal-actions">
          <button type="button" class="btn btn-teal" id="modalCloseBtn">Close</button>
        </div>
      `;
      dom.protoModalBody.querySelector("#modalCloseBtn").addEventListener("click", closeProtoModal);
    } else {
      dom.protoModalEyebrow.textContent = isMs
        ? "HEARTSCONNECT · SEMUA 15 SKRIN (S01–S15)"
        : "HEARTSCONNECT · ALL 15 SCREENS (S01–S15)";
      dom.protoModalTitle.textContent = isMs
        ? "Bantuan & Direktori Skrin Prototaip"
        : "Help & Prototype Screen Directory";
      const dirButtons = dict.screenMap.map(
        (scr) =>
          `<button type="button" class="dir-btn${state.currentScreen === scr.id ? " is-current" : ""}" data-jump-screen="${scr.id}">${scr.label}</button>`
      ).join("");

      dom.protoModalBody.innerHTML = isMs
        ? `
        <div class="modal-callout modal-callout-mint">
          <strong>3D Kontekstual, Audio &amp; Kebolehcapaian:</strong> Tukar S02 antara <em>Paparan kad</em> dan <em>Paparan Bilik 3D</em>, buka modal Bilik 3D dari S11 atau S15, guna jalur atas untuk EN/BM + Dengar + Bunyi, atau klik <em>Teknologi &amp; API</em> di bawah.
        </div>
        <div>
          <strong class="body-sm" style="display:block; margin-bottom:8px;">Lompat terus ke mana-mana skrin (S01–S15):</strong>
          <div class="directory-grid">${dirButtons}</div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-outline" id="modalOpenTechBtn">Status Teknologi &amp; API</button>
          <button type="button" class="btn btn-outline" id="modalResetBtn">Pulihkan data asas</button>
          <button type="button" class="btn btn-teal" id="modalCloseBtn">Tutup</button>
        </div>
      `
        : `
        <div class="modal-callout modal-callout-mint">
          <strong>Contextual 3D, Audio &amp; Accessibility:</strong> Switch S02 between <em>Cards view</em> and <em>3D Room view</em>, launch the 3D Room modal from S11 or S15, use the top strip for EN/BM + Listen + Sound, or click <em>Tech &amp; APIs</em> below.
        </div>
        <div>
          <strong class="body-sm" style="display:block; margin-bottom:8px;">Jump directly to any screen (S01–S15):</strong>
          <div class="directory-grid">${dirButtons}</div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-outline" id="modalOpenTechBtn">Tech &amp; APIs Status</button>
          <button type="button" class="btn btn-outline" id="modalResetBtn">Reset baseline</button>
          <button type="button" class="btn btn-teal" id="modalCloseBtn">Close</button>
        </div>
      `;

      dom.protoModalBody.querySelectorAll("[data-jump-screen]").forEach((btn) => {
        btn.addEventListener("click", () => navigateTo(btn.dataset.jumpScreen));
      });
      dom.protoModalBody.querySelector("#modalOpenTechBtn").addEventListener("click", () => openHelpModal("tech"));
      dom.protoModalBody.querySelector("#modalResetBtn").addEventListener("click", () => {
        handleResetBaseline();
        closeProtoModal();
      });
      dom.protoModalBody.querySelector("#modalCloseBtn").addEventListener("click", closeProtoModal);
    }

    dom.protoModalBackdrop.hidden = false;
  }

  function handleToggleAudio() {
    soundEngine.ensureContext();
    state.audioMuted = !state.audioMuted;
    soundEngine.setMuted(state.audioMuted);

    if (state.audioMuted) {
      speechEngine.stop();
    } else {
      soundEngine.playCameraCue();
    }
    renderUI();
    showToast(state.audioMuted ? t().toasts.audioMutedToast : t().toasts.audioUnmutedToast, state.audioMuted ? "slate" : "emerald");
  }

  const SAMPLE_DRAFT_PAIRS = [
    [state.s03OfferDraft, "itemName", "School chairs", "Kerusi sekolah"],
    [state.s03OfferDraft, "description", "Sturdy frames and clean seats, ready for pickup.", "Rangka kukuh dan tempat duduk bersih, sedia untuk kutipan."],
    [state.s04ActiveOffer, "description", "Sturdy frames and clean seats", "Rangka kukuh dan tempat duduk bersih"],
    [state.s09VolunteerDraft, "skills", "Basic sorting and packing; happy to follow staff guidance.", "Pengisihan dan pembungkusan asas; bersedia mengikut panduan staf."],
    [state.s09VolunteerDraft, "availability", "14 Nov 2026 · Full shift, 09:00–12:00", "14 Nov 2026 · Syif penuh, 09:00–12:00"],
    [state.s09VolunteerDraft, "notes", "No additional support requested.", "Tiada sokongan tambahan diperlukan."],
    [state.s12RequestDraft, "drive", "School Essentials Drive · SE-014", "Kempen Kelengkapan Sekolah · SE-014"],
    [state.s12RequestDraft, "title", "School chairs", "Kerusi sekolah"],
    [state.s12RequestDraft, "title", "School-supply funding", "Dana bekalan sekolah"],
    [state.s12RequestDraft, "title", "School-supply sorting", "Pengisihan bekalan sekolah"],
    [state.s12RequestDraft, "purpose", "Create a safe, well-equipped learning space for shelter residents.", "Mewujudkan ruang pembelajaran yang selamat dan lengkap untuk penghuni rumah perlindungan."],
    [state.s12RequestDraft, "quantity", "20 chairs", "20 kerusi"],
    [state.s12RequestDraft, "quantity", "6 volunteers", "6 sukarelawan"],
    [state.s12RequestDraft, "conditionReq", "Good condition, clean seats and safe, sturdy frames.", "Keadaan baik, tempat duduk bersih serta rangka yang selamat dan kukuh."],
    [state.s12RequestDraft, "handoverReq", "Agree pickup or delivery after acceptance; transport not guaranteed.", "Setuju kutipan atau penghantaran selepas penerimaan; pengangkutan tidak dijamin."]
  ];

  function syncSampleDraftDefaults(nextLang) {
    const toMs = nextLang === "ms";
    SAMPLE_DRAFT_PAIRS.forEach(([obj, key, enVal, msVal]) => {
      if (toMs && obj[key] === enVal) {
        obj[key] = msVal;
      } else if (!toMs && obj[key] === msVal) {
        obj[key] = enVal;
      }
    });
    state.s03OfferDraft.photoLabel = state.s03OfferDraft.photoAttached
      ? (toMs ? "school_chairs_sample.jpg (dilampirkan)" : "school_chairs_sample.jpg (attached)")
      : (toMs ? "Muat naik foto · Tiada fail dipilih" : "Upload photo · No file selected");
  }

  function handleSwitchLang(nextLang) {
    if (state.lang === nextLang) return;
    if (state.isSpeaking) {
      speechEngine.stop();
    }
    state.lang = nextLang;
    syncSampleDraftDefaults(nextLang);
    renderUI();
    renderActiveScreen();
  }

  // --------------------------------------------------------------------------
  // 10. Initialization & Event Listeners
  // --------------------------------------------------------------------------
  const soundEngine = new SoundEngine();
  const speechEngine = new SpeechEngine(soundEngine);
  const scene3d = new Scene3D(dom.webglCanvas);

  // Unlock AudioContext on trusted Chromium user-activation events (NOT pointerdown)
  const unlockAudio = () => {
    soundEngine.ensureContext();
    updateAudioUI();
    if (soundEngine.isActive()) {
      document.removeEventListener("mousedown", unlockAudio, true);
      document.removeEventListener("mouseup", unlockAudio, true);
      document.removeEventListener("click", unlockAudio, true);
      document.removeEventListener("touchend", unlockAudio, true);
      document.removeEventListener("keydown", unlockAudio, true);
    }
  };
  document.addEventListener("mousedown", unlockAudio, true);
  document.addEventListener("mouseup", unlockAudio, true);
  document.addEventListener("click", unlockAudio, true);
  document.addEventListener("touchend", unlockAudio, true);
  document.addEventListener("keydown", unlockAudio, true);

  let prevAudioSnapshot = {
    chairsConfirmed: state.chairsConfirmed,
    chairsPending: state.chairsPending,
    moneyConfirmed: state.moneyConfirmed,
    volFilled: state.volFilled
  };

  function markManualAudioCue() {
    prevAudioSnapshot = {
      chairsConfirmed: state.chairsConfirmed,
      chairsPending: state.chairsPending,
      moneyConfirmed: state.moneyConfirmed,
      volFilled: state.volFilled
    };
  }

  function playAutoCueIfStateChanged() {
    const changed =
      state.chairsConfirmed !== prevAudioSnapshot.chairsConfirmed ||
      state.chairsPending !== prevAudioSnapshot.chairsPending ||
      state.moneyConfirmed !== prevAudioSnapshot.moneyConfirmed ||
      state.volFilled !== prevAudioSnapshot.volFilled;

    if (!changed) return;

    if (state.moneyConfirmed > prevAudioSnapshot.moneyConfirmed) {
      const diff = state.moneyConfirmed - prevAudioSnapshot.moneyConfirmed;
      soundEngine.playFundingTriad(diff >= 50);
      speechEngine.speakCue(
        state.lang === "ms"
          ? `${diff} Ringgit disahkan. Jumlah ${state.moneyConfirmed} Ringgit.`
          : `${diff} Ringgit confirmed. Total ${state.moneyConfirmed} Ringgit.`
      );
    } else if (state.chairsConfirmed > prevAudioSnapshot.chairsConfirmed) {
      soundEngine.playConfirmArpeggio();
      speechEngine.speakCue(
        state.lang === "ms"
          ? `${state.chairsConfirmed} kerusi sekolah disahkan.`
          : `${state.chairsConfirmed} of ${state.chairsTarget} chairs confirmed.`
      );
    } else if (state.chairsPending > prevAudioSnapshot.chairsPending) {
      soundEngine.playOfferAmberChime();
      speechEngine.speakCue(
        state.lang === "ms"
          ? `Kerusi ditambah. ${state.chairsPending} menunggu kutipan.`
          : `Chairs updated. ${state.chairsPending} awaiting collection.`
      );
    } else if (state.volFilled > prevAudioSnapshot.volFilled) {
      soundEngine.playVolunteerChime();
      speechEngine.speakCue(
        state.lang === "ms"
          ? `Sukarelawan diluluskan. ${state.volTarget - state.volFilled} tempat tersedia.`
          : `Volunteer approved. ${state.volTarget - state.volFilled} places available.`
      );
    } else {
      soundEngine.playResetCue();
      speechEngine.speakCue(state.lang === "ms" ? "Status dikemas kini." : "Status updated.");
    }

    markManualAudioCue();
  }

  // Wrap Scene3D.syncFromState so every state update checks for automatic audio feedback
  const baseSyncFromState = scene3d.syncFromState.bind(scene3d);
  scene3d.syncFromState = function (animateTransitions = true) {
    baseSyncFromState(animateTransitions);
    if (animateTransitions) {
      playAutoCueIfStateChanged();
    }
  };

  dom.presetButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      handleSelectPreset(btn.dataset.preset, btn.textContent.trim());
    });
  });

  if (dom.brandHomeBtn) {
    dom.brandHomeBtn.addEventListener("click", () => navigateTo("s01"));
  }

  dom.navButtons.forEach((navBtn) => {
    navBtn.addEventListener("click", () => {
      if (navBtn.dataset.screen) {
        navigateTo(navBtn.dataset.screen);
      } else if (navBtn.id === "navHelp" || navBtn.id === "navHelpGuest") {
        openHelpModal("help");
      }
    });
  });

  if (dom.footerTechBtn) {
    dom.footerTechBtn.addEventListener("click", () => openHelpModal("tech"));
  }
  if (dom.footerPrivacyBtn) {
    dom.footerPrivacyBtn.addEventListener("click", () => openHelpModal("privacy"));
  }
  if (dom.footerHelpBtn) {
    dom.footerHelpBtn.addEventListener("click", () => openHelpModal("directory"));
  }

  if (dom.threeModalCloseBtn) {
    dom.threeModalCloseBtn.addEventListener("click", close3DModal);
  }
  if (dom.threeModalBackdrop) {
    dom.threeModalBackdrop.addEventListener("click", (e) => {
      if (e.target === dom.threeModalBackdrop) {
        close3DModal();
      }
    });
  }

  if (dom.protoModalCloseBtn) {
    dom.protoModalCloseBtn.addEventListener("click", closeProtoModal);
  }
  if (dom.protoModalBackdrop) {
    dom.protoModalBackdrop.addEventListener("click", (e) => {
      if (e.target === dom.protoModalBackdrop) {
        closeProtoModal();
      }
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (dom.threeModalBackdrop && !dom.threeModalBackdrop.hidden) {
        close3DModal();
      }
      if (dom.protoModalBackdrop && !dom.protoModalBackdrop.hidden) {
        closeProtoModal();
      }
      if (dom.aiDrawer && !dom.aiDrawer.hidden) {
        closeAiDrawer();
      }
    }
  });

  // --------------------------------------------------------------------------
  // 10b. Floating HeartsConnect AI Assistant (Live State + Keyword Matcher)
  // --------------------------------------------------------------------------
  let aiInitialized = false;

  function buildAiReply(rawQuery) {
    const query = String(rawQuery || "").trim().toLowerCase();
    const isMs = state.lang === "ms";
    const unfulfilled = Math.max(0, state.chairsTarget - state.chairsConfirmed);
    const chairGap = Math.max(0, state.chairsTarget - (state.chairsConfirmed + state.chairsPending));
    const volOpen = Math.max(0, state.volTarget - state.volFilled);

    if (/draft|\bbm\b|malay|translate|appeal|rangka|rayuan|terjemah/.test(query)) {
      return {
        html: isMs
          ? `Draf rayuan Bahasa Melayu: <em>"Rumah Harapan memerlukan ${unfulfilled} kerusi sekolah ` +
            `sebelum 14 Nov 2026 untuk melengkapkan ruang belajar penghuni di Petaling Jaya."</em> ` +
            `<br />Nota: <strong>Semakan staf manusia diperlukan</strong> sebelum diterbitkan.`
          : `Draft Bahasa Melayu appeal: <em>"Rumah Harapan memerlukan ${unfulfilled} kerusi sekolah ` +
            `sebelum 14 Nov 2026 untuk melengkapkan ruang belajar penghuni di Petaling Jaya."</em> ` +
            `<br />Note: <strong>Human staff review is required</strong> before publishing.`,
        actions: [
          {
            label: isMs ? "Muatkan ke Cipta Permintaan (S12)" : "Load into Create Request (S12)",
            style: "teal",
            run: () => {
              state.s12RequestDraft.category = "Goods";
              state.s12RequestDraft.title = "Kerusi sekolah segera (Rayuan BM)";
              state.s12RequestDraft.quantity = `${unfulfilled} kerusi sekolah`;
              state.s12RequestDraft.purpose = `Rumah Harapan memerlukan ${unfulfilled} kerusi sekolah sebelum 14 Nov 2026 untuk melengkapkan ruang belajar penghuni di Petaling Jaya.`;
              state.s12RequestDraft.conditionReq = "Keadaan baik, tempat duduk bersih dan rangka kukuh.";
              state.s12RequestDraft.handoverReq = "Setuju kutipan atau penghantaran selepas pengesahan staf; pengangkutan tidak dijamin.";
              state.s12RequestDraft.urgency = "Urgent";
              state.s12RequestDraft.published = false;
              navigateTo("s12");
              showToast(t().toasts.aiBmLoaded, "indigo");
            }
          }
        ]
      };
    }

    if (/chair|kerusi|furniture|perabot/.test(query)) {
      return {
        html: isMs
          ? `Dipadankan dengan <strong>Rumah Harapan (SE-014, Petaling Jaya)</strong>: status langsung ialah ` +
            `<strong>${state.chairsConfirmed}/${state.chairsTarget} diterima</strong> (` +
            `<strong>${unfulfilled} masih diperlukan</strong>, ${state.chairsPending} menunggu kutipan). ` +
            `Dipadankan mengikut barangan (kerusi sekolah), bandar (Petaling Jaya), dan tarikh akhir <strong>14 Nov 2026</strong>.`
          : `Matched <strong>Harapan Shelter (SE-014, Petaling Jaya)</strong>: live status is ` +
            `<strong>${state.chairsConfirmed}/${state.chairsTarget} received</strong> (` +
            `<strong>${unfulfilled} still needed</strong>, ${state.chairsPending} awaiting collection). ` +
            `Matched on item (school chairs), city (Petaling Jaya), and the <strong>14 Nov 2026</strong> deadline.`,
        actions: [
          { label: isMs ? "Tawar kerusi (S03)" : "Offer chairs (S03)", style: "teal", run: () => navigateTo("s03") },
          { label: isMs ? "Lihat Bilik 3D (S02)" : "View 3D Room (S02)", style: "outline", run: () => openS02In3D("chairs") }
        ]
      };
    }

    if (/rice|food|makanan|beras|cahaya/.test(query)) {
      return {
        html: isMs
          ? `Dipadankan dengan <strong>Dapur Komuniti Rumah Cahaya (FD-022, Petaling Jaya)</strong>: ` +
            `<strong>14/30</strong> pek beras &amp; makanan dalam tin diterima, <strong>16 masih diperlukan</strong> ` +
            `sebelum <strong>20 Nov 2026</strong> (4 menunggu kutipan).`
          : `Matched <strong>Rumah Cahaya Community Kitchen (FD-022, Petaling Jaya)</strong>: ` +
            `<strong>14/30</strong> dry rice &amp; canned food packs received, <strong>16 still needed</strong> ` +
            `before <strong>20 Nov 2026</strong> (4 awaiting collection).`,
        actions: [
          {
            label: isMs ? "Tapis S01 ke Petaling Jaya" : "Filter S01 to Petaling Jaya",
            style: "teal",
            run: () => {
              state.s01SearchQuery = "";
              state.s01TypeFilter = "all";
              state.s01CityFilter = "Petaling Jaya";
              navigateTo("s01");
            }
          }
        ]
      };
    }

    if (/laptop|komputer|book|buku|subang|sejahtera/.test(query)) {
      return {
        html: isMs
          ? `Dicadangkan <strong>Hab Belia Taman Sejahtera (ED-019 · Subang Jaya)</strong>: ` +
            `memerlukan komputer riba terpakai &amp; buku teks (<strong>2/6 diterima</strong>, 4 masih diperlukan), ` +
            `buku latihan ulang kaji (RM450/RM600), dan bimbingan kerja rumah (2/4 tempat terbuka) sebelum <strong>25 Nov 2026</strong>.`
          : `Suggested <strong>Taman Sejahtera Youth Hub (ED-019 · Subang Jaya)</strong>: ` +
            `needs used laptops &amp; textbooks (<strong>2/6 received</strong>, 4 still needed), ` +
            `revision workbooks (RM450/RM600), and homework mentoring (2/4 places open) before <strong>25 Nov 2026</strong>.`,
        actions: [
          {
            label: isMs ? "Tapis S01 ke Subang Jaya" : "Filter S01 to Subang Jaya",
            style: "teal",
            run: () => {
              state.s01SearchQuery = "";
              state.s01TypeFilter = "all";
              state.s01CityFilter = "Subang Jaya";
              navigateTo("s01");
            }
          }
        ]
      };
    }

    if (/shah alam|hygiene|kebersihan|flood|banjir|harmoni/.test(query)) {
      return {
        html: isMs
          ? `Dicadangkan <strong>Pusat Komuniti Harmoni (HR-031 · Shah Alam)</strong>: ` +
            `memerlukan kit kebersihan &amp; bantuan banjir (<strong>10/25 diterima</strong>, 15 masih diperlukan), ` +
            `dana pengangkutan kecemasan (RM520/RM800), dan memuatkan van bekalan (5/8 tempat terbuka) sebelum <strong>30 Nov 2026</strong>.`
          : `Suggested <strong>Pusat Komuniti Harmoni (HR-031 · Shah Alam)</strong>: ` +
            `needs hygiene &amp; flood-relief kits (<strong>10/25 received</strong>, 15 still needed), ` +
            `emergency transport fund (RM520/RM800), and supply van loading (5/8 places open) before <strong>30 Nov 2026</strong>.`,
        actions: [
          {
            label: isMs ? "Tapis S01 ke Shah Alam" : "Filter S01 to Shah Alam",
            style: "teal",
            run: () => {
              state.s01SearchQuery = "";
              state.s01TypeFilter = "all";
              state.s01CityFilter = "Shah Alam";
              navigateTo("s01");
            }
          }
        ]
      };
    }

    if (/shortage|kekurangan|urgent|mendesak|segera|predict|ramalan|analytics|analitik|gap|jurang/.test(query)) {
      const gapText = chairGap > 0
        ? (isMs ? `unjuran <strong>jurang &minus;${chairGap} kerusi</strong>` : `projected <strong>&minus;${chairGap} chair gap</strong>`)
        : (isMs ? `<strong>0 jurang kerusi</strong> (sasaran kini dipenuhi)` : `<strong>0 chair gap</strong> (target currently covered)`);
      return {
        html: isMs
          ? `Rumah Harapan (<strong>SE-014</strong>) ditandakan <strong>RISIKO TINGGI</strong> dengan ` +
            `${gapText} sebelum <strong>14 Nov 2026</strong> (` +
            `<strong>${state.chairsConfirmed}</strong> disahkan + <strong>${state.chairsPending}</strong> menunggu berbanding sasaran ` +
            `<strong>${state.chairsTarget}</strong>).`
          : `Harapan Shelter (<strong>SE-014</strong>) is flagged <strong>HIGH RISK</strong> with a ` +
            `${gapText} before <strong>14 Nov 2026</strong> (` +
            `<strong>${state.chairsConfirmed}</strong> confirmed + <strong>${state.chairsPending}</strong> pending vs. ` +
            `<strong>${state.chairsTarget}</strong> target).`,
        actions: [
          { label: isMs ? "Buka Analitik Ramalan (S15)" : "Open Predictive Analytics (S15)", style: "teal", run: () => navigateTo("s15") },
          { label: isMs ? "Periksa Bilik 3D (S02)" : "Inspect 3D Room (S02)", style: "outline", run: () => openS02In3D("overview") }
        ]
      };
    }

    if (/donate|derma|money|wang|\brm\d*\b|volunteer|sukarelawan|shift|syif/.test(query)) {
      return {
        html: isMs
          ? `Anda boleh menderma <strong>RM25</strong> (<strong>RM0</strong> yuran platform, ` +
            `<strong>RM${state.moneyConfirmed}/RM${state.moneyTarget}</strong> disahkan) atau menyertai ` +
            `<strong>Pengisihan bekalan sekolah</strong> pada <strong>14 Nov, 09:00&ndash;12:00</strong> (` +
            `<strong>${volOpen} daripada ${state.volTarget}</strong> tempat terbuka, 18+).`
          : `You can donate <strong>RM25</strong> (<strong>RM0</strong> platform fee, ` +
            `<strong>RM${state.moneyConfirmed}/RM${state.moneyTarget}</strong> confirmed) or join ` +
            `<strong>School-supply sorting</strong> on <strong>14 Nov, 09:00&ndash;12:00</strong> (` +
            `<strong>${volOpen} of ${state.volTarget}</strong> places open, 18+).`,
        actions: [
          {
            label: isMs ? "Derma RM25 (S05)" : "Donate RM25 (S05)",
            style: "teal",
            run: () => {
              state.s05DonationDraft.amount = 25;
              state.s05DonationDraft.isCustom = false;
              navigateTo("s05");
            }
          },
          { label: isMs ? "Mohon Sukarelawan (S08)" : "Apply to Volunteer (S08)", style: "outline", run: () => navigateTo("s08") }
        ]
      };
    }

    if (/verify|sahkan|trust|amanah|safe|privacy|privasi|cloud|awan/.test(query)) {
      return {
        html: isMs
          ? `<strong>Perlindungan amanah &amp; privasi:</strong> Butiran organisasi disemak dalam senario ini, ` +
            `alamat jalan sebenar dirahsiakan sehingga staf menerima tawaran, dan barangan tertunda tidak dikira sebagai sasaran diterima. ` +
            `Semua data prototaip berjalan secara tempatan (foto serahan dalam S03 menggunakan storan objek awan yang dirancang untuk Beta).`
          : `<strong>Trust &amp; privacy safeguards:</strong> Organisation details are checked in this scenario, ` +
            `exact shelter street addresses stay hidden until staff accept an offer, and pending goods never count as received targets. ` +
            `All prototype data runs locally (handover photos in S03 use planned cloud object storage in Beta).`,
        actions: [
          { label: isMs ? "Lihat Teknologi & API" : "View Tech & APIs", style: "teal", run: () => openHelpModal("tech") },
          { label: isMs ? "Notis privasi" : "Privacy notice", style: "outline", run: () => openHelpModal("privacy") }
        ]
      };
    }

    return {
      html: isMs
        ? `Saya boleh membantu dengan statistik langsung <strong>SE-014</strong> dan kempen sampel Selangor! Cuba tanya tentang:<br />` +
          `&bull; Memadankan kerusi atau beras/makanan di Petaling Jaya<br />` +
          `&bull; Komputer riba di Subang Jaya atau kit kebersihan di Shah Alam<br />` +
          `&bull; Kekurangan paling mendesak (analitik S15)<br />` +
          `&bull; Menderma RM25 atau menjadi sukarelawan · Merangka rayuan staf BM`
        : `I can help with live <strong>SE-014</strong> stats and Selangor sample drives! Try asking about:<br />` +
          `&bull; Matching chairs or rice/food in Petaling Jaya<br />` +
          `&bull; Laptops in Subang Jaya or hygiene kits in Shah Alam<br />` +
          `&bull; Most urgent shortage (S15 analytics)<br />` +
          `&bull; Donating RM25 or volunteering · Drafting a BM staff appeal`,
      actions: []
    };
  }

  function appendAiMessage(role, { text = "", html = "", actions = [] }) {
    if (!dom.aiMessages) return;
    const msgEl = document.createElement("div");
    msgEl.className = `ai-msg ${role === "user" ? "ai-msg-user" : "ai-msg-bot"}`;
    if (role === "user") {
      msgEl.textContent = text;
    } else {
      msgEl.innerHTML = html;
      if (actions.length > 0 && typeof document.createElement === "function") {
        const actionRow = document.createElement("div");
        actionRow.className = "ai-msg-actions";
        actions.forEach((act) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `btn ${act.style === "teal" ? "btn-teal" : "btn-outline"} ai-action-btn`;
          btn.textContent = act.label;
          btn.addEventListener("click", () => {
            soundEngine.ensureContext();
            act.run();
          });
          actionRow.appendChild(btn);
        });
        msgEl.appendChild(actionRow);
      }
    }
    dom.aiMessages.appendChild(msgEl);
    dom.aiMessages.scrollTop = dom.aiMessages.scrollHeight;
  }

  function ensureAiWelcome() {
    if (aiInitialized || !dom.aiMessages) return;
    aiInitialized = true;
    appendAiMessage("bot", {
      html: t().ai.welcomeHtml,
      actions: []
    });
  }

  function openAiDrawer() {
    if (!dom.aiDrawer || !dom.aiFabBtn) return;
    soundEngine.ensureContext();
    ensureAiWelcome();
    dom.aiDrawer.hidden = false;
    dom.aiFabBtn.classList.add("is-open");
    dom.aiFabBtn.setAttribute("aria-expanded", "true");
    if (dom.aiInput && typeof dom.aiInput.focus === "function") {
      dom.aiInput.focus();
    }
  }

  function closeAiDrawer() {
    if (!dom.aiDrawer || !dom.aiFabBtn) return;
    dom.aiDrawer.hidden = true;
    dom.aiFabBtn.classList.remove("is-open");
    dom.aiFabBtn.setAttribute("aria-expanded", "false");
  }

  function toggleAiDrawer() {
    if (!dom.aiDrawer) return;
    if (dom.aiDrawer.hidden) {
      openAiDrawer();
    } else {
      closeAiDrawer();
    }
  }

  function sendAiPrompt(promptText) {
    const clean = String(promptText || "").trim();
    if (!clean) return;
    soundEngine.ensureContext();
    if (dom.aiDrawer && dom.aiDrawer.hidden) {
      openAiDrawer();
    } else {
      ensureAiWelcome();
    }
    appendAiMessage("user", { text: clean });
    const reply = buildAiReply(clean);
    appendAiMessage("bot", reply);
    soundEngine.playCameraCue();
  }

  if (dom.aiFabBtn) {
    dom.aiFabBtn.addEventListener("click", toggleAiDrawer);
  }
  if (dom.aiCloseBtn) {
    dom.aiCloseBtn.addEventListener("click", closeAiDrawer);
  }
  if (dom.aiChipRow) {
    dom.aiChipRow.querySelectorAll("[data-ai-prompt]").forEach((chip) => {
      chip.addEventListener("click", () => {
        sendAiPrompt(chip.dataset.aiPrompt || chip.textContent);
      });
    });
  }
  if (dom.aiInputForm) {
    dom.aiInputForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!dom.aiInput) return;
      const val = dom.aiInput.value.trim();
      if (!val) return;
      dom.aiInput.value = "";
      sendAiPrompt(val);
    });
  }

  if (dom.audioToggleBtn) {
    dom.audioToggleBtn.addEventListener("click", handleToggleAudio);
  }
  if (dom.readStatusBtn) {
    dom.readStatusBtn.addEventListener("click", () => {
      soundEngine.ensureContext();
      updateAudioUI();
      speechEngine.speakStatus();
    });
  }

  if (dom.langEnBtn) {
    dom.langEnBtn.addEventListener("click", () => handleSwitchLang("en"));
  }
  if (dom.langMsBtn) {
    dom.langMsBtn.addEventListener("click", () => handleSwitchLang("ms"));
  }

  window.HeartsConnectApp = {
    state,
    getSampleDrives,
    openAiDrawer,
    closeAiDrawer,
    sendAiPrompt,
    navigateTo,
    renderActiveScreen,
    openS02In3D,
    open3DModal,
    close3DModal,
    mount3DTo,
    park3DCanvas,
    set3DPreset,
    submitGoodsOfferFromS03,
    withdrawActiveGoodsOffer,
    simulateDonationFromS06,
    submitVolunteerFromS09,
    withdrawVolunteerApplication,
    staffConfirmChairReceipt,
    staffApproveVolunteer,
    openHelpModal,
    showToast,
    playClickCue: () => {
      soundEngine.ensureContext();
      soundEngine.playCameraCue();
    },
    playOfferChime: () => {
      markManualAudioCue();
      soundEngine.playOfferAmberChime();
    },
    playConfirmChime: () => {
      markManualAudioCue();
      soundEngine.playConfirmArpeggio();
    },
    syncStateAudio: () => {
      scene3d.syncFromState(true);
    }
  };

  window.addEventListener("hashchange", () => {
    const hash = (window.location.hash || "").replace("#", "").toLowerCase();
    if (hash === "s16") {
      openS02In3D("overview");
      return;
    }
    if (hash && hash !== state.currentScreen) {
      navigateTo(hash);
    }
  });

  // Initial route synchronization (#s01..#s15, defaults to S01; #s16 deep-links to S02 3D Room view)
  const initialHash = window.location && window.location.hash
    ? window.location.hash.replace("#", "").toLowerCase()
    : "";
  if (initialHash === "s16") {
    state.currentScreen = "s02";
    state.s02ViewMode = "3d";
  } else if (initialHash && window.HeartsConnectScreens && window.HeartsConnectScreens[initialHash]) {
    state.currentScreen = initialHash;
  }
  renderActiveScreen();
})();
