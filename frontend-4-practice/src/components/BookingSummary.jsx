
function BookingSummary({ selectedDate, selectedTime, onNext }) {
    function formatDate(date) {
        if (!date) {
            return "Дата не выбрана";
        }

        return date.toLocaleDateString("ru-RU", {
            day: "numeric",
            month: "long",
            year: "numeric"
        });
    }

    return (
        <div className="booking-summary">

            <div className="summary-info">

                <span className="summary-label">
                    Выбранная дата и время
                </span>

                <span className="summary-value">
                    {selectedDate && selectedTime
                        ? `${formatDate(selectedDate)} в ${selectedTime}`
                        : "Выберите время записи"}
                </span>

            </div>

            <button
                type="button"
                className="next-button"
                onClick={onNext}
            >
                <span>Далее</span>
                <span className="button-arrow">&rarr;</span>
            </button>

        </div>
    );
}

export default BookingSummary;
