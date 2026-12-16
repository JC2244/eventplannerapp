from typing import Literal

from pydantic import BaseModel, ConfigDict, constr, model_validator
from datetime import datetime


# Base class for event schemas
class EventBase(BaseModel):
    title: constr(strip_whitespace=True, min_length=1, max_length=100)
    description: constr(max_length=500) | None = None
    location: constr(max_length=200) | None = None
    start_time: datetime
    end_time: datetime

    # Validator to ensure end_time is after start_time
    @model_validator(mode="after")
    def end_after_start(self):
        if self.end_time <= self.start_time:
            raise ValueError("The end time must be after the start time")
        return self


# Schema for creating a new event
class EventCreate(EventBase):
    pass


# Schema for reading an event
class Event(EventBase):
    id: int
    invite_code: str

    # Pydantic model configuration
    model_config = ConfigDict(from_attributes=True)


# Schema for signing up
class UserCreate(BaseModel):
    username: constr(strip_whitespace=True, min_length=3, max_length=30)
    password: constr(min_length=8, max_length=72)


# Schema for reading a user without the password
class User(BaseModel):
    id: int
    username: str

    model_config = ConfigDict(from_attributes=True)


# Schema for the login token
class Token(BaseModel):
    access_token: str
    token_type: str


# Schema for opening an invite
class Invite(EventBase):
    invite_code: str
    organiser: str
    my_reply: str | None = None


# Schema for replying to an invite
class RsvpCreate(BaseModel):
    status: Literal["going", "maybe", "not going"]


# Schema for one reply on the guest list
class Rsvp(BaseModel):
    username: str
    status: str
