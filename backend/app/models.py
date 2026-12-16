from secrets import token_urlsafe

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String
from sqlalchemy import UniqueConstraint
from sqlalchemy.orm import relationship

from .database import Base


# Create a random code for the invite link
def new_invite_code():
    return token_urlsafe(16)


# Define the Event model
class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True, nullable=False)
    description = Column(String)
    location = Column(String)
    start_time = Column(DateTime, nullable=False)
    end_time = Column(DateTime, nullable=False)
    # Link each event to the user who created it
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    invite_code = Column(String, unique=True, index=True, nullable=False,
                         default=new_invite_code)

    owner = relationship("User")
    # Delete the replies when the event is deleted
    rsvps = relationship("Rsvp", back_populates="event",
                         cascade="all, delete-orphan")


# Define the User model
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)


# Define the Rsvp model for guest replies
class Rsvp(Base):
    __tablename__ = "rsvps"
    # Allow only one reply from each guest for each event
    __table_args__ = (UniqueConstraint("event_id", "user_id"),)

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(String, nullable=False)

    user = relationship("User")
    event = relationship("Event", back_populates="rsvps")
