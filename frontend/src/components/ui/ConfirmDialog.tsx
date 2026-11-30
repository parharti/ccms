import { Modal } from './Modal';

interface Props {
  title: string;
  body: string;
  confirm: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Styled replacement for window.confirm. */
export function ConfirmDialog({ title, body, confirm, danger = true, busy, onConfirm, onClose }: Props) {
  return (
    <Modal title={title} onClose={onClose}
      footer={<>
        <button className="btn btn-secondary" type="button" onClick={onClose} autoFocus>Cancel</button>
        <button className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} type="button" onClick={onConfirm} disabled={busy}>{busy ? 'Working…' : confirm}</button>
      </>}>
      <p className="small fg" style={{ whiteSpace: 'pre-line' }}>{body}</p>
    </Modal>
  );
}
