from os import environ
from pathlib import Path

# Delete the test database if it exists
Path("pytest.db").unlink(missing_ok=True)
environ["DATABASE_URL"] = "sqlite:///./pytest.db"
