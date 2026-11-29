
import { useState } from "react";

import Header from "./components/Header";
import StepIndicator from "./components/StepIndicator";
import Footer from "./components/Footer";
import Calendar from "./components/Calendar";
import TimeSlots from "./components/TimeSlots";
import BookingSummary from "./components/BookingSummary";

import SLOTS_DATA from "./data/slots";

import {
    buildCalendarGrid,
    compareDates,
    isSelectable
} from "./utils/date";


function App() {
    // Сегодняшняя дата
    const [today] = useState(() => {
        const date = new Date();

        return new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate()
        );
    });

    // Текущий месяц
    const [currentMonth, setCurrentMonth] = useState(
        () => new Date(today.getFullYear(), today.getMonth(), 1)
    );

    // Выбранная дата
    const [selectedDate, setSelectedDate] = useState(today);

    // Выбранное время
    const [selectedTime, setSelectedTime] = useState(null);

    // Слоты выбранного дня
    const slots = selectedDate
        ? SLOTS_DATA[selectedDate.getDay()] || []
        : [];


    // Выбор даты
    function handleDateSelect(date) {
        setSelectedDate(date);
        setSelectedTime(null);
    }


    // Переключение месяцев
    function handleMonthChange(shift) {
        const newMonth = new Date(
            currentMonth.getFullYear(),
            currentMonth.getMonth() + shift,
            1
        );

        setCurrentMonth(newMonth);

        const firstDay = new Date(
            newMonth.getFullYear(),
            newMonth.getMonth(),
            1
        );

        const lastDay = new Date(
            newMonth.getFullYear(),
            newMonth.getMonth() + 1,
            0
        );

        let newSelectedDate = null;

        for (
            let day = 1;
            day <= lastDay.getDate();
            day++
        ) {
            const date = new Date(
                newMonth.getFullYear(),
                newMonth.getMonth(),
                day
            );

            if (isSelectable(date, today)) {
                newSelectedDate = date;
                break;
            }
        }

        setSelectedDate(newSelectedDate);
        setSelectedTime(null);
    }


    // Выбор времени
    function handleTimeSelect(time) {
        setSelectedTime(time);
    }


    // Кнопка Далее
    function handleNext() {
        if (!selectedDate || !selectedTime) {
            alert("Пожалуйста, выберите дату и время записи.");
            return;
        }

        alert(
            `Вы записаны на ${selectedDate.toLocaleDateString("ru-RU")} в ${selectedTime}`
        );
    }


    return (
        <div className="page">

            <Header />

            <main className="main-booking">

                <section className="booking-content">

                    <div className="page-heading">
                        <h1 className="page-title">
                            Запись на сеанс
                        </h1>

                        <p className="page-description">
                            Выберите дату и свободное время
                        </p>
                    </div>

                    <StepIndicator />

                    <div className="booking-container">

                        <Calendar
                            currentMonth={currentMonth}
                            selectedDate={selectedDate}
                            today={today}
                            onDateSelect={handleDateSelect}
                            onMonthChange={handleMonthChange}
                            buildCalendarGrid={buildCalendarGrid}
                            compareDates={compareDates}
                            isSelectable={(date) => isSelectable(date, today)}
                        />

                        <TimeSlots
                            slots={slots}
                            selectedTime={selectedTime}
                            onTimeSelect={handleTimeSelect}
                        />

                    </div>

                    <BookingSummary
                        selectedDate={selectedDate}
                        selectedTime={selectedTime}
                        onNext={handleNext}
                    />

                </section>

            </main>

            <Footer />

        </div>
    );
}

export default App;
