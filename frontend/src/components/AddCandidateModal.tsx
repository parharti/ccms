import React, { useState } from 'react';
import { AlertTriangle, Loader2, UserPlus } from 'lucide-react';
import { Modal } from './ui/Modal';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Candidate } from '../types';

interface Props {
  profileId?: string;
  onClose: () => void;
}

/**
 * Manually add ONE candidate to a profile (walk-ins / late applications),
 * with their declared details and document PDFs. Documents are optional,
 * but without them screening will skip the candidate as "no documents".
 */
export const AddCandidateModal: React.FC<Props> = ({ profileId, onClose }) => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    external_id: '', name: '', email: '', phone: '',
    dob: '', gender: '', category: '', declared_info: '',
  });
  const [files, setFiles] = useState<FileList | null>(null);
  const [error, setError] = useState<string | null>(null);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const addCandidate = useMutation<Candidate, Error, void>({
    mutationFn: () => {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v.trim()) fd.append(k, v.trim());
      });
      if (files) Array.from(files).forEach((f) => fd.append('documents', f));
      return api.post(`/jd/profiles/${profileId}/candidates/single`, fd, { isFormData: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['candidates', profileId] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
      onClose();
    },
    onError: (e: any) => setError(e?.detail || e?.message || 'Failed to add the candidate.'),
  });

  return (
    <Modal title="Add candidate" icon={<UserPlus className="ic" />} onClose={onClose}>
      <form className="stack" onSubmit={(e) => { e.preventDefault(); setError(null); addCandidate.mutate(); }}>
        <label className="field"><span className="label">Candidate ID *</span>
          <input className="input" required value={form.external_id} onChange={set('external_id')} placeholder="e.g. IHM/JA/1900/10001" /></label>
        <div className="grid2">
          <label className="field"><span className="label">Full name</span><input className="input" value={form.name} onChange={set('name')} /></label>
          <label className="field"><span className="label">Email</span><input className="input" type="email" value={form.email} onChange={set('email')} /></label>
          <label className="field"><span className="label">Phone</span><input className="input" value={form.phone} onChange={set('phone')} /></label>
          <label className="field"><span className="label">DOB</span><input className="input" value={form.dob} onChange={set('dob')} placeholder="YYYY-MM-DD" /></label>
          <label className="field"><span className="label">Gender</span><input className="input" value={form.gender} onChange={set('gender')} /></label>
          <label className="field"><span className="label">Category</span><input className="input" value={form.category} onChange={set('category')} placeholder="UR / SC / ST / OBC / EWS" /></label>
        </div>
        <label className="field"><span className="label">Declared qualifications and experience</span>
          <textarea className="textarea" rows={3} value={form.declared_info} onChange={set('declared_info')} placeholder="What the candidate claims. Screening verifies this against the documents." /></label>
        <div className="field"><span className="label">Documents (PDFs: certificates, experience letters, resume)</span>
          <input type="file" multiple accept=".pdf,image/*" onChange={(e) => setFiles(e.target.files)} />
          <span className="hint">Without documents the candidate is stored but skipped by screening (marked “no documents”).</span></div>
        {error && <div className="note note-danger" role="alert"><AlertTriangle className="ic" /><span>{error}</span></div>}
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={addCandidate.isPending || !form.external_id.trim()}>
            {addCandidate.isPending ? <><Loader2 className="ic spin" />Adding…</> : 'Add candidate'}
          </button>
        </div>
      </form>
    </Modal>
  );
};
