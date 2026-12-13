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

    # Pydantic model configuration
    model_config = ConfigDict(from_attributes=True)
