
function Header() {
    return (
        <header className="header">
            <div className="logo">
                <span className="logo-icon">✂</span>
                <span className="logo-text">BARBERSHOP</span>
            </div>

            <nav className="nav-links">
                <div className="nav-item">
                    <a href="#">Услуги</a>
                </div>

                <div className="nav-item">
                    <a href="#">Мастера</a>
                </div>

                <div className="nav-item active">
                    <a href="#">Календарь</a>
                </div>

                <div className="nav-item">
                    <a href="#">Контакты</a>
                </div>
            </nav>

            <a href="#" className="booking-button">
                Записаться
            </a>
        </header>
    );
}

export default Header;
