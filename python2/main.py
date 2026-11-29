from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, String, Integer, Float
from sqlalchemy.orm import (
    DeclarativeBase,
    Mapped,
    mapped_column,
    Session,
    sessionmaker
)


# Создание приложения
app = FastAPI(
    title="Salon API",
    docs_url="/docs",
    openapi_url="/openapi.json"
)


# Pydantic-модель услуги
class ServiceCreate(BaseModel):
    categoryId: int
    title: str = Field(min_length=1, max_length=100)
    desc: str = Field(min_length=1, max_length=100)
    duration: int = Field(ge=30, le=180)
    price: float = Field(gt=0)


# Подключение к SQLite
DATABASE_URL = "sqlite:///./salon.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(bind=engine)


class Base(DeclarativeBase):
    pass


# Модель мастера
class Master(Base):
    __tablename__ = "masters"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    specialization: Mapped[str] = mapped_column(String(100))


# Модель услуги
class ServiceDB(Base):
    __tablename__ = "services"

    id: Mapped[int] = mapped_column(primary_key=True)
    category_id: Mapped[int] = mapped_column(Integer)
    title: Mapped[str] = mapped_column(String(100))
    description: Mapped[str] = mapped_column(String(100))
    duration: Mapped[int] = mapped_column(Integer)
    price: Mapped[float] = mapped_column(Float)


# Создание таблиц
Base.metadata.create_all(bind=engine)


# Получение подключения к БД
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Добавление начальных мастеров
with SessionLocal() as db:
    if db.query(Master).count() == 0:
        db.add_all([
            Master(name="Анна", specialization="Парикмахер"),
            Master(name="Мария", specialization="Визажист")
        ])
        db.commit()


# Категории услуг
categories = [
    {"id": 1, "name": "Стрижки и укладки", "servicesCount": 5},
    {"id": 2, "name": "Маникюр и педикюр", "servicesCount": 5},
    {"id": 3, "name": "Брови и ресницы", "servicesCount": 4},
    {"id": 4, "name": "Спа-процедуры", "servicesCount": 4}
]


# GET /categories
@app.get("/categories")
def list_categories():
    return categories


# GET /categories/{category_id}
@app.get("/categories/{category_id}")
def get_category(category_id: int):
    for category in categories:
        if category["id"] == category_id:
            return category

    raise HTTPException(
        status_code=404,
        detail="Category not found"
    )


# GET /masters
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


# POST /services
@app.post("/services", status_code=201)
def create_service(
    data: ServiceCreate,
    db: Session = Depends(get_db)
):
    # Проверяем существование категории
    category_exists = any(
        category["id"] == data.categoryId
        for category in categories
    )

    if not category_exists:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    # Создаём новую услугу
    service = ServiceDB(
        category_id=data.categoryId,
        title=data.title,
        description=data.desc,
        duration=data.duration,
        price=data.price
    )

    db.add(service)
    db.commit()
    db.refresh(service)

    return {
        "id": service.id,
        "categoryId": service.category_id,
        "title": service.title,
        "desc": service.description,
        "duration": service.duration,
        "price": service.price
    }