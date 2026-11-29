
import { useState, useEffect, useRef } from "react";

import Header from "./components/Header";
import StepIndicator from "./components/StepIndicator";
import Footer from "./components/Footer";
import Calendar from "./components/Calendar";
import TimeSlots from "./components/TimeSlots";
import BookingSummary from "./components/BookingSummary";

import { fetchToday, fetchSlots } from "./api";

import {
    buildCalendarGrid,
    compareDates,
    isSelectable
} from "./utils/date";


function App() {
    // Данные и состояния загрузки сегодняшней даты
    const [today, setToday] = useState(null);
    const [todayLoading, setTodayLoading] = useState(true);
    const [todayError, setTodayError] = useState(null);

    // Состояние календаря
    const [currentMonth, setCurrentMonth] = useState(null);
    const [selectedDate, setSelectedDate] = useState(null);
    const [selectedTime, setSelectedTime] = useState(null);

    // Состояние загрузки слотов
    const [slots, setSlots] = useState([]);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [slotsError, setSlotsError] = useState(null);

    // Номер последнего запроса слотов
    const slotsRequestId = useRef(0);


    // Загружаем сегодняшнюю дату при открытии страницы
    useEffect(() => {
        async function loadToday() {
            try {
                setTodayLoading(true);
                setTodayError(null);

                const data = await fetchToday();

                const serverToday = new Date(
                    data.year,
                    data.month,
                    data.day
                );

                setToday(serverToday);

                setCurrentMonth(
                    new Date(
                        data.year,
                        data.month,
                        1
                    )
                );

                setSelectedDate(serverToday);

            } catch (error) {
                setTodayError(error.message);
            } finally {
                setTodayLoading(false);
            }
        }

        loadToday();
    }, []);


    // Загружаем слоты при выборе даты
    useEffect(() => {
        if (!selectedDate) return;

        const requestId = ++slotsRequestId.current;

        async function loadSlots() {
            try {
                setSlotsLoading(true);
                setSlotsError(null);
                setSlots([]);

                const data = await fetchSlots({
                    day: selectedDate.getDate(),
                    month: selectedDate.getMonth(),
                    year: selectedDate.getFullYear()
                });

                // Не показываем результат устаревшего запроса
                if (requestId !== slotsRequestId.current) return;

                setSlots(data.slots);

            } catch (error) {
                if (requestId !== slotsRequestId.current) return;

                setSlotsError(error.message);

            } finally {
                if (requestId === slotsRequestId.current) {
                    setSlotsLoading(false);
                }
            }
        }

        loadSlots();

        return () => {
            slotsRequestId.current++;
        };
    }, [selectedDate]);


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

        const lastDay = new Date(
            newMonth.getFullYear(),
            newMonth.getMonth() + 1,
            0
        );

        let newSelectedDate = null;

        for (let day = 1; day <= lastDay.getDate(); day++) {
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


    // Состояние загрузки и ошибки сегодняшней даты
    if (todayLoading) {
        return <div className="loading-message">Загрузка...</div>;
    }

    if (todayError) {
        return (
            <div className="error-message">
                Ошибка загрузки даты: {todayError}
            </div>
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
                            isSelectable={(date) =>
                                isSelectable(date, today)
                            }
                        />

                        {slotsLoading ? (
                            <div className="loading-message">
                                Загрузка времени...
                            </div>
                        ) : slotsError ? (
                            <div className="error-message">
                                Ошибка загрузки времени: {slotsError}
                            </div>
                        ) : (
                            <TimeSlots
                                slots={slots}
                                selectedTime={selectedTime}
                                onTimeSelect={handleTimeSelect}
                            />
                        )}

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
