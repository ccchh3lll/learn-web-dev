
function StepIndicator() {
    return (
        <div className="step-indicator">

            <div className="step completed">
                <div className="step-circle">
                    <span>1</span>
                </div>

                <span className="step-label">Выбор услуги</span>
                <div className="step-line"></div>
            </div>

            <div className="step active">
                <div className="step-circle">
                    <span>2</span>
                </div>

                <span className="step-label">Дата и время</span>
                <div className="step-line"></div>
            </div>

            <div className="step">
                <div className="step-circle empty">
                    <span>3</span>
                </div>

                <span className="step-label light">Подтверждение</span>
            </div>

        </div>
    );
}

export default StepIndicator;
