import axios from 'axios';

// Use the same address as the page, on port 8000
const API = `http://${window.location.hostname}:8000`;

// Fetches the list of events from the backend API
export const getEvents = async () => {
  const response = await axios.get(`${API}/events/`);
  return response.data;
};

// Deletes one event
export const deleteEvent = async (id) => {
  await axios.delete(`${API}/events/${id}`);
};

// Saves a new event
export const createEvent = async (event) => {
  await axios.post(`${API}/events/`, event);
};

// Updates one event
export const updateEvent = async (id, event) => {
  await axios.put(`${API}/events/${id}`, event);
};

// Search events by title
export const searchEvents = async (keyword) => {
  const response = await axios.get(`${API}/search/`, { params: { keyword: keyword } });
  return response.data;
};