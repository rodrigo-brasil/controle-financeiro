import { useEffect } from 'react';
import { useLanguage } from '../text/LanguageContext.jsx';

const SHOWN_MS = 8000;

export function Toast({ toast, onClose }) {
  const { text } = useLanguage();

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onClose, SHOWN_MS);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  return (
    <div className="toast-area" role="status">
      {toast && (
        <div className="toast on-dark">
          <p>{toast.message}</p>
          {toast.undo && (
            <button
              type="button"
              className="link"
              onClick={() => {
                toast.undo();
                onClose();
              }}
            >
              {text.undo}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
