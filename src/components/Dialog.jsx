import { useEffect, useId, useRef } from 'react';
import { useLanguage } from '../text/LanguageContext.jsx';
import { Icon } from './Icon.jsx';

/** A form in a native dialog: the browser keeps the focus inside and closes it with Escape. */
export function Dialog({ title, onClose, onSubmit, onRemove, children }) {
  const { text } = useLanguage();
  const titleId = useId();
  const dialog = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => event.target === dialog.current && onClose()}
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(event.currentTarget);
        }}
      >
        <div className="dialog__head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="round" aria-label={text.close} onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        {children}
        <div className="dialog__foot">
          {onRemove && (
            <button type="button" className="button button--danger" onClick={onRemove}>
              {text.remove}
            </button>
          )}
          <button type="submit" className="button button--primary">
            {text.save}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export function Field({ label, hint, error, as: Control = 'input', ...props }) {
  const id = useId();
  const note = error ?? hint;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Control
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? `${id}-note` : undefined}
        {...props}
      />
      {note && (
        <p id={`${id}-note`} className={error ? 'field__error' : undefined}>
          {note}
        </p>
      )}
    </div>
  );
}

/** Puts the cursor in the first field with an error. Returns whether there was one. */
export function focusError(form, errors) {
  const name = Object.keys(errors).find((key) => errors[key]);
  if (name) form.elements[name].focus();
  return Boolean(name);
}
