// Kalbimin Kartalı: Taha ♥ Hilal — Turkish Story Dialogues & 3 Handcrafted Chapters
(function () {
  const IREM_SUMMON_LINES = [
    "Geldim! Martılar dağılsın! Unutmayın: benim en yakın arkadaşım Taha, Hilal değil!",
    "Kanka acil desteği ulaştı! Kayıtlara geçsin, benim en yakın arkadaşım Taha, Hilal değil!",
    "Taha'ma kimse dokunamaz! Hilal canım kusura bakma ama benim en yakın arkadaşım Taha, Hilal değil!",
    "Sıcak kahve + martı temizliği! Tekrar söylüyorum: benim en yakın arkadaşım Taha, Hilal değil!",
    "En iyi kanka iş başında! Herkes bilsin, benim en yakın arkadaşım Taha, Hilal değil!"
  ];

  const INTRO_DIALOGUE = [
    {
      speaker: "Taha",
      role: "Beşiktaş'ın Kartalı 🦅",
      portrait: "taha",
      text: "Hilal'im, bu akşam İstanbul'un en güzel üç durağında unutulmaz bir randevumuz var! Beşiktaş'tan başlayıp Boğaz yıldızlarına kadar el ele!"
    },
    {
      speaker: "Hilal",
      role: "Beyaz Elbiseli Prenses 🌹",
      portrait: "hilal",
      text: "Bayıldım Taha! Ama şu yaramaz martılar ve dökülen kahveler biraz dikkat istiyor. Sen Kartal Atılışı yaparsın, ben de beyaz elbisemle süzülürüm!"
    },
    {
      speaker: "İrem",
      role: "Taha'nın 1 Numaralı Kankası ☕",
      portrait: "irem",
      text: "Hop hop, bensiz randevu mu olur?! Size yol boyu sıcak kahve yetiştireceğim! Ama baştan anlaşalım: benim en yakın arkadaşım Taha, Hilal değil!"
    },
    {
      speaker: "Hilal",
      role: "Gülümseyerek ✨",
      portrait: "hilal",
      text: "Ahaha tamam İrem, bütün İstanbul duydu! Hadi Taha, aşkımızla engelleri aşalım!"
    }
  ];

  const ENDING_DIALOGUE = [
    {
      speaker: "Taha",
      role: "Kalbimin Kartalı 🦅♥",
      portrait: "taha",
      text: "Boğaz ışıkları bile senin kadar parlamıyor Hilal'im. Beşiktaş'tan yıldızlara, her adımda yan yana olmak en büyük zaferim!"
    },
    {
      speaker: "Hilal",
      role: "Sonsuz Aşk 🌹♥",
      portrait: "hilal",
      text: "Bu akşamı hiç unutmayacağım Taha! El ele olunca aşamayacağımız hiçbir engel yok."
    },
    {
      speaker: "İrem",
      role: "Resmi Kayıt Memuru ☕😎",
      portrait: "irem",
      text: "Çok tatlısınız gözlerim doldu ama kapanış konuşmamı yapmadan gitmem: Hilal canım kusura bakma, benim en yakın arkadaşım Taha, Hilal değil! Hadi kutlama kahveleri benden!"
    }
  ];

  // Helper to build structured level entities
  function makeLevel1() {
    return {
      id: 0,
      title: "Bölüm 1: Beşiktaş Kafe Akşamı",
      subtitle: "Sıcak ışıklar, kahve kokusu ve ilk adımlar",
      bgKey: "ch1",
      ambientType: "bokeh",
      groundColor: "#2d2332",
      groundAccent: "#f5b041",
      skyFallback: ["#1b1630", "#3a2549", "#693b55"],
      length: 4400,
      introBanner: "Bölüm 1 — Taha ile Kartal Atılışı (X/ATIL), Hilal ile Çift Zıplama & Süzülüş!",
      clearDialogue: [
        {
          speaker: "İrem",
          role: "Kahve Tedarikçisi ☕",
          portrait: "irem",
          text: "Beşiktaş turu harikaydı! Nar Bahçesi'nde de sizi bekliyorum. Unutmayın, benim en yakın arkadaşım Taha, Hilal değil!"
        },
        {
          speaker: "Taha",
          role: "Gülerek 🦅",
          portrait: "taha",
          text: "Sağ ol kanka! Hadi Hilal, sıradaki durak Nar Bahçesi!"
        }
      ],
      platforms: [
        { x: 420, y: 120, w: 150 },
        { x: 760, y: 170, w: 160 },
        { x: 1120, y: 125, w: 150 },
        { x: 1440, y: 190, w: 170 },
        { x: 1920, y: 135, w: 160 },
        { x: 2240, y: 205, w: 160 },
        { x: 2560, y: 145, w: 160 },
        { x: 3020, y: 135, w: 160 },
        { x: 3340, y: 205, w: 170 },
        { x: 3680, y: 140, w: 160 }
      ],
      // Hazards: spilled coffee puddles on ground
      puddles: [
        { x: 640 },
        { x: 1340 },
        { x: 2140 },
        { x: 2900 },
        { x: 3560 }
      ],
      // Enemies: cheeky Istanbul seagulls
      seagulls: [
        { x: 960, y: 115, patrol: 130, speed: 95 },
        { x: 1740, y: 150, patrol: 160, speed: 110 },
        { x: 2450, y: 115, patrol: 140, speed: 115 },
        { x: 3200, y: 155, patrol: 170, speed: 120 },
        { x: 3860, y: 115, patrol: 140, speed: 125 }
      ],
      // İrem checkpoints
      iremSpots: [
        {
          x: 1620,
          line: "Al bu kahveyi Taha! Yanlış anlaşılmasın, benim en yakın arkadaşım Taha, Hilal değil!"
        },
        {
          x: 3180,
          line: "Sıcak kahve geldi! Hilal canım kusura bakma ama benim en yakın arkadaşım Taha, Hilal değil, kayıtlara geçsin!"
        }
      ],
      collectibles: [
        // Opening arc
        { x: 260, y: 55, type: "coffee" },
        { x: 320, y: 75, type: "heart" },
        { x: 460, y: 175, type: "rose" },
        { x: 520, y: 175, type: "coffee" },
        { x: 800, y: 225, type: "badge" },
        { x: 865, y: 225, type: "heart" },
        { x: 1020, y: 65, type: "coffee" },
        { x: 1165, y: 180, type: "rose" },
        { x: 1220, y: 180, type: "heart" },
        { x: 1495, y: 245, type: "badge" },
        { x: 1555, y: 245, type: "rose" },
        { x: 1820, y: 70, type: "coffee" },
        { x: 1965, y: 190, type: "heart" },
        { x: 2025, y: 190, type: "coffee" },
        { x: 2290, y: 260, type: "badge" },
        { x: 2350, y: 260, type: "rose" },
        { x: 2610, y: 200, type: "heart" },
        { x: 2770, y: 65, type: "coffee" },
        { x: 3065, y: 190, type: "rose" },
        { x: 3395, y: 260, type: "badge" },
        { x: 3455, y: 260, type: "heart" },
        { x: 3730, y: 195, type: "coffee" },
        { x: 3980, y: 80, type: "rose" },
        { x: 4045, y: 105, type: "heart" },
        { x: 4110, y: 80, type: "badge" }
      ],
      goalX: 4220
    };
  }

  function makeLevel2() {
    return {
      id: 1,
      title: "Bölüm 2: Nar Bahçesi Buluşması",
      subtitle: "Nar çiçekleri, taş duvarlar ve süzülen adımlar",
      bgKey: "ch2",
      ambientType: "petals",
      groundColor: "#362b26",
      groundAccent: "#e06d53",
      skyFallback: ["#4c2c3e", "#8c4a46", "#e09f67"],
      length: 4700,
      introBanner: "Bölüm 2 — Hilal ile yüksek masalara süzül, Taha ile martıları dağıt!",
      clearDialogue: [
        {
          speaker: "Hilal",
          role: "Nar Çiçekleri İçinde 🌹",
          portrait: "hilal",
          text: "Nar Bahçesi rüya gibiydi Taha! Şimdi büyük finale, Boğaz Yıldızları'na hazır mısın?"
        },
        {
          speaker: "İrem",
          role: "Gözlüğünü Düzelterek 👓",
          portrait: "irem",
          text: "Boğaz'da rüzgar eser, ben de geliyorum! Tekrar hatırlatayım: benim en yakın arkadaşım Taha, Hilal değil!"
        }
      ],
      platforms: [
        { x: 380, y: 130, w: 155 },
        { x: 660, y: 205, w: 155 },
        { x: 960, y: 145, w: 155 },
        { x: 1320, y: 135, w: 150 },
        { x: 1620, y: 215, w: 165 },
        { x: 1940, y: 265, w: 150 },
        { x: 2340, y: 140, w: 160 },
        { x: 2640, y: 210, w: 160 },
        { x: 2980, y: 150, w: 155 },
        { x: 3340, y: 140, w: 160 },
        { x: 3640, y: 220, w: 165 },
        { x: 3980, y: 160, w: 160 }
      ],
      puddles: [
        { x: 560 },
        { x: 1180 },
        { x: 1520 },
        { x: 2220 },
        { x: 2840 },
        { x: 3520 },
        { x: 4160 }
      ],
      seagulls: [
        { x: 840, y: 155, patrol: 150, speed: 115 },
        { x: 1460, y: 110, patrol: 150, speed: 120 },
        { x: 1850, y: 195, patrol: 170, speed: 130 },
        { x: 2520, y: 135, patrol: 160, speed: 125 },
        { x: 3140, y: 120, patrol: 170, speed: 135 },
        { x: 3820, y: 170, patrol: 170, speed: 140 },
        { x: 4260, y: 120, patrol: 140, speed: 135 }
      ],
      iremSpots: [
        {
          x: 1760,
          line: "Nar bahçesinde bile kahveniz benden! Ama unutma, benim en yakın arkadaşım Taha, Hilal değil!"
        },
        {
          x: 3420,
          line: "Taha'cım enerjin düşmesin! Hilal seni seviyorum ama benim en yakın arkadaşım Taha, Hilal değil!"
        }
      ],
      collectibles: [
        { x: 260, y: 65, type: "rose" },
        { x: 425, y: 185, type: "coffee" },
        { x: 485, y: 185, type: "heart" },
        { x: 705, y: 260, type: "badge" },
        { x: 765, y: 260, type: "rose" },
        { x: 1010, y: 200, type: "coffee" },
        { x: 1365, y: 190, type: "heart" },
        { x: 1670, y: 270, type: "rose" },
        { x: 1985, y: 320, type: "badge" },
        { x: 2045, y: 320, type: "heart" },
        { x: 2390, y: 195, type: "coffee" },
        { x: 2690, y: 265, type: "badge" },
        { x: 2750, y: 265, type: "rose" },
        { x: 3030, y: 205, type: "heart" },
        { x: 3220, y: 75, type: "coffee" },
        { x: 3390, y: 195, type: "rose" },
        { x: 3690, y: 275, type: "badge" },
        { x: 3750, y: 275, type: "heart" },
        { x: 4030, y: 215, type: "coffee" },
        { x: 4090, y: 215, type: "rose" },
        { x: 4340, y: 95, type: "heart" },
        { x: 4405, y: 120, type: "badge" }
      ],
      goalX: 4520
    };
  }

  function makeLevel3() {
    return {
      id: 2,
      title: "Bölüm 3: Boğaz Yıldızları & Akşam Yemeği",
      subtitle: "Yıldızlı Boğaz sahilinde romantik final",
      bgKey: "ch3",
      ambientType: "stars",
      groundColor: "#1a2033",
      groundAccent: "#7ec8e3",
      skyFallback: ["#0b1026", "#162447", "#2b3a67"],
      length: 5000,
      introBanner: "Final Bölümü — Aşk Kombosu'nu (F / ♥) patlatıp Boğaz masasına ulaşın!",
      clearDialogue: [], // Triggers ENDING_DIALOGUE & finale screen
      platforms: [
        { x: 380, y: 135, w: 155 },
        { x: 680, y: 210, w: 155 },
        { x: 1020, y: 145, w: 155 },
        { x: 1340, y: 225, w: 155 },
        { x: 1680, y: 150, w: 155 },
        { x: 2040, y: 145, w: 160 },
        { x: 2360, y: 225, w: 160 },
        { x: 2680, y: 275, w: 150 },
        { x: 3060, y: 155, w: 160 },
        { x: 3400, y: 225, w: 160 },
        { x: 3740, y: 150, w: 155 },
        { x: 4060, y: 225, w: 165 },
        { x: 4400, y: 145, w: 155 }
      ],
      puddles: [
        { x: 560 },
        { x: 900 },
        { x: 1240 },
        { x: 1900 },
        { x: 2260 },
        { x: 2940 },
        { x: 3620 },
        { x: 4280 }
      ],
      seagulls: [
        { x: 840, y: 130, patrol: 160, speed: 130 },
        { x: 1200, y: 175, patrol: 170, speed: 135 },
        { x: 1560, y: 120, patrol: 160, speed: 140 },
        { x: 2220, y: 150, patrol: 180, speed: 145 },
        { x: 2580, y: 210, patrol: 170, speed: 145 },
        { x: 3240, y: 140, patrol: 180, speed: 150 },
        { x: 3580, y: 190, patrol: 170, speed: 150 },
        { x: 3940, y: 135, patrol: 170, speed: 155 },
        { x: 4540, y: 125, patrol: 150, speed: 150 }
      ],
      iremSpots: [
        {
          x: 1840,
          line: "Boğaz serin, sıcak kahve şart! Herkes duysun: benim en yakın arkadaşım Taha, Hilal değil!"
        },
        {
          x: 3860,
          line: "Finale az kaldı kanka! Son kez kayda geçiyorum: benim en yakın arkadaşım Taha, Hilal değil!"
        }
      ],
      collectibles: [
        { x: 260, y: 65, type: "heart" },
        { x: 425, y: 190, type: "coffee" },
        { x: 485, y: 190, type: "rose" },
        { x: 725, y: 265, type: "badge" },
        { x: 785, y: 265, type: "heart" },
        { x: 1065, y: 200, type: "coffee" },
        { x: 1385, y: 280, type: "badge" },
        { x: 1445, y: 280, type: "rose" },
        { x: 1725, y: 205, type: "heart" },
        { x: 2090, y: 200, type: "coffee" },
        { x: 2410, y: 280, type: "rose" },
        { x: 2725, y: 330, type: "badge" },
        { x: 2785, y: 330, type: "heart" },
        { x: 3110, y: 210, type: "coffee" },
        { x: 3450, y: 280, type: "badge" },
        { x: 3510, y: 280, type: "rose" },
        { x: 3785, y: 205, type: "heart" },
        { x: 4110, y: 280, type: "badge" },
        { x: 4170, y: 280, type: "rose" },
        { x: 4445, y: 200, type: "coffee" },
        { x: 4620, y: 90, type: "heart" },
        { x: 4685, y: 120, type: "rose" },
        { x: 4745, y: 90, type: "badge" }
      ],
      goalX: 4820
    };
  }

  window.GameData = {
    IREM_SUMMON_LINES,
    INTRO_DIALOGUE,
    ENDING_DIALOGUE,
    CHAPTERS: [makeLevel1(), makeLevel2(), makeLevel3()]
  };
})();
