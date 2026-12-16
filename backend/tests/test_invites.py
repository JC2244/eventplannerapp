from .test_endpoints import client, event_data, logged_in_client

guest = logged_in_client("guest")


# Create an event and give it back
def new_event():
    return client.post("/events/", json=event_data()).json()


# Reply to an invite
def reply(user, event, status):
    url = f"/invites/{event['invite_code']}/rsvp"
    return user.put(url, json={"status": status})


# Test that a guest can open an invite
def test_open_invite():
    event = new_event()
    response = guest.get(f"/invites/{event['invite_code']}")
    assert response.status_code == 200
    assert response.json()["title"] == "Team dinner"
    assert response.json()["organiser"] == "organiser"
    assert response.json()["my_reply"] is None


# Test that a wrong invite link shows an error
def test_wrong_invite_link():
    response = guest.get("/invites/wrong-code")
    assert response.status_code == 404


# Test that the organiser can see a guest's reply
def test_organiser_sees_reply():
    event = new_event()
    assert reply(guest, event, "going").status_code == 200
    response = client.get(f"/events/{event['id']}/rsvps")
    assert response.json() == [{"username": "guest", "status": "going"}]


# Test that changing a reply updates it and doesn't add a second one
def test_change_reply():
    event = new_event()
    reply(guest, event, "going")
    reply(guest, event, "maybe")
    response = client.get(f"/events/{event['id']}/rsvps")
    assert response.json() == [{"username": "guest", "status": "maybe"}]


# Test that a made up reply is rejected
def test_bad_reply_is_rejected():
    event = new_event()
    assert reply(guest, event, "banana").status_code == 422


# Test that the organiser can't reply to their own event
def test_organiser_cant_reply():
    event = new_event()
    assert reply(client, event, "going").status_code == 400


# Test that a guest can't see the guest list
def test_guest_cant_see_guest_list():
    event = new_event()
    response = guest.get(f"/events/{event['id']}/rsvps")
    assert response.status_code == 404


# Test that an event with replies can be deleted
def test_delete_event_with_replies():
    event = new_event()
    reply(guest, event, "going")
    assert client.delete(f"/events/{event['id']}").status_code == 200
    response = guest.get(f"/invites/{event['invite_code']}")
    assert response.status_code == 404


# Test that events I'm going to are listed
def test_going_list():
    event = new_event()
    reply(guest, event, "going")
    codes = [invite["invite_code"] for invite in guest.get("/invites/").json()]
    assert event["invite_code"] in codes


# Test that events I'm not going to are not listed
def test_not_going_is_not_listed():
    event = new_event()
    reply(guest, event, "not going")
    codes = [invite["invite_code"] for invite in guest.get("/invites/").json()]
    assert event["invite_code"] not in codes


# Test that a guest can't edit or delete an event they're going to
def test_guest_cant_edit_or_delete():
    event = new_event()
    reply(guest, event, "going")
    url = f"/events/{event['id']}"
    assert guest.put(url, json=event_data(title="Hacked")).status_code == 404
    assert guest.delete(url).status_code == 404
    # Check that the event is still there and unchanged
    assert client.get(url).json()["title"] == "Team dinner"
