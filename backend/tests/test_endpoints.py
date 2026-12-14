from fastapi.testclient import TestClient

from app.main import app


# Sign up and log in a user
def logged_in_client(username):
    user = {"username": username, "password": "secret123"}
    new_client = TestClient(app)
    new_client.post("/auth/register", json=user)
    response = new_client.post("/auth/login", data=user)
    token = response.json()["access_token"]
    new_client.headers["Authorization"] = f"Bearer {token}"
    return new_client


# Calls the API like a browser would without starting the server
client = logged_in_client("organiser")


# Helper function to create event data with optional changes
def event_data(**changes):
    data = {
        "title": "Team dinner",
        "description": "End of term meal",
        "location": "Dublin",
        "start_time": "2026-12-20T18:00:00",
        "end_time": "2026-12-20T21:00:00",
    }
    data.update(changes)
    return data


# Test that the API can create an event and return it
def test_create_event():
    response = client.post("/events/", json=event_data())
    assert response.status_code == 200
    assert response.json()["title"] == "Team dinner"


# Test that the API rejects an event that ends before it starts
def test_end_before_start_is_rejected():
    bad_event = event_data(end_time="2026-12-20T17:00:00")
    response = client.post("/events/", json=bad_event)
    assert response.status_code == 422


# Test that the API rejects an event with a blank title
def test_blank_title_is_rejected():
    response = client.post("/events/", json=event_data(title="   "))
    assert response.status_code == 422


# Test that the API returns a 404 error when an event doesn't exist
def test_missing_event_returns_404():
    response = client.get("/events/999999")
    assert response.status_code == 404


# Creates an event and gives back its id
def new_event_id(**changes):
    response = client.post("/events/", json=event_data(**changes))
    return response.json()["id"]


# Test that the API returns the event you ask for
def test_read_one_event():
    event_id = new_event_id()
    response = client.get(f"/events/{event_id}")
    assert response.status_code == 200
    assert response.json()["id"] == event_id


# Test that the API updates event
def test_update_event():
    event_id = new_event_id()
    response = client.put(
        f"/events/{event_id}",
        json=event_data(title="Team lunch")
    )
    assert response.status_code == 200
    response = client.get(f"/events/{event_id}")
    assert response.status_code == 200
    assert response.json()["title"] == "Team lunch"


# Test that the API can delete an event
def test_delete_event():
    event_id = new_event_id()
    response = client.delete(f"/events/{event_id}")
    assert response.status_code == 200
    response = client.get(f"/events/{event_id}")
    assert response.status_code == 404


# Test that search finds the right event and ignores capitals
def test_search_ignores_capitals():
    new_event_id(title="Birthday party")
    new_event_id(title="Book club")
    response = client.get("/search/", params={"keyword": "BIRTHDAY"})
    titles = [event["title"] for event in response.json()]
    assert titles == ["Birthday party"]


# Test that the API rejects anyone who is not logged in
def test_login_is_needed():
    response = TestClient(app).get("/events/")
    assert response.status_code == 401


# Test that other users can't see, change or delete my event
def test_other_users_cant_use_my_event():
    event_id = new_event_id()
    other = logged_in_client("someone_else")
    assert other.get("/events/").json() == []
    assert other.get(f"/events/{event_id}").status_code == 404
    response = other.put(f"/events/{event_id}", json=event_data())
    assert response.status_code == 404
    assert other.delete(f"/events/{event_id}").status_code == 404
    # Check that my event is still there
    assert client.get(f"/events/{event_id}").status_code == 200
