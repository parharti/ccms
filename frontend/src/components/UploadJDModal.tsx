import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Loader2, Upload } from 'lucide-react';
import { Modal } from './ui/Modal';
import { useToast } from './ui/Toast';
import { useUploadJD } from '../hooks/useJobProfiles';
import { ApiError } from '../context/AuthContext';

/** The JD upload dialog opened from "Upload JD" (top bar and empty states). */
export function UploadJDModal({ onClose }: { onClose: () => void }) {
  const upload = useUploadJD();
  const toast = useToast();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const send = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      const r = await upload.mutateAsync(file);
      onClose();
      if (r.is_duplicate) toast('Already uploaded', 'Showing the existing job profile(s) instead of creating duplicates.', 'info');
      else toast('JD parsed', `${r.post_count} job profile${r.post_count === 1 ? '' : 's'} created.`);
      r.validation_warnings.forEach((w) => toast('Check this', w, 'warning'));
      navigate('/recruitment');
    } catch (err) {
      setError(err instanceof ApiError ? err.detail : 'Upload failed. Please try again.');
    }
  };

  return (
    <Modal title="Upload JD" icon={<Upload className="ic" />} onClose={onClose}
      footer={<button className="btn btn-secondary" type="button" onClick={onClose}>Cancel</button>}>
      <p className="small muted">Posts, criteria and age relaxation rules are extracted automatically.</p>
      {upload.isPending ? (
        <div className="drop">
          <div className="slot-ic"><Loader2 className="ic spin" /></div>
          <strong>Parsing JD…</strong>
          <span className="small muted">Reading posts, criteria and relaxation rules.</span>
        </div>
      ) : (
        <label className={`drop ${drag ? 'drag' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); send(e.dataTransfer.files?.[0]); }}>
          <div className="slot-ic"><Upload className="ic" /></div>
          <strong>Drop the JD PDF here</strong>
          <span className="small muted">One job profile is created per post in the JD.</span>
          <span className="slot-browse">Browse</span>
          <input ref={input} type="file" hidden accept="application/pdf" onChange={(e) => { send(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
      )}
      {error && <div className="note note-danger" role="alert"><AlertTriangle className="ic" /><span>{error}</span></div>}
    </Modal>
  );
}
