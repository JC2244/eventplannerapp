from datetime import datetime, timedelta, timezone
from os import environ
import bcrypt
import jwt

# Get the secret key from the server or use a local one
SECRET_KEY = environ.get("SECRET_KEY", "local-secret-key-only-for-my-laptop")


# Scramble a password so the real one is never saved
def hash_password(password):
    return bcrypt.hashpw(password.encode()[:72], bcrypt.gensalt()).decode()


# Check if a password matches the scrambled one
def check_password(password, password_hash):
    return bcrypt.checkpw(password.encode()[:72], password_hash.encode())


# Create a login token that lasts one hour
def create_token(username, minutes=60):
    expires = datetime.now(timezone.utc) + timedelta(minutes=minutes)
    data = {"sub": username, "exp": expires}
    return jwt.encode(data, SECRET_KEY, algorithm="HS256")


# Get the username from a token or None if the token is not valid
def read_token(token):
    try:
        data = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
    except jwt.InvalidTokenError:
        return None
    return data["sub"]
