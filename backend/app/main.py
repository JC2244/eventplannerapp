from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from .database import SessionLocal, engine
from . import models
from . import schemas
from fastapi.middleware.cors import CORSMiddleware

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


# Dependency to get a database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Define a root endpoint
@app.get("/")
def read_root():
    return {"message": "Use the RESTful API"}


# Create a new event
@app.post("/events/", response_model=schemas.Event)
def create_event(event: schemas.EventCreate, db: Session = Depends(get_db)):
    db_event = models.Event(**event.model_dump())
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event


# Get all events
@app.get("/events/", response_model=list[schemas.Event])
def read_events(db: Session = Depends(get_db)):
    return db.query(models.Event).order_by(models.Event.start_time).all()


# Get one event by its id
@app.get("/events/{event_id}", response_model=schemas.Event)
def read_event(event_id: int, db: Session = Depends(get_db)):
    event = db.query(models.Event).filter(models.Event.id == event_id).first()
    # Check if the event exists
    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")
    return event


# Update an event
@app.put("/events/{event_id}", response_model=schemas.Event)
def update_event(event_id: int, event: schemas.EventCreate,
                 db: Session = Depends(get_db)):
    db_event = db.query(models.Event).filter(
        models.Event.id == event_id).first()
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
def delete_event(event_id: int, db: Session = Depends(get_db)):
    db_event = db.query(models.Event).filter(
        models.Event.id == event_id).first()
    # Check if the event exists
    if db_event is None:
        raise HTTPException(status_code=404, detail="Event not found")
    # Delete the event from the database
    db.delete(db_event)
    db.commit()

    return {"message": "Event deleted successfully"}


# Search the event titles
@app.get("/search/", response_model=list[schemas.Event])
def search_events(keyword: str, db: Session = Depends(get_db)):
    matches = models.Event.title.ilike(f"%{keyword}%")

    # Return every event that matches
    return db.query(models.Event).filter(matches).all()
