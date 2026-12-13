import React, { useEffect, useState } from 'react';
import { getEvents, deleteEvent, createEvent, updateEvent, searchEvents } from './api';
import EventForm from './EventForm';
import EventCalendar from './EventCalendar';
import Navbar from './Navbar';

function App() {
  const [events, setEvents] = useState([]);
  // Store the event being edited, or null when adding a new one
  const [editing, setEditing] = useState(null);
  const [keyword, setKeyword] = useState('');

  // Fetch events from the backend API when the component mounts
  useEffect(() => {
    const fetchEvents = async () => {
      setEvents(await getEvents());
    };
    fetchEvents();
  }, []);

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
    }
    setEvents(await getEvents());
  };

  // Show only the events that match the search
  const handleSearch = async (e) => {
    e.preventDefault();
    setEvents(await searchEvents(keyword));
  };

  // Render the page
  return (
    <>
      <Navbar />
      <main className="container events">
        <div className="row g-4">
          {/* Form on the left */}
          <div className="col-lg-4">
            <h2 className="h4 mb-3">{editing ? 'Edit event' : 'Add an event'}</h2>
            <EventForm key={editing?.id ?? 'new'} event={editing} onSave={addEvent} />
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
              </div>
            ))}
          </div>
        </div>

        {/* Calendar across the full width */}
        <h2 className="h4 mt-5 mb-3">Calendar</h2>
        <div className="card p-3">
          <EventCalendar events={events} />
        </div>
      </main>
    </>
  );
}

export default App;