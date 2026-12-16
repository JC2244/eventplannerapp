# Event Planner

A web app for planning events and inviting guests. It was built for the Cloud Application Development module at National College of Ireland.

## Features

- Sign up, log in and log out
- Add, edit, delete and search your own events
- See your events on a calendar
- Share an invite link for each event
- Reply to an invite with going, maybe or not going
- See the guest list for your events and the events you are going to

## Tech stack

| Part | Tools |
|---|---|
| Back-end | FastAPI, SQLAlchemy, Pydantic, SQLite |
| Front-end | React, Bootstrap, Axios, FullCalendar |
| Login | bcrypt for password hashing, PyJWT for login tokens |
| Testing | pytest, Jest, flake8 |
| Deployment | GitHub Actions, Terraform, AWS EC2, nginx |

## Folders

| Folder | What it holds |
|---|---|
| `backend` | The REST API and its tests |
| `frontend` | The React app and its tests |
| `deployment` | The Terraform files for AWS |
| `.github/workflows` | The deploy and destroy workflows |

## Run it on your computer

You need Python and Node.js. These commands are for Windows PowerShell.

**Back-end**

```powershell
cd backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

The API runs at http://localhost:8000 and its documentation is at http://localhost:8000/docs.

**Front-end**, in a second terminal

```powershell
cd frontend
npm install
npm start
```

The app opens at http://localhost:3000.

## Run the tests

There are 32 back-end tests and 12 front-end tests.

```powershell
cd backend
.\venv\Scripts\python.exe -m flake8 app tests
.\venv\Scripts\python.exe -m pytest -v tests
```

```powershell
cd frontend
npm test
```

## API routes

| Method | Route | What it does |
|---|---|---|
| POST | `/auth/register` | Sign up |
| POST | `/auth/login` | Log in and get a token |
| POST | `/events/` | Create an event |
| GET | `/events/` | Get all my events |
| GET | `/events/{event_id}` | Get one event |
| PUT | `/events/{event_id}` | Update an event |
| DELETE | `/events/{event_id}` | Delete an event |
| GET | `/search/?keyword=` | Search my events by title |
| GET | `/events/{event_id}/rsvps` | Get the guest list |
| GET | `/invites/` | Get the events I'm going to or might go to |
| GET | `/invites/{code}` | Open an invite |
| PUT | `/invites/{code}/rsvp` | Reply to an invite |

Every route in this table needs a login token, except sign up and log in.

## Deploy to AWS

1. Add `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` and `AWS_SESSION_TOKEN` as GitHub Actions secrets.
2. Run the **App deployment** workflow from the Actions tab.

The workflow runs all the tests first. If they pass, Terraform creates the server and a smoke test checks that the app is up.

To delete everything on AWS, run the destroy workflow and type `destroy` to confirm.

## Limitations

- The app uses HTTP, not HTTPS.
- The SQLite database is on the server, so the data is lost when the server is deleted.
- Everything runs on one server, so it does not scale automatically.
