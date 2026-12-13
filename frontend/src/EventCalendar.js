import React from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';

// Show the events on a monthly calendar
function EventCalendar({ events }) {
  // Rename the fields to the ones FullCalendar expects
  const calendarEvents = events.map((event) => ({
    title: event.title,
    start: event.start_time,
    end: event.end_time,
  }));

  // Render the calendar
  return (
    <FullCalendar
      plugins={[dayGridPlugin]}
      initialView="dayGridMonth"
      firstDay={1}
      events={calendarEvents}
    />
  );
}

export default EventCalendar;