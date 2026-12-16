from app.config import Settings


def test_sqlalchemy_url_adds_psycopg_driver():
    settings = Settings(
        database_url="postgresql://owner:password@host/database",
        secret_key="test-secret",
    )

    assert settings.sqlalchemy_url == (
        "postgresql+psycopg://owner:password@host/database"
    )


def test_sqlalchemy_url_preserves_sqlite():
    settings = Settings(
        database_url="sqlite:///./library.db",
        secret_key="test-secret",
    )

    assert settings.sqlalchemy_url == "sqlite:///./library.db"
