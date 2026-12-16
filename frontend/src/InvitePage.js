import React, { useEffect, useState } from 'react';
import { getInvite, sendReply } from './api';

// The page a guest sees when they open an invite link
function InvitePage({ code, username }) {
  const [invite, setInvite] = useState(null);
  const [error, setError] = useState('');

  // Fetch the event for this invite code
  useEffect(() => {
    const fetchInvite = async () => {
      try {
        setInvite(await getInvite(code));
      } catch (err) {
        setError('This invite link is not valid');
      }
    };
    fetchInvite();
  }, [code]);

  // Save the guest's reply
  const reply = async (status) => {
    await sendReply(code, status);
    setInvite({ ...invite, my_reply: status });
  };

  // Show an error for a wrong link
  if (error) {
    return (
      <div className="card p-4">
        <div className="alert alert-danger" role="alert">{error}</div>
        <a href="/">Go to my events</a>
      </div>
    );
  }

  // Wait for the invite to load
  if (!invite) {
    return <p>Loading...</p>;
  }

  // Render the invite
  return (
    <div className="card event-card p-4">
      <p className="mb-1">{invite.organiser} invited you to</p>
      <h1 className="h3">{invite.title}</h1>
      {invite.description && <p className="mb-1">{invite.description}</p>}
      <p className="mb-0">{invite.location}</p>
      <p>{new Date(invite.start_time).toLocaleString('en-IE', { dateStyle: 'medium', timeStyle: 'short' })}</p>

      {invite.organiser === username ? (
        <p className="alert alert-info">This is your event, so share the link with your guests</p>
      ) : (
        <>
          <p className="fw-bold mb-2">Are you going?</p>
          <div className="d-flex flex-wrap gap-2">
            {['going', 'maybe', 'not going'].map((status) => (
              <button
                key={status}
                className={invite.my_reply === status ? 'btn btn-primary' : 'btn btn-outline-secondary'}
                onClick={() => reply(status)}
              >
                {status[0].toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
          {invite.my_reply && <p className="mt-3 mb-0">Your reply: {invite.my_reply}</p>}
        </>
      )}

      <a href="/" className="mt-3">Go to my events</a>
    </div>
  );
}

export default InvitePage;