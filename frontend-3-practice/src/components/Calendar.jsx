
function Calendar({
    currentMonth,
    selectedDate,
    today,
    onDateSelect,
    onMonthChange,
    buildCalendarGrid,
    compareDates,
    isSelectable
}) {
    const weeks = buildCalendarGrid(
        currentMonth.getFullYear(),
        currentMonth.getMonth()
    );

    const weekdays = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

    return (
        <section className="calendar-section">

            <div className="calendar-title">
                <h2>Выберите дату</h2>
            </div>

            <div className="calendar">

                <div className="calendar-header">

                    <button
                        className="month-arrow"
                        onClick={() => onMonthChange(-1)}
                        aria-label="Предыдущий месяц"
                    >
                        &lsaquo;
                    </button>

                    <h3 className="month-name">
                        {currentMonth.toLocaleDateString("ru-RU", {
                            month: "long",
                            year: "numeric"
                        })}
                    </h3>

                    <button
                        className="month-arrow"
                        onClick={() => onMonthChange(1)}
                        aria-label="Следующий месяц"
                    >
                        &rsaquo;
                    </button>

                </div>

                <div className="calendar-grid">

                    {weekdays.map(day => (
                        <div className="weekday" key={day}>
                            {day}
                        </div>
                    ))}

                    {weeks.map((week, weekIndex) => (
                        week.map((cell, dayIndex) => {
                            const date = new Date(
                                currentMonth.getFullYear(),
                                currentMonth.getMonth(),
                                cell.day
                            );

                            const isSelected =
                                !cell.otherMonth &&
                                selectedDate &&
                                compareDates(date, selectedDate);

                            const isToday =
                                !cell.otherMonth &&
                                compareDates(date, today);

                            return (
                                <button
                                    key={`${weekIndex}-${dayIndex}`}
                                    className={[
                                        "calendar-day",
                                        cell.otherMonth ? "other-month" : "",
                                        isSelected ? "selected" : "",
                                        isToday ? "today" : ""
                                    ].filter(Boolean).join(" ")}
                                    disabled={
                                        cell.otherMonth || !isSelectable(date)
                                    }
                                    onClick={() => onDateSelect(date)}
                                >
                                    {cell.day}
                                </button>
                            );
                        })
                    ))}

                </div>

            </div>

        </section>
    );
}

export default Calendar;
