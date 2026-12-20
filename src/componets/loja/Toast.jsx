import React from 'react';

const Toast = ({ toast, onAction }) => (
  <div className="lt-toast-region" role="status" aria-live="polite">
    {toast && (
      <div key={toast.id} className="lt-toast">
        <i className="fa-solid fa-circle-check" aria-hidden="true"></i>
        <span className="lt-toast__text">{toast.text}</span>
        <button type="button" onClick={onAction}>Ver lista</button>
      </div>
    )}
  </div>
);

export default Toast;
