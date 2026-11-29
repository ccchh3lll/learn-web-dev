from fastapi import FastAPI, HTTPException, Depends
from sqlalchemy import create_engine, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, Session, sessionmaker


app = FastAPI()


#Подключение к SQLite 

DATABASE_URL = "sqlite:///./salon.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(bind=engine)


class Base(DeclarativeBase):
    pass


#Модель Master 

class Master(Base):
    __tablename__ = "masters"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    specialization: Mapped[str] = mapped_column(String(100))


# Создаём таблицы
Base.metadata.create_all(bind=engine)


# Получение подключения к БД
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Добавляем начальных мастеров, если таблица пустая
with SessionLocal() as db:
    if db.query(Master).count() == 0:
        db.add_all([
            Master(name="Анна", specialization="Парикмахер"),
            Master(name="Мария", specialization="Визажист")
        ])
        db.commit()


#Категории услуг

categories = [
    {"id": 1, "name": "Стрижки и укладки", "servicesCount": 5},
    {"id": 2, "name": "Маникюр и педикюр", "servicesCount": 5},
    {"id": 3, "name": "Брови и ресницы", "servicesCount": 4},
    {"id": 4, "name": "Спа-процедуры", "servicesCount": 4}
]


@app.get("/categories")
def list_categories():
    return categories


@app.get("/categories/{category_id}")
def get_category(category_id: int):
    for category in categories:
        if category["id"] == category_id:
            return category

    raise HTTPException(
        status_code=404,
        detail="Category not found"
    )


#API мастеров 

# GET /masters
# GET /masters?specialization=Парикмахер

@app.get("/masters")
def list_masters(
    specialization: str | None = None,
    db: Session = Depends(get_db)
):
    query = db.query(Master)

    if specialization:
        query = query.filter(
            Master.specialization == specialization
        )

    masters = query.all()

    return [
        {
            "id": master.id,
            "name": master.name,
            "specialization": master.specialization
        }
        for master in masters
    ]


# GET /masters/{master_id}

@app.get("/masters/{master_id}")
def get_master(
    master_id: int,
    db: Session = Depends(get_db)
):
    master = db.query(Master).filter(
        Master.id == master_id
    ).first()

    if master is None:
        raise HTTPException(
            status_code=404,
            detail="Master not found"
        )

    return {
        "id": master.id,
        "name": master.name,
        "specialization": master.specialization
    }