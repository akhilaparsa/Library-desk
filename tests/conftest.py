import os
# must be set BEFORE the app is imported, because Settings reads it at import time
os.environ.setdefault("SECRET_KEY", "pytest-secret-key-pytest-secret-key-123456")
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from app.database import Base
from app.deps import get_db
from app.main import app
from app.models import Book, User
from app.security import hash_password

# one in-memory SQLite database shared by every thread of a test
engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSession = sessionmaker(bind=engine, expire_on_commit=False)

@pytest.fixture()
def db():
    Base.metadata.create_all(engine)
    session = TestingSession()
    yield session
    session.close()
    Base.metadata.drop_all(engine)
    
@pytest.fixture()
def client(db):
    def override_get_db():
        yield db
        
    app.dependency_overrides[get_db] = override_get_db
    yield TestClient(app) # no "with": we skip the startup (create_all) on purpose
    app.dependency_overrides.clear()
    
def make_user(db, email, role="member", password="password123"):
    user = User(name="Test User", email=email, hashed_password=hash_password(password), role=role)
    db.add(user)
    db.commit()
    return user
def login_headers(client, email, password="password123"):
    res = client.post("/auth/login", data={"username": email, "password": password})
    return {"Authorization": f"Bearer {res.json()['access_token']}"}

@pytest.fixture()
def member_headers(client, db):
    make_user(db, "anu@gmail.com")
    return login_headers(client, "anu@gmail.com")

@pytest.fixture()
def librarian_headers(client, db):
    make_user(db, "boss@gmail.com", role="librarian")
    return login_headers(client, "boss@gmail.com")

@pytest.fixture()
def book(db):
    b = Book(title="Clean Code", author="Robert C. Martin", isbn="9780132350884",
    copies_total=2, copies_available=2)
    db.add(b)
    db.commit()
    return b
