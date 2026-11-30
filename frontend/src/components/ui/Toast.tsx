import React, { createContext, useCallback, useContext, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

type Tone = 'success' | 'warning' | 'danger' | 'info';
interface ToastItem { id: number; title: string; desc?: string; tone: Tone; out?: boolean }
type ToastFn = (title: string, desc?: string, tone?: Tone) => void;

const ToastContext = createContext<ToastFn>(() => {});
export const useToast = () => useContext(ToastContext);

const ICONS = { success: CheckCircle2, warning: AlertTriangle, danger: XCircle, info: Info };
const CLASS = { success: 'pass', warning: 'review', danger: 'fail', info: 'muted' };

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const toast = useCallback<ToastFn>((title, desc, tone = 'success') => {
    const id = Date.now() + Math.random();
    setItems((xs) => [...xs, { id, title, desc, tone }]);
    setTimeout(() => setItems((xs) => xs.map((x) => (x.id === id ? { ...x, out: true } : x))), 4200);
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 4400);
  }, []);
  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => {
          const Ic = ICONS[t.tone];
          return (
            <div key={t.id} className={`toast ${t.out ? 'out' : ''}`}>
              <span className={CLASS[t.tone]}><Ic className="ic" /></span>
              <div><strong>{t.title}</strong>{t.desc && <span className="d">{t.desc}</span>}</div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
