from sqlmodel import Session, SQLModel, create_engine, select
from app.core.config import settings
from app.core.security import hash_password
from app.models.domain import User
engine = create_engine(settings.database_url, connect_args={'check_same_thread': False} if settings.database_url.startswith('sqlite') else {})
def create_db_and_tables():
    SQLModel.metadata.create_all(engine)
    with Session(engine) as session:
        if not session.exec(select(User).where(User.email=='owner@miracle.test')).first():
            session.add(User(email='owner@miracle.test', password_hash=hash_password('Miracle123!'), full_name='MIRACLE Owner')); session.commit()
def get_session():
    with Session(engine) as session: yield session
