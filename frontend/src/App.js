import React, { useEffect, useState } from 'react';
import { getEvents, deleteEvent, createEvent, updateEvent, searchEvents, logout, getGoing } from './api';
import EventForm from './EventForm';
import EventCalendar from './EventCalendar';
import Navbar from './Navbar';
import LoginForm from './LoginForm';
import InvitePage from './InvitePage';
import InviteBox from './InviteBox';

function App() {
  const [events, setEvents] = useState([]);
  // Store the event being edited, or null when adding a new one
  const [editing, setEditing] = useState(null);
  const [keyword, setKeyword] = useState('');
  // Store who is logged in, or null when nobody is
  const [username, setUsername] = useState(localStorage.getItem('username'));
  // Change this number to empty the form after adding an event
  const [formKey, setFormKey] = useState(0);
  // Read the invite code from a link like /?invite=abc123
  const inviteCode = new URLSearchParams(window.location.search).get('invite');
    // Store the events I'm going to or might go to
  const [going, setGoing] = useState([]);

  // Fetch events from the backend API after logging in
  useEffect(() => {
    const fetchEvents = async () => {
      setEvents(await getEvents());
      setGoing(await getGoing());
    };
    if (username) {
      fetchEvents();
    }
  }, [username]);

  // Log out and clear the page
  const handleLogout = () => {
    logout();
    setUsername(null);
    setEvents([]);
    setGoing([]);
    setEditing(null);
    setKeyword('');
  };

  // Delete event
  const removeEvent = async (id) => {
    await deleteEvent(id);
    setEvents(events.filter((event) => event.id !== id));
  };

   // Save the event and refresh the list
  const addEvent = async (event) => {
    if (editing) {
      await updateEvent(editing.id, event);
      setEditing(null);
    } else {
      await createEvent(event);
      setFormKey(formKey + 1);
    }
    setEvents(await getEvents());
  };

  // Show only the events that match the search
  const handleSearch = async (e) => {
    e.preventDefault();
    setEvents(await searchEvents(keyword));
  };

// Show the login form when nobody is logged in
  if (!username) {
    return (
      <>
        <Navbar />
        <main className="container events">
          <LoginForm onLogin={setUsername} />
        </main>
      </>
    );
  }

  // Show the invite page when someone opens an invite link
  if (inviteCode) {
    return (
      <>
        <Navbar username={username} onLogout={handleLogout} />
        <main className="container events">
          <InvitePage code={inviteCode} username={username} />
        </main>
      </>
    );
  }

  // Render the page
  return (
    <>
      <Navbar username={username} onLogout={handleLogout} />
      <main className="container events">
        <div className="row g-4">
          {/* Form on the left */}
          <div className="col-lg-4">
            <h2 className="h4 mb-3">{editing ? 'Edit event' : 'Add an event'}</h2>
            <EventForm key={editing?.id ?? `new-${formKey}`} event={editing} onSave={addEvent} />
          </div>

          {/* Search and events on the right */}
          <div className="col-lg-8">
            <h1 className="h4 mb-3">My events</h1>
            <form className="d-flex gap-2 mb-3" onSubmit={handleSearch}>
              <input className="form-control" aria-label="Search events" placeholder="Search events" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
              <button className="btn btn-dark">Search</button>
            </form>
            {events.map((event) => (
              <div className="card event-card p-3 mb-3" key={event.id}>
                <div className="d-flex justify-content-between align-items-center gap-3">
                  <div>
                    <h2 className="h5">{event.title}</h2>
                    {event.description && <p className="mb-1">{event.description}</p>}
                    <p className="mb-0">{event.location}</p>
                    <p className="mb-0">{new Date(event.start_time).toLocaleString('en-IE', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                  </div>
                  <div className="d-flex gap-2">
                    <button className="btn btn-outline-secondary btn-sm" onClick={() => setEditing(event)}>Edit</button>
                    <button className="btn btn-outline-danger btn-sm" onClick={() => removeEvent(event.id)}>Delete</button>
                  </div>
                </div>
                <InviteBox event={event} />
              </div>
            ))}   
            {/* Events I'm going to, with no Edit or Delete */}
            {going.length > 0 && (
              <>
                <h2 className="h4 mt-4 mb-3">Going to</h2>
                {going.map((event) => (
                  <div className="card going-card p-3 mb-3" key={event.invite_code}>
                    <h2 className="h5">{event.title}</h2>
                    {event.description && <p className="mb-1">{event.description}</p>}
                    <p className="mb-0">{event.location}</p>
                    <p className="mb-0">{new Date(event.start_time).toLocaleString('en-IE', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                    <p className="text-muted mb-0">Hosted by {event.organiser} · Your reply: {event.my_reply}</p>
                    <a href={`/?invite=${event.invite_code}`}>Change reply</a>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Calendar across the full width */}
        <h2 className="h4 mt-5 mb-3">Calendar</h2>
        <div className="card p-3">
          <EventCalendar events={[...events, ...going]} />
        </div>
      </main>
    </>
  );
}

export default App;