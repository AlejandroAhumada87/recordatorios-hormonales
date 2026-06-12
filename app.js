// App State Management
let state = {
  // Current date (real today or simulated date)
  currentDate: new Date(),
  isSimulated: false,
  
  // Tab management
  activeTab: 'tab-hoy',
  
  // Calendar current displayed month/year
  calendarYear: 2026,
  calendarMonth: 5, // June (0-indexed)
  calendarSelectedDate: null,
  
  // LocalStorage data
  history: {}, // Format: { "YYYY-MM-DD": { medId: true/false } }
  hidroferolPillsLeft: 5, // Default is 5 left (since 1st pill was taken on June 7)
  whatsappEnabled: false,
  whatsappPhone: '',

  // Alarm settings
  alarmSoundEnabled: true,
  alarmSnoozeMinutes: 5,
  alarmTimes: {
    morning: '10:30',
    lunch: '14:00',
    night: '22:00'
  },
  snoozedUntil: {
    morning: 0,
    lunch: 0,
    night: 0
  },
  activeAlarmGroup: null
};

// Initial Setup
const HIDROFEROL_START_DATE = new Date(2026, 5, 7); // June 7, 2026
const PROGESTAGENO_START_DATE = new Date(2026, 6, 1); // July 1, 2026

// DOM Elements
const dateDisplay = document.getElementById('current-date-display');
const progressRing = document.getElementById('progress-ring-circle');
const progressPercentage = document.getElementById('progress-percentage');
const progressSummary = document.getElementById('progress-summary');
const simulatedDateAlert = document.getElementById('simulated-date-alert');
const resetSimulatedDateBtn = document.getElementById('reset-simulated-date-btn');
const tabPanes = document.querySelectorAll('.tab-pane');
const navButtons = document.querySelectorAll('.nav-btn');

// Config DOM Elements
const pillCounterText = document.getElementById('hidroferol-pill-counter');
const pillPercentText = document.getElementById('hidroferol-pill-percent');
const progressFill = document.getElementById('hidroferol-progress-fill');
const nextDoseDateText = document.getElementById('hidroferol-next-date');
const mutatedMessage = document.getElementById('hidroferol-mutated-message');
const btnRefillHidroferol = document.getElementById('btn-refill-hidroferol');
const whatsappToggle = document.getElementById('whatsapp-reminders-toggle');
const whatsappSettingsDetail = document.getElementById('whatsapp-settings-detail');
const whatsappPhoneInput = document.getElementById('whatsapp-phone');
const btnTestNotification = document.getElementById('btn-test-notification');
const btnClearData = document.getElementById('btn-clear-data');

// Simulator DOM Elements
const simulatorDateInput = document.getElementById('simulator-date-input');
const quickDateButtons = document.querySelectorAll('.btn-quick-date');

// Congratulations Overlay DOM Elements
const congratsOverlay = document.getElementById('congratulations-overlay');
const congratsMessage = document.getElementById('congrats-message');

// Calendar DOM Elements
const calendarGrid = document.getElementById('calendar-grid');
const calendarMonthYear = document.getElementById('calendar-month-year');
const prevMonthBtn = document.getElementById('prev-month-btn');
const nextMonthBtn = document.getElementById('next-month-btn');
const selectedDayTitle = document.getElementById('selected-day-title');
const selectedDayMeds = document.getElementById('selected-day-meds');

// Initialize App
function initApp() {
  loadLocalStorage();
  setupEventListeners();
  
  // Set initial simulated input value
  syncSimulatorInputValues();
  
  updateDateDisplay();
  renderHoyTab();
  updateProgressRing();
  renderCalendar();
  updateConfigTabUI();
  
  // Setup service worker registration
  registerServiceWorker();
  
  // Start check loop for reminders
  startReminderCheckLoop();
}

// Load Data from LocalStorage
function loadLocalStorage() {
  const savedHistory = localStorage.getItem('magdalena_med_history');
  if (savedHistory) {
    state.history = JSON.parse(savedHistory);
  }
  
  const savedPillsLeft = localStorage.getItem('hidroferol_pills_left');
  if (savedPillsLeft !== null) {
    state.hidroferolPillsLeft = parseInt(savedPillsLeft, 10);
  } else {
    // If no data, set default: 5 pills left (assuming 1st pill was taken on June 7, 2026)
    state.hidroferolPillsLeft = 5;
    localStorage.setItem('hidroferol_pills_left', '5');
  }
  
  const savedWhatsappEnabled = localStorage.getItem('whatsapp_enabled');
  if (savedWhatsappEnabled !== null) {
    state.whatsappEnabled = savedWhatsappEnabled === 'true';
    whatsappToggle.checked = state.whatsappEnabled;
    if (state.whatsappEnabled) {
      whatsappSettingsDetail.classList.remove('hidden');
    }
  }
  
  const savedWhatsappPhone = localStorage.getItem('whatsapp_phone');
  if (savedWhatsappPhone) {
    state.whatsappPhone = savedWhatsappPhone;
    whatsappPhoneInput.value = savedWhatsappPhone;
  }
  
  // Load Alarm settings
  const savedAlarmSound = localStorage.getItem('alarm_sound_enabled');
  if (savedAlarmSound !== null) {
    state.alarmSoundEnabled = savedAlarmSound === 'true';
  }
  document.getElementById('alarm-sound-toggle').checked = state.alarmSoundEnabled;
  
  const savedSnooze = localStorage.getItem('alarm_snooze_minutes');
  if (savedSnooze !== null) {
    state.alarmSnoozeMinutes = parseInt(savedSnooze, 10);
  }
  document.getElementById('alarm-snooze-select').value = state.alarmSnoozeMinutes;
  
  const savedMorning = localStorage.getItem('alarm_time_morning');
  if (savedMorning) {
    state.alarmTimes.morning = savedMorning;
  }
  document.getElementById('time-morning').value = state.alarmTimes.morning;
  
  const savedLunch = localStorage.getItem('alarm_time_lunch');
  if (savedLunch) {
    state.alarmTimes.lunch = savedLunch;
  }
  document.getElementById('time-lunch').value = state.alarmTimes.lunch;
  
  const savedNight = localStorage.getItem('alarm_time_night');
  if (savedNight) {
    state.alarmTimes.night = savedNight;
  }
  document.getElementById('time-night').value = state.alarmTimes.night;

  // Check virtual date from sessionStorage (so it persists on refresh but not browser close)
  const savedVirtualDate = sessionStorage.getItem('virtual_date');
  if (savedVirtualDate) {
    state.currentDate = new Date(savedVirtualDate);
    state.isSimulated = true;
    simulatedDateAlert.classList.remove('hidden');
  }
}

// Save Data to LocalStorage
function saveHistory() {
  localStorage.setItem('magdalena_med_history', JSON.stringify(state.history));
}

// setup Event Listeners
function setupEventListeners() {
  // Navigation Tabs switching
  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');
      
      // Update Active Navigation Button CSS
      navButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Update Active Tab Content pane
      tabPanes.forEach(pane => pane.classList.remove('active'));
      document.getElementById(targetTab).classList.add('active');
      
      state.activeTab = targetTab;
      
      // Refresh views if switching tabs
      if (targetTab === 'tab-hoy') {
        renderHoyTab();
        updateProgressRing();
      } else if (targetTab === 'tab-calendario') {
        renderCalendar();
      } else if (targetTab === 'tab-configuracion') {
        updateConfigTabUI();
      }
    });
  });

  // Simulator Date Input
  simulatorDateInput.addEventListener('change', (e) => {
    if (e.target.value) {
      setVirtualDate(new Date(e.target.value + 'T00:00:00'));
    }
  });

  // Simulator Quick Date Buttons
  quickDateButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const dateStr = btn.getAttribute('data-date');
      setVirtualDate(new Date(dateStr + 'T00:00:00'));
    });
  });

  // Reset Simulated Date
  resetSimulatedDateBtn.addEventListener('click', () => {
    sessionStorage.removeItem('virtual_date');
    state.currentDate = new Date();
    state.isSimulated = false;
    simulatedDateAlert.classList.add('hidden');
    
    // Update inputs
    syncSimulatorInputValues();
    
    updateDateDisplay();
    renderHoyTab();
    updateProgressRing();
    renderCalendar();
    updateConfigTabUI();
  });

  // Refill Hidroferol
  btnRefillHidroferol.addEventListener('click', () => {
    state.hidroferolPillsLeft = 6;
    localStorage.setItem('hidroferol_pills_left', '6');
    updateConfigTabUI();
    renderHoyTab();
    updateProgressRing();
    showToastNotification('¡Caja recargada!', 'Has iniciado una nueva caja de 6 pastillas.');
  });

  // WhatsApp Toggle setting
  whatsappToggle.addEventListener('change', (e) => {
    state.whatsappEnabled = e.target.checked;
    localStorage.setItem('whatsapp_enabled', state.whatsappEnabled ? 'true' : 'false');
    
    if (state.whatsappEnabled) {
      whatsappSettingsDetail.classList.remove('hidden');
      // Request notifications permission
      if (Notification.permission !== 'granted') {
        Notification.requestPermission().then(permission => {
          if (permission !== 'granted') {
            state.whatsappEnabled = false;
            whatsappToggle.checked = false;
            localStorage.setItem('whatsapp_enabled', 'false');
            whatsappSettingsDetail.classList.add('hidden');
            alert('Necesitas activar los permisos de notificaciones para usar esta opción.');
          }
        });
      }
    } else {
      whatsappSettingsDetail.classList.add('hidden');
    }
  });

  // WhatsApp Phone Input change
  whatsappPhoneInput.addEventListener('input', (e) => {
    state.whatsappPhone = e.target.value.trim();
    localStorage.setItem('whatsapp_phone', state.whatsappPhone);
  });

  // Test notification button
  btnTestNotification.addEventListener('click', () => {
    triggerTestNotification();
  });

  // Alarm sound toggle
  document.getElementById('alarm-sound-toggle').addEventListener('change', (e) => {
    state.alarmSoundEnabled = e.target.checked;
    localStorage.setItem('alarm_sound_enabled', state.alarmSoundEnabled ? 'true' : 'false');
    if (state.alarmSoundEnabled && Notification.permission !== 'granted') {
      Notification.requestPermission();
    }
  });

  // Alarm snooze select
  document.getElementById('alarm-snooze-select').addEventListener('change', (e) => {
    state.alarmSnoozeMinutes = parseInt(e.target.value, 10);
    localStorage.setItem('alarm_snooze_minutes', state.alarmSnoozeMinutes.toString());
  });

  // Alarm times inputs
  document.getElementById('time-morning').addEventListener('change', (e) => {
    if (e.target.value) {
      state.alarmTimes.morning = e.target.value;
      localStorage.setItem('alarm_time_morning', state.alarmTimes.morning);
    }
  });
  document.getElementById('time-lunch').addEventListener('change', (e) => {
    if (e.target.value) {
      state.alarmTimes.lunch = e.target.value;
      localStorage.setItem('alarm_time_lunch', state.alarmTimes.lunch);
    }
  });
  document.getElementById('time-night').addEventListener('change', (e) => {
    if (e.target.value) {
      state.alarmTimes.night = e.target.value;
      localStorage.setItem('alarm_time_night', state.alarmTimes.night);
    }
  });

  // Test sound button
  document.getElementById('btn-test-chime').addEventListener('click', () => {
    playTibetanBowlChime();
  });

  // Simulator Time Input
  document.getElementById('simulator-time-input').addEventListener('change', (e) => {
    if (e.target.value) {
      setVirtualTime(e.target.value);
    }
  });

  // Alarm overlay buttons
  document.getElementById('btn-alarm-take-all').addEventListener('click', () => {
    dismissAlarmAndTakeAll();
  });

  document.getElementById('btn-alarm-snooze').addEventListener('click', () => {
    snoozeActiveAlarm();
  });

  // Reset all data button
  btnClearData.addEventListener('click', () => {
    if (confirm('¿Estás segura de que quieres borrar todo el historial? Esto no se puede deshacer.')) {
      localStorage.clear();
      sessionStorage.clear();
      state.history = {};
      state.hidroferolPillsLeft = 5;
      state.whatsappEnabled = false;
      state.whatsappPhone = '';
      state.alarmSoundEnabled = true;
      state.alarmSnoozeMinutes = 5;
      state.alarmTimes = { morning: '10:30', lunch: '14:00', night: '22:00' };
      state.snoozedUntil = { morning: 0, lunch: 0, night: 0 };
      state.activeAlarmGroup = null;
      state.currentDate = new Date();
      state.isSimulated = false;
      
      whatsappToggle.checked = false;
      whatsappPhoneInput.value = '';
      whatsappSettingsDetail.classList.add('hidden');
      simulatedDateAlert.classList.add('hidden');
      
      document.getElementById('alarm-sound-toggle').checked = true;
      document.getElementById('alarm-snooze-select').value = 5;
      document.getElementById('time-morning').value = '10:30';
      document.getElementById('time-lunch').value = '14:00';
      document.getElementById('time-night').value = '22:00';
      
      syncSimulatorInputValues();
      
      initApp();
      showToastNotification('Datos restablecidos', 'La aplicación ha vuelto a su estado original.');
    }
  });

  // Calendar prev/next buttons
  prevMonthBtn.addEventListener('click', () => {
    state.calendarMonth--;
    if (state.calendarMonth < 0) {
      state.calendarMonth = 11;
      state.calendarYear--;
    }
    renderCalendar();
  });

  nextMonthBtn.addEventListener('click', () => {
    state.calendarMonth++;
    if (state.calendarMonth > 11) {
      state.calendarMonth = 0;
      state.calendarYear++;
    }
    renderCalendar();
  });

  // Click on congrats overlay hides it
  congratsOverlay.addEventListener('click', () => {
    congratsOverlay.classList.add('hidden');
  });
}

// Set Virtual Date for testing
function setVirtualDate(newDate) {
  const timeVal = document.getElementById('simulator-time-input').value || '10:29';
  const [hours, minutes] = timeVal.split(':').map(Number);
  newDate.setHours(hours, minutes, 0, 0);
  
  state.currentDate = newDate;
  state.isSimulated = true;
  sessionStorage.setItem('virtual_date', newDate.toISOString());
  simulatedDateAlert.classList.remove('hidden');
  
  syncSimulatorInputValues();
  
  // Re-render
  updateDateDisplay();
  renderHoyTab();
  updateProgressRing();
  renderCalendar();
  updateConfigTabUI();
}

function setVirtualTime(timeStr) {
  const [hours, minutes] = timeStr.split(':').map(Number);
  const newDate = new Date(state.currentDate);
  newDate.setHours(hours, minutes, 0, 0);
  
  state.currentDate = newDate;
  state.isSimulated = true;
  sessionStorage.setItem('virtual_date', newDate.toISOString());
  simulatedDateAlert.classList.remove('hidden');
  
  syncSimulatorInputValues();
  
  // Check alarms immediately when time changes
  checkAlarms(true);
  
  updateDateDisplay();
  renderHoyTab();
  updateProgressRing();
  renderCalendar();
  updateConfigTabUI();
}

function syncSimulatorInputValues() {
  const dInput = document.getElementById('simulator-date-input');
  const tInput = document.getElementById('simulator-time-input');
  if (dInput) dInput.value = formatDateToISO(state.currentDate);
  if (tInput) {
    const h = String(state.currentDate.getHours()).padStart(2, '0');
    const m = String(state.currentDate.getMinutes()).padStart(2, '0');
    tInput.value = `${h}:${m}`;
  }
}

// Format date to ISO YYYY-MM-DD
function formatDateToISO(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Readable Date Display
function updateDateDisplay() {
  const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  let dateText = state.currentDate.toLocaleDateString('es-ES', options);
  // Capitalize first letter
  dateText = dateText.charAt(0).toUpperCase() + dateText.slice(1);
  dateDisplay.textContent = dateText;
}

// GET MEDICATIONS MATRIX FOR SPECIFIC DATE
function getMedsForDate(date) {
  const dateStr = formatDateToISO(date);
  
  // Base daily medications
  const meds = [
    {
      id: 'lenzetto',
      name: 'LENZETTO 🌸',
      details: '1 puff en el antebrazo.',
      timeGroup: 'morning',
      timeText: '10:30 AM',
      icon: '💨'
    },
    {
      id: 'probioticos',
      name: 'Probióticos 🥛',
      details: 'Tomar con el desayuno.',
      timeGroup: 'morning',
      timeText: 'Desayuno',
      icon: '🦠'
    },
    {
      id: 'b12',
      name: 'Vitamina B12 💊',
      details: 'Tomar con el desayuno.',
      timeGroup: 'morning',
      timeText: 'Desayuno',
      icon: '🔴'
    },
    {
      id: 'omega3',
      name: 'Omega 3 🐟',
      details: 'Tomar con el desayuno.',
      timeGroup: 'morning',
      timeText: 'Desayuno',
      icon: '💧'
    },
    {
      id: 'vitamina_c',
      name: 'Vitamina C 🍊',
      details: 'Tomar con el almuerzo.',
      timeGroup: 'lunch',
      timeText: 'Almuerzo',
      icon: '☀️'
    },
    {
      id: 'vitamina_e',
      name: 'Vitamina E 🥜',
      details: 'Tomar con el almuerzo.',
      timeGroup: 'lunch',
      timeText: 'Almuerzo',
      icon: '🌰'
    },
    {
      id: 'magnesio',
      name: 'Magnesio 🧘',
      details: 'Tomar en la noche.',
      timeGroup: 'night',
      timeText: 'Noche',
      icon: '🌙'
    }
  ];

  // 1. Progestágeno Logic
  // Solo los primeros 12 días de cada mes. Inicia estrictamente el 1 de Julio de 2026.
  const isAfterProgestagenoStart = date >= PROGESTAGENO_START_DATE;
  const dayOfMonth = date.getDate();
  const isProgestagenoActiveDay = dayOfMonth >= 1 && dayOfMonth <= 12;
  
  if (isAfterProgestagenoStart && isProgestagenoActiveDay) {
    meds.push({
      id: 'progestageno',
      name: 'PROGESTÁGENO 🌸',
      details: 'Tomar en la noche.',
      timeGroup: 'night',
      timeText: 'Noche',
      icon: '🌸'
    });
  }

  // 2. Hidroferol & Vitamina D normal logic
  if (state.hidroferolPillsLeft > 0) {
    // Show Hidroferol on bi-weekly dates starting June 7, 2026
    if (isHidroferolDay(date)) {
      meds.push({
        id: 'hidroferol',
        name: 'HIDROFEROL 💊',
        details: '1 pastilla cada 2 semanas.',
        timeGroup: 'morning',
        timeText: 'Mañana',
        icon: '☀️'
      });
    }
  } else {
    // Box empty: Mutate to "Vitamina D normal" daily in the morning
    meds.push({
      id: 'vitamina_d',
      name: 'Vitamina D normal ☀️',
      details: '1 pastilla diaria en la mañana.',
      timeGroup: 'morning',
      timeText: 'Desayuno',
      icon: '💛'
    });
  }

  // Sort by timeGroup or maintain original list logic
  return meds;
}

// Helper: Check if a date is a scheduled Hidroferol Day (every 14 days starting June 7, 2026)
function isHidroferolDay(date) {
  // Clear times to compare only dates
  const dStart = new Date(HIDROFEROL_START_DATE.getFullYear(), HIDROFEROL_START_DATE.getMonth(), HIDROFEROL_START_DATE.getDate());
  const dCurrent = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  
  const diffTime = dCurrent - dStart;
  if (diffTime < 0) return false; // Before start date
  
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  return diffDays % 14 === 0;
}

// RENDER HOY TAB CONTENT
function renderHoyTab() {
  const dateStr = formatDateToISO(state.currentDate);
  const meds = getMedsForDate(state.currentDate);
  
  const listMorning = document.getElementById('list-morning');
  const listLunch = document.getElementById('list-lunch');
  const listNight = document.getElementById('list-night');
  
  // Clear lists
  listMorning.innerHTML = '';
  listLunch.innerHTML = '';
  listNight.innerHTML = '';
  
  let morningCount = 0;
  let lunchCount = 0;
  let nightCount = 0;

  // Render cards
  meds.forEach(med => {
    const isTaken = state.history[dateStr] && state.history[dateStr][med.id] === true;
    const cardHTML = createMedCardHTML(med, isTaken);
    
    if (med.timeGroup === 'morning') {
      listMorning.appendChild(cardHTML);
      morningCount++;
    } else if (med.timeGroup === 'lunch') {
      listLunch.appendChild(cardHTML);
      lunchCount++;
    } else if (med.timeGroup === 'night') {
      listNight.appendChild(cardHTML);
      nightCount++;
    }
  });

  // Toggle sections visibility if empty (e.g. no meds in night)
  document.getElementById('group-morning').style.display = morningCount > 0 ? 'block' : 'none';
  document.getElementById('group-lunch').style.display = lunchCount > 0 ? 'block' : 'none';
  document.getElementById('group-night').style.display = nightCount > 0 ? 'block' : 'none';
}

// Create a DOM Element for Medication Card
function createMedCardHTML(med, isTaken) {
  const card = document.createElement('div');
  card.className = `med-card ${isTaken ? 'taken' : ''}`;
  card.id = `card-${med.id}`;
  
  card.innerHTML = `
    <div class="med-info-box">
      <div class="med-icon-wrapper">
        <span>${med.icon}</span>
      </div>
      <div class="med-details">
        <span class="med-name">${med.name}</span>
        <span class="med-desc">${med.timeText} • ${med.details}</span>
      </div>
    </div>
    <button class="action-check-btn" aria-label="Marcar como tomado" data-id="${med.id}"></button>
  `;
  
  // Attach Event listener to Card & Checkbox button
  const checkBtn = card.querySelector('.action-check-btn');
  
  const toggleTaken = (e) => {
    e.stopPropagation(); // Prevent duplicate events
    toggleMedicationState(med.id);
  };
  
  checkBtn.addEventListener('click', toggleTaken);
  card.addEventListener('click', toggleTaken);
  
  return card;
}

// Toggle Medication State Taken/Pending
function toggleMedicationState(medId) {
  const dateStr = formatDateToISO(state.currentDate);
  
  if (!state.history[dateStr]) {
    state.history[dateStr] = {};
  }
  
  const currentlyTaken = state.history[dateStr][medId] === true;
  const newStatus = !currentlyTaken;
  
  state.history[dateStr][medId] = newStatus;
  saveHistory();
  
  // Lógica especial de Hidroferol
  if (medId === 'hidroferol') {
    if (newStatus === true) {
      // Marked as taken
      state.hidroferolPillsLeft = Math.max(0, state.hidroferolPillsLeft - 1);
    } else {
      // Unmarked
      state.hidroferolPillsLeft = Math.min(6, state.hidroferolPillsLeft + 1);
    }
    localStorage.setItem('hidroferol_pills_left', state.hidroferolPillsLeft.toString());
  }
  
  // Render and update UI
  renderHoyTab();
  updateProgressRing();
  
  // Check alarms immediately (to silence if all medicines of this period are taken)
  checkAlarms();
  
  // Show animation overlay if marked as taken
  if (newStatus === true) {
    showCongratsOverlay(medId);
    
    // Check if she took Lenzetto and has WhatsApp enabled to simulate reminder/message
    if (medId === 'lenzetto' && state.whatsappEnabled) {
      triggerWhatsAppWindow('Lenzetto');
    }
  }
}

// Show Congratulations Overlay with confetti feel
function showCongratsOverlay(medId) {
  const messages = [
    "¡Excelente trabajo, Magdalena! 🌟",
    "¡Muy bien hecho! Sigue así. 🌸",
    "Dosis registrada correctamente. ¡Genial! 💖",
    "¡Una menos de hoy! Lo estás haciendo fantástico. ✨"
  ];
  const randomMsg = messages[Math.floor(Math.random() * messages.length)];
  congratsMessage.textContent = randomMsg;
  
  congratsOverlay.classList.remove('hidden');
  
  // Auto-hide after 1.8 seconds
  setTimeout(() => {
    congratsOverlay.classList.add('hidden');
  }, 1800);
}

// Update Today's Progress ring indicator
function updateProgressRing() {
  const meds = getMedsForDate(state.currentDate);
  const dateStr = formatDateToISO(state.currentDate);
  
  const total = meds.length;
  let taken = 0;
  
  meds.forEach(med => {
    if (state.history[dateStr] && state.history[dateStr][med.id] === true) {
      taken++;
    }
  });
  
  progressSummary.textContent = `${taken} de ${total} completados`;
  
  // Circle path calculations
  // radius = 24. Circumference = 2 * Math.PI * r = 150.796
  const circumference = 150.796;
  const percent = total > 0 ? (taken / total) : 0;
  const offset = circumference - (percent * circumference);
  
  progressRing.style.strokeDashoffset = offset;
  progressPercentage.textContent = `${Math.round(percent * 100)}%`;
}

// RENDER CALENDAR TAB
function renderCalendar() {
  // Clear grid
  calendarGrid.innerHTML = '';
  
  const monthNames = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];
  
  calendarMonthYear.textContent = `${monthNames[state.calendarMonth]} ${state.calendarYear}`;
  
  // Get first day of month and total days
  // JS Day index 0 is Sunday, let's normalize to Monday = 0
  const firstDayIndex = new Date(state.calendarYear, state.calendarMonth, 1).getDay();
  // Monday starting index (0 = Monday, 6 = Sunday)
  const startOffset = firstDayIndex === 0 ? 6 : firstDayIndex - 1;
  
  const totalDays = new Date(state.calendarYear, state.calendarMonth + 1, 0).getDate();
  
  // Add empty spaces for offset
  for (let i = 0; i < startOffset; i++) {
    const emptyDay = document.createElement('div');
    emptyDay.className = 'calendar-day empty';
    calendarGrid.appendChild(emptyDay);
  }
  
  // Render days
  const todayISO = formatDateToISO(state.currentDate);
  
  for (let day = 1; day <= totalDays; day++) {
    const dayDate = new Date(state.calendarYear, state.calendarMonth, day);
    const dayISO = formatDateToISO(dayDate);
    
    const dayCell = document.createElement('div');
    dayCell.className = 'calendar-day';
    dayCell.textContent = day;
    
    // Check if this date has meds scheduled
    const medsForDay = getMedsForDate(dayDate);
    
    if (medsForDay.length > 0) {
      let taken = 0;
      medsForDay.forEach(m => {
        if (state.history[dayISO] && state.history[dayISO][m.id] === true) {
          taken++;
        }
      });
      
      if (taken === medsForDay.length) {
        dayCell.classList.add('taken-all');
      } else if (taken > 0) {
        dayCell.classList.add('taken-some');
      } else {
        dayCell.classList.add('taken-none');
      }
    }
    
    // Highlight selected day
    if (state.calendarSelectedDate && formatDateToISO(state.calendarSelectedDate) === dayISO) {
      dayCell.classList.add('selected');
    } else if (!state.calendarSelectedDate && todayISO === dayISO) {
      dayCell.classList.add('selected');
      state.calendarSelectedDate = dayDate;
    }
    
    // Day Click Listener
    dayCell.addEventListener('click', () => {
      // Remove selected class from others
      document.querySelectorAll('.calendar-day').forEach(cell => {
        cell.classList.remove('selected');
      });
      dayCell.classList.add('selected');
      
      state.calendarSelectedDate = dayDate;
      renderSelectedDayDetails(dayDate);
    });
    
    calendarGrid.appendChild(dayCell);
  }
  
  // Render details for initial selected day
  if (state.calendarSelectedDate) {
    renderSelectedDayDetails(state.calendarSelectedDate);
  }
}

// Render selected day's medications details list
function renderSelectedDayDetails(date) {
  const options = { weekday: 'long', day: 'numeric', month: 'long' };
  let dateText = date.toLocaleDateString('es-ES', options);
  dateText = dateText.charAt(0).toUpperCase() + dateText.slice(1);
  
  selectedDayTitle.textContent = `Tomas para el ${dateText}`;
  
  const dayISO = formatDateToISO(date);
  const meds = getMedsForDate(date);
  
  selectedDayMeds.innerHTML = '';
  
  if (meds.length === 0) {
    selectedDayMeds.innerHTML = '<p class="config-description">No hay medicamentos programados para este día.</p>';
    return;
  }
  
  meds.forEach(med => {
    const isTaken = state.history[dayISO] && state.history[dayISO][med.id] === true;
    
    const item = document.createElement('div');
    item.className = `detail-med-item ${isTaken ? 'taken' : 'pending'}`;
    
    item.innerHTML = `
      <span class="detail-med-name">${med.name}</span>
      <span class="detail-med-status">${isTaken ? '✓ Tomado' : 'Pendiente'}</span>
    `;
    
    selectedDayMeds.appendChild(item);
  });
}

// UPDATE CONFIGURATION TAB UI
function updateConfigTabUI() {
  // 1. Hidroferol Status UI
  const taken = 6 - state.hidroferolPillsLeft;
  pillCounterText.textContent = `Dosis tomadas: ${taken} de 6`;
  
  const percent = Math.round((taken / 6) * 100);
  pillPercentText.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
  
  // Calculate next Hidroferol date
  const nextDate = getNextHidroferolDate(state.currentDate);
  
  if (state.hidroferolPillsLeft > 0) {
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    let nextDateStr = nextDate.toLocaleDateString('es-ES', options);
    nextDateStr = nextDateStr.charAt(0).toUpperCase() + nextDateStr.slice(1);
    
    nextDoseDateText.textContent = nextDateStr;
    mutatedMessage.classList.add('hidden');
    nextDoseDateText.parentElement.classList.remove('hidden');
  } else {
    // Box finished
    mutatedMessage.classList.remove('hidden');
    nextDoseDateText.parentElement.classList.add('hidden');
  }
}

// Helper: Get next scheduled Hidroferol Date on or after referenceDate
function getNextHidroferolDate(refDate) {
  // Clear hours
  const start = new Date(HIDROFEROL_START_DATE.getFullYear(), HIDROFEROL_START_DATE.getMonth(), HIDROFEROL_START_DATE.getDate());
  const ref = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
  
  let diffTime = ref.getTime() - start.getTime();
  if (diffTime < 0) {
    // If ref date is before start date, next dose is start date itself
    return start;
  }
  
  const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
  const intervals = Math.ceil(diffDays / 14);
  
  const nextDose = new Date(start.getTime() + (intervals * 14 * 1000 * 60 * 60 * 24));
  return nextDose;
}

// Helper: Show standard toast/message details
function showToastNotification(title, message) {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body: message, icon: 'icons/icon-192.png' });
  } else {
    // Fallback to simple alerts or visual alerts if notifications not active
    console.log(`[Toast] ${title}: ${message}`);
  }
}

// TRIGGER WHATSAPP WINDOW WITH LINK
function triggerWhatsAppWindow(medName) {
  const text = `¡Hola! Es hora de tomar tu dosis de ${medName} 🌸`;
  const encodedText = encodeURIComponent(text);
  
  let url = `https://wa.me/?text=${encodedText}`;
  if (state.whatsappPhone) {
    // Clean phone number from non-numeric chars except +
    const cleanPhone = state.whatsappPhone.replace(/[^\d+]/g, '');
    url = `https://wa.me/${cleanPhone}?text=${encodedText}`;
  }
  
  window.open(url, '_blank');
}

// TRIGGER LOCAL NOTIFICATION WHICH OPENS WHATSAPP
function triggerLocalNotificationReminder(medName) {
  if (Notification.permission === 'granted') {
    const text = `¡Hola! Es hora de aplicar tu puff de ${medName} 🌸`;
    const encodedText = encodeURIComponent(text);
    
    let url = `https://wa.me/?text=${encodedText}`;
    if (state.whatsappPhone) {
      const cleanPhone = state.whatsappPhone.replace(/[^\d+]/g, '');
      url = `https://wa.me/${cleanPhone}?text=${encodedText}`;
    }
    
    const options = {
      body: `Pulsa aquí para registrar la toma y avisar por WhatsApp.`,
      icon: 'icons/icon-192.png',
      badge: 'icons/icon-192.png',
      tag: 'med-whatsapp-reminder',
      requireInteraction: true
    };
    
    const notification = new Notification(`Recordatorio de ${medName}`, options);
    
    notification.onclick = function(event) {
      event.preventDefault(); // prevent the browser from focusing the Notification's tab
      window.open(url, '_blank');
      notification.close();
    };
  }
}

// Button "Probar Notificación" handler
function triggerTestNotification() {
  if (Notification.permission === 'granted') {
    triggerLocalNotificationReminder('LENZETTO');
  } else {
    Notification.requestPermission().then(permission => {
      if (permission === 'granted') {
        triggerLocalNotificationReminder('LENZETTO');
      } else {
        alert('Activa los permisos de notificaciones primero.');
      }
    });
  }
}

// Web Audio API Synthesizer - Tibetan Singing Bowl Chime (Natural and non-stressful)
let audioCtx = null;
let alarmSoundInterval = null;

function initAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function playTibetanBowlChime() {
  try {
    initAudioContext();
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    
    const now = audioCtx.currentTime;
    
    // Soothing fundamental frequency: C4 (261.63 Hz) - very grounding and soft
    const fundamental = 261.63;
    
    // Partials for Tibetan Bowl resonance (non-harmonic overtones for metallic wood/bowl sound)
    const partials = [
      { f: fundamental, g: 0.4, d: 4.5 },
      { f: fundamental * 1.5, g: 0.2, d: 4.0 },  // G4
      { f: fundamental * 2.0, g: 0.15, d: 3.5 }, // C5
      { f: fundamental * 2.51, g: 0.12, d: 3.0 }, // detuned G#5
      { f: fundamental * 3.0, g: 0.08, d: 2.5 }, // G5
      { f: fundamental * 4.15, g: 0.05, d: 2.0 }  // detuned C#6
    ];
    
    // Master gain
    const masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0, now);
    masterGain.gain.linearRampToValueAtTime(0.5, now + 0.3); // Slow attack (0.3s)
    masterGain.gain.exponentialRampToValueAtTime(0.001, now + 4.5); // Slow decay
    masterGain.connect(audioCtx.destination);
    
    partials.forEach(p => {
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.f, now);
      
      // Pitch LFO for organic warmth/vibrato
      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.frequency.setValueAtTime(1.8, now); // 1.8 Hz
      lfoGain.gain.setValueAtTime(p.f * 0.004, now); // very subtle frequency sweep
      
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(p.g, now + 0.15);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + p.d);
      
      osc.connect(gainNode);
      gainNode.connect(masterGain);
      
      lfo.start(now);
      osc.start(now);
      
      osc.stop(now + p.d + 0.5);
      lfo.stop(now + p.d + 0.5);
    });
  } catch (error) {
    console.error("Error al reproducir el chime:", error);
  }
}

function startAlarmSound() {
  stopAlarmSound();
  if (!state.alarmSoundEnabled) return;
  
  // Play chime immediately
  playTibetanBowlChime();
  
  // Repeat every 4.5 seconds (sound length is 4.5s)
  alarmSoundInterval = setInterval(() => {
    playTibetanBowlChime();
  }, 4500);
}

function stopAlarmSound() {
  if (alarmSoundInterval) {
    clearInterval(alarmSoundInterval);
    alarmSoundInterval = null;
  }
}

// Alarm logic checks
function checkAlarms(forceFire = false) {
  const currentHour = state.currentDate.getHours();
  const currentMinute = state.currentDate.getMinutes();
  const currentTimeMs = state.currentDate.getTime();
  const todayISO = formatDateToISO(state.currentDate);
  
  const groups = ['morning', 'lunch', 'night'];
  let groupToAlarm = null;
  
  for (const group of groups) {
    const alarmTime = state.alarmTimes[group];
    if (!alarmTime) continue;
    
    const [alarmH, alarmM] = alarmTime.split(':').map(Number);
    const isPastAlarmTime = (currentHour > alarmH) || (currentHour === alarmH && currentMinute >= alarmM);
    
    if (isPastAlarmTime) {
      // Check if there are pending meds in this group
      const meds = getMedsForDate(state.currentDate);
      const pendingMeds = meds.filter(med => med.timeGroup === group && (!state.history[todayISO] || state.history[todayISO][med.id] !== true));
      
      if (pendingMeds.length > 0) {
        // Check if snooze is active
        const snoozedUntil = state.snoozedUntil[group] || 0;
        const isSnoozed = currentTimeMs < snoozedUntil;
        
        if (!isSnoozed || forceFire) {
          groupToAlarm = group;
          break;
        }
      }
    }
  }
  
  if (groupToAlarm) {
    triggerAlarm(groupToAlarm);
  } else {
    // Silently deactivate if currently active and resolved
    if (state.activeAlarmGroup) {
      stopAlarmSound();
      document.getElementById('alarm-overlay').classList.add('hidden');
      state.activeAlarmGroup = null;
    }
  }
}

function triggerAlarm(group) {
  if (state.activeAlarmGroup === group) {
    return; // Already actively alarm-triggering this group
  }
  
  state.activeAlarmGroup = group;
  
  const todayISO = formatDateToISO(state.currentDate);
  const meds = getMedsForDate(state.currentDate);
  const pendingMeds = meds.filter(med => med.timeGroup === group && (!state.history[todayISO] || state.history[todayISO][med.id] !== true));
  
  // Fill alarm meds list in overlay
  const alarmMedsList = document.getElementById('alarm-meds-list');
  alarmMedsList.innerHTML = '';
  
  pendingMeds.forEach(med => {
    const item = document.createElement('div');
    item.className = 'alarm-med-item';
    item.innerHTML = `
      <span class="alarm-med-icon">${med.icon}</span>
      <div class="alarm-med-details">
        <span class="alarm-med-name">${med.name}</span>
        <span class="alarm-med-time">${med.timeText} • ${med.details}</span>
      </div>
    `;
    alarmMedsList.appendChild(item);
  });
  
  // Show overlay
  document.getElementById('alarm-overlay').classList.remove('hidden');
  
  // Start sounding
  startAlarmSound();
  
  // Local notification
  triggerAlarmNotification(group, pendingMeds);
}

function triggerAlarmNotification(group, pendingMeds) {
  if (Notification.permission === 'granted') {
    const names = pendingMeds.map(m => m.name).join(', ');
    const groupNames = { morning: 'la Mañana 🌅', lunch: 'el Almuerzo ☀️', night: 'la Noche 🌙' };
    
    const options = {
      body: `Pendientes: ${names}. Toca para abrir la aplicación.`,
      icon: 'icons/icon-192.png',
      badge: 'icons/icon-192.png',
      tag: `alarm-reminder-${group}`,
      requireInteraction: true
    };
    
    const notification = new Notification(`¡Hora de medicamentos de ${groupNames[group]}!`, options);
    notification.onclick = function(event) {
      event.preventDefault();
      window.focus();
      notification.close();
    };
  }
}

function snoozeActiveAlarm() {
  const group = state.activeAlarmGroup;
  if (!group) return;
  
  stopAlarmSound();
  document.getElementById('alarm-overlay').classList.add('hidden');
  
  // Set snooze timestamp
  const snoozeTimeMs = state.currentDate.getTime() + (state.alarmSnoozeMinutes * 60 * 1000);
  state.snoozedUntil[group] = snoozeTimeMs;
  state.activeAlarmGroup = null;
  
  showToastNotification('Alarma pospuesta', `Te recordaremos nuevamente en ${state.alarmSnoozeMinutes} minutos.`);
}

function dismissAlarmAndTakeAll() {
  const group = state.activeAlarmGroup;
  if (!group) return;
  
  const todayISO = formatDateToISO(state.currentDate);
  const meds = getMedsForDate(state.currentDate);
  const pendingMeds = meds.filter(med => med.timeGroup === group && (!state.history[todayISO] || state.history[todayISO][med.id] !== true));
  
  if (!state.history[todayISO]) {
    state.history[todayISO] = {};
  }
  
  pendingMeds.forEach(med => {
    state.history[todayISO][med.id] = true;
    if (med.id === 'hidroferol') {
      state.hidroferolPillsLeft = Math.max(0, state.hidroferolPillsLeft - 1);
      localStorage.setItem('hidroferol_pills_left', state.hidroferolPillsLeft.toString());
    }
  });
  
  saveHistory();
  stopAlarmSound();
  document.getElementById('alarm-overlay').classList.add('hidden');
  state.activeAlarmGroup = null;
  
  // Refresh UI
  renderHoyTab();
  updateProgressRing();
  renderCalendar();
  updateConfigTabUI();
  
  showCongratsOverlay();
}

// Loop to check time and fire automatic reminders/alarms with virtual clock support
function startReminderCheckLoop() {
  let lastRealTime = Date.now();
  
  setInterval(() => {
    const nowReal = Date.now();
    const elapsed = nowReal - lastRealTime;
    lastRealTime = nowReal;
    
    if (state.isSimulated) {
      // Advance virtual time by elapsed real time
      state.currentDate = new Date(state.currentDate.getTime() + elapsed);
      
      const dInput = document.getElementById('simulator-date-input');
      const tInput = document.getElementById('simulator-time-input');
      if (document.activeElement !== dInput && document.activeElement !== tInput) {
        syncSimulatorInputValues();
      }
      
      updateDateDisplay();
    }
    
    // Run alarm verification
    checkAlarms();
  }, 1000); // Check every second for virtual clock precision
}

// PWA SERVICE WORKER REGISTRATION
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('service-worker.js')
        .then(reg => {
          console.log('Service Worker registrado correctamente.', reg.scope);
        })
        .catch(err => {
          console.log('Fallo al registrar el Service Worker.', err);
        });
    });
  }
}

// Start everything
initApp();
