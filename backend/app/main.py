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
