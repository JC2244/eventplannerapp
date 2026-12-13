from os import environ

from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Get the database URL or use a local SQLite file
DATABASE_URL = environ.get("DATABASE_URL", "sqlite:///./test.db")

# Create the SQLAlchemy engine
engine = create_engine(
    DATABASE_URL, connect_args={"check_same_thread": False})

# Create a configured session class
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Create a base class for the models
Base = declarative_base()
