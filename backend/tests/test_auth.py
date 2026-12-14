from app import auth


# Test that the saved password is not the real one
def test_password_is_scrambled():
    password_hash = auth.hash_password("secret123")
    assert password_hash != "secret123"


# Test that the right password is accepted
def test_right_password_is_accepted():
    password_hash = auth.hash_password("secret123")
    assert auth.check_password("secret123", password_hash)


# Test that the wrong password is rejected
def test_wrong_password_is_rejected():
    password_hash = auth.hash_password("secret123")
    assert not auth.check_password("wrong", password_hash)


# Test that a token gives back the username
def test_token_gives_back_username():
    token = auth.create_token("joy")
    assert auth.read_token(token) == "joy"


# Test that a fake token is rejected
def test_fake_token_is_rejected():
    assert auth.read_token("fake-token") is None


# Test that an expired token is rejected
def test_expired_token_is_rejected():
    token = auth.create_token("joy", minutes=-1)
    assert auth.read_token(token) is None
