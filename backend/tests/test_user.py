from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


# Sign up a user
def sign_up(username, password="secret123"):
    data = {"username": username, "password": password}
    return client.post("/auth/register", json=data)


# Log in a user
def log_in(username, password="secret123"):
    data = {"username": username, "password": password}
    return client.post("/auth/login", data=data)


# Test that a user can sign up and the password is not sent back
def test_sign_up():
    response = sign_up("alice")
    assert response.status_code == 200
    assert response.json()["username"] == "alice"
    assert "password" not in response.text


# Test that two users can't have the same username
def test_username_must_be_unique():
    sign_up("bob")
    response = sign_up("bob")
    assert response.status_code == 400


# Test that a short password is rejected
def test_short_password_is_rejected():
    response = sign_up("carol", "short")
    assert response.status_code == 422


# Test that the right password gives a token
def test_log_in():
    sign_up("dave")
    response = log_in("dave")
    assert response.status_code == 200
    assert "access_token" in response.json()


# Test that the wrong password is rejected
def test_wrong_password():
    sign_up("erin")
    response = log_in("erin", "wrongpassword")
    assert response.status_code == 401
