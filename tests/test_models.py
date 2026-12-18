from app.models import User


def test_user_model_matches_existing_database_columns():
    assert User.name.property.columns[0].name == "full_name"
    assert User.hashed_password.property.columns[0].name == "password_hash"
