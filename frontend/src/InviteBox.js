import React, { useRef, useState } from 'react';
import { getReplies } from './api';

// The invite link and guest list under one of my events
function InviteBox({ event }) {
  const [open, setOpen] = useState(false);
  const [replies, setReplies] = useState([]);
  const [copied, setCopied] = useState(false);
  const linkBox = useRef(null);
  const link = `${window.location.origin}/?invite=${event.invite_code}`;

  // Show or hide the box, and fetch the guest list when it opens
  const toggle = async () => {
    if (!open) {
      setReplies(await getReplies(event.id));
    }
    setOpen(!open);
  };

  // Copy the link, which also works on http pages
  const copyLink = () => {
    linkBox.current.select();
    document.execCommand('copy');
    setCopied(true);
  };

  // Render the button and the box
  return (
    <div className="mt-2">
      <button className="btn btn-link p-0" onClick={toggle}>
        {open ? 'Hide invite' : 'Invite guests'}
      </button>
      {open && (
        <div className="mt-2">
          <label className="form-label" htmlFor={`link-${event.id}`}>Invite link</label>
          <div className="d-flex gap-2">
            <input id={`link-${event.id}`} ref={linkBox} className="form-control" value={link} readOnly />
            <button className="btn btn-dark" onClick={copyLink}>{copied ? 'Copied' : 'Copy link'}</button>
          </div>
          <p className="fw-bold mt-3 mb-1">Guest list</p>
          {replies.length === 0 ? (
            <p className="mb-0">No replies yet</p>
          ) : (
            <ul className="mb-0">
              {replies.map((reply) => (
                <li key={reply.username}>{reply.username}: {reply.status}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default InviteBox;