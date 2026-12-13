import React, { useState } from 'react';

// Form for adding or editing an event
function EventForm({ event, onSave }) {
  const [title, setTitle] = useState(event?.title ?? '');
  const [description, setDescription] = useState(event?.description ?? '');
  const [location, setLocation] = useState(event?.location ?? '');
  const [startTime, setStartTime] = useState(event?.start_time.slice(0, 16) ?? '');
  const [endTime, setEndTime] = useState(event?.end_time.slice(0, 16) ?? '');
  const [error, setError] = useState('');

    // Send the new event when the form is submitted
    const handleSubmit = (e) => {
    e.preventDefault();

    // Check the times before sending
    if (endTime <= startTime) {
      setError('End time must be after the start time');
      return;
    }
    setError('');

    onSave({ title: title, description: description, location: location, start_time: startTime, end_time: endTime });
  };

  // Render the form
  return (
    <form className="card p-3 mb-4" onSubmit={handleSubmit}>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      <label className="form-label" htmlFor="title">Event name</label>
      <input id="title" className="form-control mb-3" value={title} onChange={(e) => setTitle(e.target.value)} required />

      <label className="form-label" htmlFor="description">Description</label>
      <textarea id="description" className="form-control mb-3" rows="3" maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} />

      <label className="form-label" htmlFor="location">Location</label>
      <input id="location" className="form-control mb-3" value={location} onChange={(e) => setLocation(e.target.value)} />

      <label className="form-label" htmlFor="start">Starts</label>
      <input id="start" type="datetime-local" className="form-control mb-3" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />

      <label className="form-label" htmlFor="end">Ends</label>
      <input id="end" type="datetime-local" className="form-control mb-3" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />

      <button className="btn btn-primary">{event ? 'Save changes' : 'Add event'}</button>
    </form>
  );
}

export default EventForm;