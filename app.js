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
  whatsappPhone: ''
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
  const formattedToday = formatDateToISO(state.currentDate);
  simulatorDateInput.value = formattedToday;
  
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
    
    // Update input
    simulatorDateInput.value = formatDateToISO(state.currentDate);
    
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

  // Reset all data button
  btnClearData.addEventListener('click', () => {
    if (confirm('¿Estás segura de que quieres borrar todo el historial? Esto no se puede deshacer.')) {
      localStorage.clear();
      sessionStorage.clear();
      state.history = {};
      state.hidroferolPillsLeft = 5;
      state.whatsappEnabled = false;
      state.whatsappPhone = '';
      state.currentDate = new Date();
      state.isSimulated = false;
      
      whatsappToggle.checked = false;
      whatsappPhoneInput.value = '';
      whatsappSettingsDetail.classList.add('hidden');
      simulatedDateAlert.classList.add('hidden');
      
      simulatorDateInput.value = formatDateToISO(state.currentDate);
      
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
  state.currentDate = newDate;
  state.isSimulated = true;
  sessionStorage.setItem('virtual_date', newDate.toISOString());
  simulatedDateAlert.classList.remove('hidden');
  
  // Sync input value
  simulatorDateInput.value = formatDateToISO(newDate);
  
  // Re-render
  updateDateDisplay();
  renderHoyTab();
  updateProgressRing();
  renderCalendar();
  updateConfigTabUI();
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

// Loop to check time and fire automatic reminders (Simulated for 10:30 AM Lenzetto)
function startReminderCheckLoop() {
  setInterval(() => {
    if (!state.whatsappEnabled) return;
    
    const now = new Date();
    // Only check if it's the real date, or we can check the time
    // For Lenzetto: 10:30 AM.
    const hours = now.getHours();
    const minutes = now.getMinutes();
    
    if (hours === 10 && minutes === 30 && now.getSeconds() < 10) {
      // Fire alarm!
      // Verify if Lenzetto is already taken today
      const todayISO = formatDateToISO(state.currentDate);
      const isTaken = state.history[todayISO] && state.history[todayISO]['lenzetto'] === true;
      
      if (!isTaken) {
        triggerLocalNotificationReminder('LENZETTO');
      }
    }
  }, 10000); // Check every 10 seconds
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
