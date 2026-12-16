from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from .database import SessionLocal, engine
from . import models
from . import schemas
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from . import auth

# Create the database tables
models.Base.metadata.create_all(bind=engine)

# Initialize the FastAPI app
app = FastAPI(title="Event Planner")

# Lets the web page call this API from a different address
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# Read the token sent with each request
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")


# Dependency to get a database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Dependency to get the logged in user
def get_current_user(token: str = Depends(oauth2_scheme),
                     db: Session = Depends(get_db)):
    username = auth.read_token(token)
    user = db.query(models.User).filter(
        models.User.username == username).first()
    # Check if the token is valid
    if user is None:
        raise HTTPException(status_code=401, detail="Please log in again")
    return user


# Define a root endpoint
@app.get("/")
def read_root():
    return {"message": "Use the RESTful API"}


# Create a new event
@app.post("/events/", response_model=schemas.Event)
def create_event(event: schemas.EventCreate, db: Session = Depends(get_db),
                 user: models.User = Depends(get_current_user)):
    db_event = models.Event(**event.model_dump(), owner_id=user.id)
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event


# Get all my events
@app.get("/events/", response_model=list[schemas.Event])
def read_events(db: Session = Depends(get_db),
                user: models.User = Depends(get_current_user)):
    return db.query(models.Event).filter(
        models.Event.owner_id == user.id).order_by(
        models.Event.start_time).all()


# Get one event by its id
@app.get("/events/{event_id}", response_model=schemas.Event)
def read_event(event_id: int, db: Session = Depends(get_db),
               user: models.User = Depends(get_current_user)):
    event = db.query(models.Event).filter(
        models.Event.id == event_id,
        models.Event.owner_id == user.id).first()
    # Check if the event exists
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")
    return event


# Update an event
@app.put("/events/{event_id}", response_model=schemas.Event)
def update_event(event_id: int, event: schemas.EventCreate,
                 db: Session = Depends(get_db),
                 user: models.User = Depends(get_current_user)):
    db_event = db.query(models.Event).filter(
        models.Event.id == event_id,
        models.Event.owner_id == user.id).first()
    # Check if the event exists
    if db_event is None:
        raise HTTPException(status_code=404, detail="Event not found")
    # Update the event fields with the new data
    for field, value in event.model_dump().items():
        setattr(db_event, field, value)
    # Commit the changes to the database
    db.commit()
    db.refresh(db_event)

    return db_event


# Delete an event
@app.delete("/events/{event_id}")
def delete_event(event_id: int, db: Session = Depends(get_db),
                 user: models.User = Depends(get_current_user)):
    db_event = db.query(models.Event).filter(
        models.Event.id == event_id,
        models.Event.owner_id == user.id).first()
    # Check if the event exists
    if db_event is None:
        raise HTTPException(status_code=404, detail="Event not found")
    # Delete the event from the database
    db.delete(db_event)
    db.commit()

    return {"message": "Event deleted successfully"}


# Search the event titles
@app.get("/search/", response_model=list[schemas.Event])
def search_events(keyword: str, db: Session = Depends(get_db),
                  user: models.User = Depends(get_current_user)):
    matches = models.Event.title.ilike(f"%{keyword}%")

    # Return every event that matches
    return db.query(models.Event).filter(
        matches, models.Event.owner_id == user.id).all()


# Sign up a new user
@app.post("/auth/register", response_model=schemas.User)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    taken = db.query(models.User).filter(
        models.User.username == user.username).first()
    # Check if the username is taken
    if taken:
        raise HTTPException(status_code=400, detail="Username already taken")
    db_user = models.User(
        username=user.username,
        password_hash=auth.hash_password(user.password))
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


# Log in and get a token
@app.post("/auth/login", response_model=schemas.Token)
def login(form: OAuth2PasswordRequestForm = Depends(),
          db: Session = Depends(get_db)):
    user = db.query(models.User).filter(
        models.User.username == form.username).first()
    # Check if the username and password are right
    if user is None or not auth.check_password(
            form.password, user.password_hash):
        raise HTTPException(
            status_code=401, detail="Wrong username or password")
    token = auth.create_token(user.username)
    return {"access_token": token, "token_type": "bearer"}


# Find the event for an invite code
def get_invited_event(code: str, db: Session):
    event = db.query(models.Event).filter(
        models.Event.invite_code == code).first()
    # Check if the invite link is right
    if event is None:
        raise HTTPException(status_code=404, detail="Invite not found")
    return event


# Find the reply a user gave to an event
def get_reply(event_id: int, user_id: int, db: Session):
    return db.query(models.Rsvp).filter(
        models.Rsvp.event_id == event_id,
        models.Rsvp.user_id == user_id).first()


# Put an event and my reply together for an invite
def invite_details(event: models.Event, reply: models.Rsvp | None):
    return {
        "title": event.title,
        "description": event.description,
        "location": event.location,
        "start_time": event.start_time,
        "end_time": event.end_time,
        "invite_code": event.invite_code,
        "organiser": event.owner.username,
        "my_reply": reply.status if reply else None,
    }


# Get the events I'm going to or might go to
@app.get("/invites/", response_model=list[schemas.Invite])
def read_my_invites(db: Session = Depends(get_db),
                    user: models.User = Depends(get_current_user)):
    replies = db.query(models.Rsvp).join(models.Event).filter(
        models.Rsvp.user_id == user.id,
        models.Rsvp.status != "not going").order_by(
        models.Event.start_time).all()
    return [invite_details(reply.event, reply) for reply in replies]


# Open an invite
@app.get("/invites/{code}", response_model=schemas.Invite)
def read_invite(code: str, db: Session = Depends(get_db),
                user: models.User = Depends(get_current_user)):
    event = get_invited_event(code, db)
    reply = get_reply(event.id, user.id, db)
    return invite_details(event, reply)


# Reply to an invite
@app.put("/invites/{code}/rsvp")
def reply_to_invite(code: str, rsvp: schemas.RsvpCreate,
                    db: Session = Depends(get_db),
                    user: models.User = Depends(get_current_user)):
    event = get_invited_event(code, db)
    # Stop the organiser from replying to their own event
    if event.owner_id == user.id:
        raise HTTPException(status_code=400, detail="This is your own event")
    reply = get_reply(event.id, user.id, db)
    # Change the old reply or add a new one
    if reply:
        reply.status = rsvp.status
    else:
        db.add(models.Rsvp(
            event_id=event.id, user_id=user.id, status=rsvp.status))
    db.commit()
    return {"message": "Reply saved"}


# Get the guest list for one of my events
@app.get("/events/{event_id}/rsvps", response_model=list[schemas.Rsvp])
def read_replies(event_id: int, db: Session = Depends(get_db),
                 user: models.User = Depends(get_current_user)):
    event = db.query(models.Event).filter(
        models.Event.id == event_id,
        models.Event.owner_id == user.id).first()
    # Check if the event exists
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")
    return [{"username": reply.user.username, "status": reply.status}
            for reply in event.rsvps]
