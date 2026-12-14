import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import * as api from './api';

// Replace the real API with a pretend one
jest.mock('./api');

const dinner = {
  id: 1,
  title: 'Team dinner',
  location: 'Dublin',
  start_time: '2026-12-20T18:00:00',
  end_time: '2026-12-20T21:00:00',
};

// Fill in one box on the form
const type = (label, value) => {
  fireEvent.change(screen.getByLabelText(label), { target: { value: value } });
};

// Log in and return one event before every test
beforeEach(() => {
  localStorage.setItem('username', 'joy');
  api.getEvents.mockResolvedValue([dinner]);
});

// Test that the page shows the events from the API
test('shows my events', async () => {
  render(<App />);
  expect(await screen.findByRole('heading', { name: 'Team dinner' })).toBeInTheDocument();
});

// Test that the form rejects an end time before the start time
test('shows an error for a bad end time', async () => {
  render(<App />);
  await screen.findByRole('heading', { name: 'Team dinner' });
  type('Event name', 'Book club');
  type('Starts', '2026-12-21T18:00');
  type('Ends', '2026-12-21T17:00');
  fireEvent.click(screen.getByRole('button', { name: 'Add event' }));
  expect(screen.getByRole('alert')).toHaveTextContent('End time must be after the start time');
  expect(api.createEvent).not.toHaveBeenCalled();
});

// Test that a good event is sent to the API
test('adds an event', async () => {
  render(<App />);
  await screen.findByRole('heading', { name: 'Team dinner' });
  type('Event name', 'Book club');
  type('Description', 'Bring your book');
  type('Starts', '2026-12-21T18:00');
  type('Ends', '2026-12-21T19:00');
  fireEvent.click(screen.getByRole('button', { name: 'Add event' }));
  expect(api.createEvent).toHaveBeenCalledWith(expect.objectContaining({ description: 'Bring your book' }));
});

// Test that the login form shows first when nobody is logged in
test('asks me to log in', () => {
  localStorage.clear();
  render(<App />);
  expect(screen.getByRole('button', { name: 'Log in' })).toBeInTheDocument();
  expect(api.getEvents).not.toHaveBeenCalled();
});

// Test that logging in shows my events
test('logs in and shows my events', async () => {
  localStorage.clear();
  render(<App />);
  type('Username', 'joy');
  type('Password', 'secret123');
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
  expect(await screen.findByRole('heading', { name: 'Team dinner' })).toBeInTheDocument();
  expect(api.login).toHaveBeenCalledWith('joy', 'secret123');
});

// Test that the wrong password shows an error
test('shows an error for a wrong password', async () => {
  localStorage.clear();
  api.login.mockRejectedValue({ response: { data: { detail: 'Wrong username or password' } } });
  render(<App />);
  type('Username', 'joy');
  type('Password', 'wrongpassword');
  fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Wrong username or password');
});

// Test that logging out goes back to the login form
test('logs out', async () => {
  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: 'Log out' }));
  expect(screen.getByRole('button', { name: 'Log in' })).toBeInTheDocument();
});