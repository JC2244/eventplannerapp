// How dates read everywhere in the app

const format = (text, options) => new Date(text).toLocaleString('en-IE', options);

const DAY = { weekday: 'short', day: 'numeric', month: 'short' };
const TIME = { hour: '2-digit', minute: '2-digit', hour12: false };

export const dayOfMonth = (text) => format(text, { day: 'numeric' }); // 10
export const shortMonth = (text) => format(text, { month: 'short' }); // Dec

// "Thu 10 Dec, 18:00 to 21:00", or both dates if it ends on another day
export const timeRange = (event) => {
  const sameDay = event.start_time.slice(0, 10) === event.end_time.slice(0, 10);
  const start = `${format(event.start_time, DAY)}, ${format(event.start_time, TIME)}`;
  const end = format(event.end_time, TIME);
  return sameDay ? `${start} to ${end}` : `${start} to ${format(event.end_time, DAY)}, ${end}`;
};

export const isPast = (event) => new Date(event.end_time) < new Date();
