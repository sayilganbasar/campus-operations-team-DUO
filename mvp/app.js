/**
 * Campus Operations – Ring Transit Optimization (MVP v1.1)
 * Çift Yönlü Yolcu Takip Sistemi (Simüle Edilmiş Akbil Biniş + Kapı Sensörü İniş)
 * Not: Tüm veriler eğitim amaçlı simülasyon (Demo Data) verileridir.
 */

const STORAGE_KEY = "team_duo_ring_mvp_state_v1_1";
const STEP_MINUTES = 2;

const INITIAL_STOPS = [
  {
    id: "durak-a",
    stopName: "Durak A",
    ringCode: "Ring-101 (Demo)",
    etaMinutes: 6,
    baseEta: 10,
    capacity: 40,
    passengers: 14, // %35 -> Müsait
    lastBoarded: 4,
    lastAlighted: 1,
    lastSensorNote: "Başlangıç verisi: 4 Akbil binişi, 1 sensör inişi"
  },
  {
    id: "durak-b",
    stopName: "Durak B",
    ringCode: "Ring-102 (Demo)",
    etaMinutes: 2,
    baseEta: 8,
    capacity: 40,
    passengers: 30, // %75 -> Yoğun
    lastBoarded: 8,
    lastAlighted: 2,
    lastSensorNote: "Başlangıç verisi: 8 Akbil binişi, 2 sensör inişi"
  },
  {
    id: "durak-c",
    stopName: "Durak C",
    ringCode: "Ring-103 (Demo)",
    etaMinutes: 10,
    baseEta: 12,
    capacity: 40,
    passengers: 38, // %95 -> Dolu
    lastBoarded: 11,
    lastAlighted: 0,
    lastSensorNote: "Başlangıç verisi: 11 Akbil binişi, 0 sensör inişi"
  }
];

const INITIAL_LOGS = [
  {
    type: "info",
    text: "[Sistem Hazır] Çift yönlü takip aktif: Akbil (Biniş +) ve Kapı Sensörü (İniş -) verileri senkronize edildi."
  }
];

function cloneInitialState() {
  return {
    step: 0,
    stops: INITIAL_STOPS.map((stop) => ({ ...stop })),
    logs: INITIAL_LOGS.map((item) => ({ ...item }))
  };
}

function addLog(state, text, type = "info") {
  state.logs.unshift({ type, text });
  if (state.logs.length > 5) {
    state.logs.pop();
  }
}

/**
 * Yolcu sayısı ve kapasiteye göre tutarlı doluluk durumu ve bar rengi döndürür.
 */
function getOccupancyInfo(passengers, capacity) {
  const safePassengers = Math.max(0, Math.min(passengers, capacity));
  const ratio = safePassengers / capacity;
  const percent = Math.round(ratio * 100);

  if (ratio < 0.5) {
    return {
      label: "Müsait",
      className: "status-available",
      barColor: "var(--avail-bar)",
      percent
    };
  }
  if (ratio <= 0.85) {
    return {
      label: "Yoğun",
      className: "status-busy",
      barColor: "var(--busy-bar)",
      percent
    };
  }
  return {
    label: "Dolu",
    className: "status-full",
    barColor: "var(--full-bar)",
    percent
  };
}

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return cloneInitialState();

    const parsed = JSON.parse(saved);
    if (
      typeof parsed.step === "number" &&
      Array.isArray(parsed.stops) &&
      parsed.stops.length > 0 &&
      Array.isArray(parsed.logs)
    ) {
      return parsed;
    }
  } catch (error) {
    console.warn("LocalStorage okunamadı, varsayılan simülasyon verisi kullanılıyor.", error);
  }
  return cloneInitialState();
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn("LocalStorage kaydı yapılamadı.", error);
  }
}

/**
 * Durak bazlı Akbil (+1 Biniş) ve Kapı Sensörü (-1 İniş) simülasyonu
 */
function handleSensorDelta(state, stopId, delta) {
  const stop = state.stops.find((item) => item.id === stopId);
  if (!stop) return;

  if (delta > 0) {
    if (stop.passengers >= stop.capacity) {
      addLog(
        state,
        `[Sınır Koruması] ${stop.stopName} (${stop.ringCode}) maksimum kapasitede (${stop.capacity}/${stop.capacity}). Yeni Akbil binişi engellendi.`,
        "guard"
      );
      saveState(state);
      render(state);
      return;
    }

    stop.passengers += 1;
    stop.lastBoarded = 1;
    stop.lastAlighted = 0;
    stop.lastSensorNote = "Anlık Akbil Okutma: +1 Binen / 0 İnen";
    addLog(
      state,
      `[Akbil +1] ${stop.stopName} durağında 1 yolcu bindi → Mevcut: ${stop.passengers}/${stop.capacity}.`,
      "info"
    );
  } else if (delta < 0) {
    if (stop.passengers <= 0) {
      addLog(
        state,
        `[Sınır Koruması] ${stop.stopName} (${stop.ringCode}) araçta 0 yolcu var. Negatif yolcu hatası engellendi.`,
        "guard"
      );
      saveState(state);
      render(state);
      return;
    }

    stop.passengers -= 1;
    stop.lastBoarded = 0;
    stop.lastAlighted = 1;
    stop.lastSensorNote = "Anlık Kapı Sensörü: 0 Binen / -1 İnen";
    addLog(
      state,
      `[Sensör -1] ${stop.stopName} durağında 1 yolcu indi → Mevcut: ${stop.passengers}/${stop.capacity}.`,
      "info"
    );
  }

  saveState(state);
  render(state);
}

/**
 * Hocanın belirttiği kritik senaryo:
 * Durakta kimse Akbil basmadı (0 biniş), ancak içerideki yolcuların yarısı indi.
 */
function simulateZeroBoardHalfExit(state, targetStopId = null) {
  const targets = targetStopId
    ? state.stops.filter((s) => s.id === targetStopId)
    : state.stops;

  targets.forEach((stop) => {
    if (stop.passengers === 0) {
      stop.lastBoarded = 0;
      stop.lastAlighted = 0;
      stop.lastSensorNote = "0 Binen (Akbil) / 0 İnen (Araç zaten boş)";
      addLog(
        state,
        `[Edge-Case] ${stop.stopName}: Araç zaten boş (0/${stop.capacity}), iniş gerçekleşmedi.`,
        "edge"
      );
      return;
    }

    const prevStatus = getOccupancyInfo(stop.passengers, stop.capacity).label;
    const alightedCount = Math.max(1, Math.ceil(stop.passengers / 2));
    stop.passengers = Math.max(0, stop.passengers - alightedCount);
    stop.lastBoarded = 0;
    stop.lastAlighted = alightedCount;
    stop.lastSensorNote = `Akbil: 0 Binen · Sensör: -${alightedCount} İnen (%50 Tahliye)`;

    const nextStatus = getOccupancyInfo(stop.passengers, stop.capacity).label;
    addLog(
      state,
      `[Edge-Case Çözüldü] ${stop.stopName}: 0 Akbil binişi, -${alightedCount} sensör inişi → Doluluk '${prevStatus}' durumundan '${nextStatus}' (${stop.passengers}/${stop.capacity}) durumuna güncellendi.`,
      "edge"
    );
  });

  saveState(state);
  render(state);
}

/**
 * Simülasyonu 1 adım (+2 dk) ilerletir.
 * Yolcu sayısı yalnızca araç durağa ulaştığında (ETA = 0) veya yeni sefer başladığında sensör verisiyle değişir.
 */
function advanceSimulation(state) {
  state.step += 1;

  state.stops = state.stops.map((stop, idx) => {
    let nextEta;
    let nextPassengers = stop.passengers;
    let boarded = 0;
    let alighted = 0;
    let sensorNote = stop.lastSensorNote;

    if (stop.etaMinutes === 0) {
      // Duraktaki ring ayrıldı; sıradaki örnek ring döngüsü başlar
      nextEta = stop.baseEta;
      boarded = 10 + ((state.step + idx * 3) % 12);
      alighted = 0;
      nextPassengers = Math.min(stop.capacity, boarded);
      sensorNote = `Yeni Sefer Başlangıcı: +${boarded} Akbil Binişi`;
    } else {
      nextEta = Math.max(0, stop.etaMinutes - STEP_MINUTES);

      if (nextEta === 0) {
        // Araç durağa ulaştı: Akbil (biniş) ve Kapı Sensörü (iniş) birlikte çalışır
        alighted = Math.min(stop.passengers, Math.max(2, Math.floor(stop.passengers * 0.45)));
        boarded = (state.step + idx) % 2 === 0 ? 0 : 4; // Bazı duraklarda 0 biniş senaryosu test edilir
        nextPassengers = Math.max(0, Math.min(stop.capacity, stop.passengers - alighted + boarded));
        sensorNote = `Durak Hareketi: +${boarded} Akbil / -${alighted} Sensör`;

        addLog(
          state,
          `[Adım ${state.step}] ${stop.stopName} durağına ring ulaştı: +${boarded} Akbil binişi, -${alighted} kapı sensörü inişi → ${nextPassengers}/${stop.capacity}.`,
          "info"
        );
      } else {
        // Araç duraklar arasında seyir halinde: kapılar kapalı olduğu için yolcu sayısı değişmez
        sensorNote = `Seyir Halinde (Kapılar Kapalı · Sabit: ${stop.passengers} yolcu)`;
      }
    }

    return {
      ...stop,
      etaMinutes: nextEta,
      passengers: nextPassengers,
      lastBoarded: boarded,
      lastAlighted: alighted,
      lastSensorNote: sensorNote
    };
  });

  saveState(state);
  render(state);
}

function resetSimulation() {
  localStorage.removeItem(STORAGE_KEY);
  const freshState = cloneInitialState();
  render(freshState);
  return freshState;
}

function render(state) {
  const stepEl = document.getElementById("step-count");
  const gridEl = document.getElementById("stops-grid");
  const logEl = document.getElementById("telemetry-log");

  stepEl.textContent = String(state.step);
  gridEl.innerHTML = "";

  state.stops.forEach((stop) => {
    const occupancy = getOccupancyInfo(stop.passengers, stop.capacity);
    const isArrived = stop.etaMinutes <= 0;
    const etaDisplay = isArrived ? "00 dk · DURAKTA" : `${String(stop.etaMinutes).padStart(2, "0")} dk`;

    const wrapper = document.createElement("div");
    wrapper.className = "totem-wrapper";

    wrapper.innerHTML = `
      <article class="totem-housing" aria-label="${stop.stopName} Dijital Durak Tabelası">
        <div class="totem-sign-header">
          <div class="totem-stop-title">
            <span class="led-dot" aria-hidden="true"></span>
            <h3 class="stop-name">${stop.stopName}</h3>
          </div>
          <span class="ring-badge">${stop.ringCode}</span>
        </div>

        <div class="digital-screen">
          <div class="eta-box">
            <span class="screen-label">Tahmini Varış</span>
            <span class="eta-digital ${isArrived ? "eta-arrived" : ""}">${etaDisplay}</span>
          </div>

          <div class="occupancy-box">
            <div class="occupancy-top">
              <span class="screen-label">Doluluk Durumu</span>
              <span class="occupancy-pill ${occupancy.className}">${occupancy.label}</span>
            </div>

            <div class="capacity-track" role="progressbar" aria-valuenow="${occupancy.percent}" aria-valuemin="0" aria-valuemax="100">
              <div class="capacity-fill" style="width: ${occupancy.percent}%; background-color: ${occupancy.barColor};"></div>
            </div>

            <div class="capacity-caption">
              <span>${stop.passengers} / ${stop.capacity} Yolcu</span>
              <span>Doluluk: %${occupancy.percent}</span>
            </div>
          </div>

          <div class="sensor-ticker">
            <strong>Akbil &amp; Sensör:</strong> ${stop.lastSensorNote}
          </div>
        </div>

        <div class="totem-controls">
          <button type="button" class="btn-sensor" data-action="board" data-stop="${stop.id}">
            +1 Akbil (Biniş)
          </button>
          <button type="button" class="btn-sensor" data-action="alight" data-stop="${stop.id}">
            -1 Sensör (İniş)
          </button>
          <button type="button" class="btn-sensor btn-sensor-wide" data-action="half-exit" data-stop="${stop.id}">
            Test: 0 Biniş / %50 İniş Simüle Et
          </button>
        </div>
      </article>
      <div class="totem-pole" aria-hidden="true"></div>
      <div class="totem-base" aria-hidden="true"></div>
    `;

    gridEl.appendChild(wrapper);
  });

  // Telemetri ve hata ayıklama günlüğünü çiz
  logEl.innerHTML = "";
  state.logs.forEach((entry) => {
    const li = document.createElement("li");
    if (entry.type === "guard") li.className = "log-guard";
    if (entry.type === "edge") li.className = "log-edge";
    li.textContent = entry.text;
    logEl.appendChild(li);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  let currentState = loadState();
  render(currentState);

  document.getElementById("btn-advance").addEventListener("click", () => {
    advanceSimulation(currentState);
  });

  document.getElementById("btn-half-exit").addEventListener("click", () => {
    simulateZeroBoardHalfExit(currentState, null);
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    currentState = resetSimulation();
  });

  document.getElementById("stops-grid").addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-action]");
    if (!btn) return;

    const action = btn.getAttribute("data-action");
    const stopId = btn.getAttribute("data-stop");

    if (action === "board") {
      handleSensorDelta(currentState, stopId, 1);
    } else if (action === "alight") {
      handleSensorDelta(currentState, stopId, -1);
    } else if (action === "half-exit") {
      simulateZeroBoardHalfExit(currentState, stopId);
    }
  });
});
