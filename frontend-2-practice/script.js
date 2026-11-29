
// ==========================================
// 1. ДАННЫЕ
// ==========================================

// Временные слоты для каждого дня недели:
// 0 — воскресенье, 1 — понедельник и т. д.

const SLOTS_DATA = {
    0: [
        { time: "10:00", available: true },
        { time: "11:00", available: true },
        { time: "12:00", available: false },
        { time: "13:00", available: true },
        { time: "14:00", available: true },
        { time: "15:00", available: false }
    ],

    1: [
        { time: "10:00", available: true },
        { time: "11:00", available: true },
        { time: "12:00", available: false },
        { time: "13:00", available: true },
        { time: "14:00", available: false },
        { time: "15:00", available: true }
    ],

    2: [
        { time: "10:00", available: true },
        { time: "11:00", available: false },
        { time: "12:00", available: true },
        { time: "13:00", available: true },
        { time: "14:00", available: true },
        { time: "15:00", available: false }
    ],

    3: [
        { time: "10:00", available: true },
        { time: "11:00", available: true },
        { time: "12:00", available: false },
        { time: "13:00", available: true },
        { time: "14:00", available: true },
        { time: "15:00", available: true }
    ],

    4: [
        { time: "10:00", available: false },
        { time: "11:00", available: true },
        { time: "12:00", available: true },
        { time: "13:00", available: false },
        { time: "14:00", available: true },
        { time: "15:00", available: true }
    ],

    5: [
        { time: "10:00", available: true },
        { time: "11:00", available: true },
        { time: "12:00", available: true },
        { time: "13:00", available: false },
        { time: "14:00", available: true },
        { time: "15:00", available: false }
    ],

    6: [
        { time: "10:00", available: true },
        { time: "11:00", available: false },
        { time: "12:00", available: true },
        { time: "13:00", available: true },
        { time: "14:00", available: false },
        { time: "15:00", available: true }
    ]
};

// Названия дней недели
const WEEKDAYS = [
    "Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"
];

// Сегодняшняя дата
const today = new Date();
today.setHours(0, 0, 0, 0);


// ==========================================
// 2. СОСТОЯНИЕ
// ==========================================

// Отображаемый месяц
let currentMonth = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
);

// Выбранная дата
let selectedDate = new Date(today);

// Выбранное время
let selectedTime = null;

// Слоты выбранного дня
let currentSlots = [];


// ==========================================
// 3. ЧИСТЫЕ ФУНКЦИИ
// ==========================================

// Создание сетки календаря
function buildCalendarGrid(year, month) {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const daysInMonth = lastDay.getDate();
    const startDayOfWeek = firstDay.getDay();

    const offset = startDayOfWeek === 0
        ? 6
        : startDayOfWeek - 1;

    const prevMonthLastDay = new Date(
        year,
        month,
        0
    ).getDate();

    const cells = [];

    // Дни предыдущего месяца
    for (let i = offset - 1; i >= 0; i--) {
        cells.push({
            day: prevMonthLastDay - i,
            otherMonth: true
        });
    }

    // Дни текущего месяца
    for (let day = 1; day <= daysInMonth; day++) {
        cells.push({
            day: day,
            otherMonth: false
        });
    }

    // Дни следующего месяца
    const totalCells = Math.ceil(cells.length / 7) * 7;

    let nextDay = 1;

    while (cells.length < totalCells) {
        cells.push({
            day: nextDay,
            otherMonth: true
        });

        nextDay++;
    }

    // Разделение на недели
    const weeks = [];

    for (let i = 0; i < cells.length; i += 7) {
        weeks.push(cells.slice(i, i + 7));
    }

    return weeks;
}


// Сравнение двух дат
function compareDates(date1, date2) {
    return (
        date1.getFullYear() === date2.getFullYear() &&
        date1.getMonth() === date2.getMonth() &&
        date1.getDate() === date2.getDate()
    );
}


// Проверка, можно ли выбрать дату
function isSelectable(date) {
    return date.getTime() >= today.getTime();
}


// Форматирование даты
function formatDate(date) {
    return date.toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}


// Получение названия месяца
function getMonthName(date) {
    return date.toLocaleDateString("ru-RU", {
        month: "long",
        year: "numeric"
    });
}


// Получение слотов выбранного дня
function getSlotsForDate(date) {
    if (!date) {
        return [];
    }

    return SLOTS_DATA[date.getDay()] || [];
}


// ==========================================
// 4. ОТРИСОВКА И ОБРАБОТЧИКИ
// ==========================================

// Отрисовка календаря
function renderCalendar() {
    const calendarGrid = document.querySelector("#calendarGrid");
    const monthName = document.querySelector("#monthName");

    if (!calendarGrid || !monthName) {
        return;
    }

    // Название месяца
    monthName.textContent = getMonthName(currentMonth);

    // Очищаем календарь
    calendarGrid.innerHTML = "";

    // Добавляем названия дней недели
    WEEKDAYS.forEach(day => {
        const weekdayElement = document.createElement("div");

        weekdayElement.textContent = day;
        weekdayElement.classList.add("weekday");

        calendarGrid.appendChild(weekdayElement);
    });

    // Получаем недели календаря
    const weeks = buildCalendarGrid(
        currentMonth.getFullYear(),
        currentMonth.getMonth()
    );

    // Создаём кнопки дней
    weeks.forEach(week => {
        week.forEach(cell => {
            const dayElement = document.createElement("button");

            dayElement.textContent = cell.day;
            dayElement.classList.add("calendar-day");

            // Дни соседних месяцев
            if (cell.otherMonth) {
                dayElement.classList.add("other-month");
                dayElement.disabled = true;
            } else {
                const date = new Date(
                    currentMonth.getFullYear(),
                    currentMonth.getMonth(),
                    cell.day
                );

                // Прошедшие дни
                if (!isSelectable(date)) {
                    dayElement.disabled = true;
                }

                // Сегодняшний день
                if (compareDates(date, today)) {
                    dayElement.classList.add("today");
                }

                // Выбранный день
                if (selectedDate && compareDates(date, selectedDate)) {
                    dayElement.classList.add("selected");
                }

                // Обработчик выбора дня
                dayElement.addEventListener("click", () => {
                    selectDate(date);
                });
            }

            calendarGrid.appendChild(dayElement);
        });
    });
}


// Выбор даты
function selectDate(date) {
    if (!isSelectable(date)) {
        return;
    }

    selectedDate = new Date(date);
    selectedTime = null;

    currentSlots = getSlotsForDate(selectedDate);

    renderCalendar();
    renderTimeSlots();
    renderBookingInfo();
}


// Отрисовка временных слотов
function renderTimeSlots() {
    const timeSlots = document.querySelector("#timeSlots");

    if (!timeSlots) {
        return;
    }

    timeSlots.innerHTML = "";

    // Если дата не выбрана
    if (!selectedDate) {
        timeSlots.innerHTML =
            '<p class="empty-slots">Сначала выберите дату</p>';
        return;
    }

    // Если слотов нет
    if (currentSlots.length === 0) {
        timeSlots.innerHTML =
            '<p class="empty-slots">На этот день нет свободных записей</p>';
        return;
    }

    // Создаём кнопки времени
    currentSlots.forEach(slot => {
        const slotElement = document.createElement("button");

        slotElement.textContent = slot.time;
        slotElement.classList.add("time-slot");

        // Занятое время
        if (!slot.available) {
            slotElement.disabled = true;
            slotElement.classList.add("occupied");
        }

        // Выбранное время
        if (selectedTime === slot.time) {
            slotElement.classList.add("selected");
        }

        // Обработчик выбора времени
        slotElement.addEventListener("click", () => {
            if (!slot.available) {
                return;
            }

            selectedTime = slot.time;

            renderTimeSlots();
            renderBookingInfo();
        });

        timeSlots.appendChild(slotElement);
    });
}


// Обновление нижней панели
function renderBookingInfo() {
    const selectedInfo = document.querySelector("#selectedInfo");

    if (!selectedInfo) {
        return;
    }

    if (!selectedDate) {
        selectedInfo.textContent = "Выберите дату записи";
        return;
    }

    if (!selectedTime) {
        selectedInfo.textContent =
            `${formatDate(selectedDate)} — выберите время`;
        return;
    }

    selectedInfo.textContent =
        `${formatDate(selectedDate)} в ${selectedTime}`;
}


// Переключение месяца
function changeMonth(direction) {
    currentMonth = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() + direction,
        1
    );

    // Сбрасываем выбранное время
    selectedTime = null;

    // Ищем первый доступный день нового месяца
    selectedDate = null;

    const daysInMonth = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() + 1,
        0
    ).getDate();

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(
            currentMonth.getFullYear(),
            currentMonth.getMonth(),
            day
        );

        if (isSelectable(date)) {
            selectedDate = date;
            break;
        }
    }

    currentSlots = getSlotsForDate(selectedDate);

    renderCalendar();
    renderTimeSlots();
    renderBookingInfo();
}


// Обработчики стрелок календаря
const monthArrows = document.querySelectorAll(".month-arrow");

monthArrows.forEach(button => {
    button.addEventListener("click", () => {
        const direction = Number(button.dataset.shift);

        changeMonth(direction);
    });
});


// Кнопка «Далее»
const nextButton = document.querySelector("#nextButton");

if (nextButton) {
    nextButton.addEventListener("click", event => {
        event.preventDefault();

        if (!selectedDate || !selectedTime) {
            alert("Пожалуйста, выберите дату и время");
            return;
        }

        alert(
            `Вы записаны на ${formatDate(selectedDate)} в ${selectedTime}`
        );
    });
}


// ==========================================
// 5. ИНИЦИАЛИЗАЦИЯ
// ==========================================

function init() {
    // Выбираем сегодняшний день
    selectedDate = new Date(today);

    // Получаем слоты на сегодня
    currentSlots = getSlotsForDate(selectedDate);

    // Отрисовываем страницу
    renderCalendar();
    renderTimeSlots();
    renderBookingInfo();
}

// Запуск программы
init();
