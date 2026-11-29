
function TimeSlots({ slots, selectedTime, onTimeSelect }) {
    return (
        <section className="time-section">

            <div className="time-heading">
                <h2>Доступное время</h2>
            </div>

            <div className="time-slots">

                {slots.length === 0 ? (
                    <p className="empty-slots">
                        На этот день нет свободных записей
                    </p>
                ) : (
                    slots.map(slot => (
                        <button
                            key={slot.time}
                            className={[
                                "time-slot",
                                !slot.available ? "occupied" : "",
                                selectedTime === slot.time ? "selected" : ""
                            ].filter(Boolean).join(" ")}
                            disabled={!slot.available}
                            onClick={() => onTimeSelect(slot.time)}
                        >
                            {slot.time}
                        </button>
                    ))
                )}

            </div>

            <div className="time-legend">

                <div className="legend-item">
                    <span className="legend-mark free"></span>
                    <span>Свободно</span>
                </div>

                <div className="legend-item">
                    <span className="legend-mark occupied"></span>
                    <span>Занято</span>
                </div>

                <div className="legend-item">
                    <span className="legend-mark chosen"></span>
                    <span>Выбрано</span>
                </div>

            </div>

        </section>
    );
}

export default TimeSlots;
