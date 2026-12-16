import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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
  invite_code: 'abc123',
};

// Fill in one box on the form
const type = (label, value) => {
  fireEvent.change(screen.getByLabelText(label), { target: { value: value } });
};

// Log in and return one event before every test
beforeEach(() => {
  localStorage.setItem('username', 'joy');
  api.getEvents.mockResolvedValue([dinner]);
  api.getGoing.mockResolvedValue([]);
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


// Test that the form is emptied after adding an event
test('empties the form after adding an event', async () => {
  render(<App />);
  await screen.findByRole('heading', { name: 'Team dinner' });
  type('Event name', 'Book club');
  type('Starts', '2026-12-21T18:00');
  type('Ends', '2026-12-21T19:00');
  fireEvent.click(screen.getByRole('button', { name: 'Add event' }));
  await waitFor(() => expect(screen.getByLabelText('Event name')).toHaveValue(''));
});

// Test that the organiser sees the invite link and the guest list
test('shows the invite link and guest list', async () => {
  api.getReplies.mockResolvedValue([{ username: 'sam', status: 'going' }]);
  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: 'Invite guests' }));
  expect(await screen.findByText('sam: going')).toBeInTheDocument();
  expect(screen.getByLabelText('Invite link')).toHaveValue('http://localhost/?invite=abc123');
});

// Test that a guest can open an invite and reply
test('replies to an invite', async () => {
  window.history.pushState({}, '', '/?invite=abc123');
  api.getInvite.mockResolvedValue({ ...dinner, organiser: 'sam', my_reply: null });
  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: 'Going' }));
  expect(api.sendReply).toHaveBeenCalledWith('abc123', 'going');
  expect(await screen.findByText('Your reply: going')).toBeInTheDocument();
  window.history.pushState({}, '', '/');
});

// Test that a wrong invite link shows an error
test('shows an error for a wrong invite link', async () => {
  window.history.pushState({}, '', '/?invite=wrong');
  api.getInvite.mockRejectedValue(new Error('Not found'));
  render(<App />);
  expect(await screen.findByRole('alert')).toHaveTextContent('This invite link is not valid');
  window.history.pushState({}, '', '/');
});

// Test that events I'm going to show without Edit or Delete
test('shows events I am going to', async () => {
  api.getEvents.mockResolvedValue([]);
  api.getGoing.mockResolvedValue([{ ...dinner, organiser: 'sam', my_reply: 'going' }]);
  render(<App />);
  expect(await screen.findByRole('heading', { name: 'Team dinner' })).toBeInTheDocument();
  expect(screen.getByText('Hosted by sam · Your reply: going')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
});