import axios from 'axios';

// Use the same address as the page, on port 8000
const API = `http://${window.location.hostname}:8000`;

// Fetches the list of events from the backend API
export const getEvents = async () => {
  const response = await axios.get(`${API}/events/`, withToken());
  return response.data;
};

// Deletes one event
export const deleteEvent = async (id) => {
  await axios.delete(`${API}/events/${id}`, withToken());
};

// Saves a new event
export const createEvent = async (event) => {
  await axios.post(`${API}/events/`, event, withToken());
};

// Updates one event
export const updateEvent = async (id, event) => {
  await axios.put(`${API}/events/${id}`, event, withToken());
};

// Search events by title
export const searchEvents = async (keyword) => {
    const response = await axios.get(`${API}/search/`, { ...withToken(), params: { keyword: keyword } });
  return response.data;
};

// Get the login token to send with each request
const withToken = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
});

// Log out when the token has run out
axios.interceptors.response.use(null, (error) => {
  if (error.response?.status === 401 && localStorage.getItem('token')) {
    logout();
    window.location.reload();
  }
  return Promise.reject(error);
});

// Creates a new account
export const register = async (username, password) => {
  await axios.post(`${API}/auth/register`, { username, password });
};

// Logs in and saves the token in the browser
export const login = async (username, password) => {
  const form = new URLSearchParams({ username, password });
  const response = await axios.post(`${API}/auth/login`, form);
  localStorage.setItem('token', response.data.access_token);
  localStorage.setItem('username', username);
};

// Removes the token from the browser
export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('username');
};


// Opens an invite
export const getInvite = async (code) => {
  const response = await axios.get(`${API}/invites/${code}`, withToken());
  return response.data;
};

// Sends a reply to an invite
export const sendReply = async (code, status) => {
  await axios.put(`${API}/invites/${code}/rsvp`, { status: status }, withToken());
};

// Fetches the guest list for one of my events
export const getReplies = async (id) => {
  const response = await axios.get(`${API}/events/${id}/rsvps`, withToken());
  return response.data;
};

// Fetches the events I'm going to or might go to
export const getGoing = async () => {
  const response = await axios.get(`${API}/invites/`, withToken());
  return response.data;
};