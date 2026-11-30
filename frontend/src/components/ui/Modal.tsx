import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  title: string;
  icon?: React.ReactNode;
  wide?: boolean;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/** Centered dialog with the scrim, Escape to close and the mockup's open animation. */
export function Modal({ title, icon, wide, onClose, children, footer }: ModalProps) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const raf = requestAnimationFrame(() => setOpen(true));
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => { cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey); };
  }, [onClose]);
  return (
    <div>
      <div className={`scrim ${open ? 'open' : ''}`} onClick={onClose} />
      <div className="modal-wrap">
        <div className={`modal ${wide ? 'wide' : ''} ${open ? 'open' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
          <div className="modal-head">
            <h2>{icon}{title}</h2>
            <button className="btn btn-ghost btn-icon" type="button" onClick={onClose} aria-label="Close"><X className="ic" /></button>
          </div>
          <div className="modal-body">{children}</div>
          {footer && <div className="modal-foot">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
