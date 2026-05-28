import React from 'react';

const cx = (...classes) => classes.filter(Boolean).join(' ');

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  onClick,
  className = '',
  type = 'button',
}) => {
  const variants = {
    primary:
      'bg-[#0a66c2] text-white shadow-[0_12px_24px_rgba(10,102,194,0.22)] hover:bg-[#004182]',
    secondary: 'bg-slate-900 text-white hover:bg-slate-800',
    subtle: 'bg-slate-100 text-slate-700 hover:bg-slate-200',
    outline: 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700',
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
  };

  const sizes = {
    sm: 'h-9 px-4 text-sm',
    md: 'h-11 px-5 text-sm',
    lg: 'h-12 px-6 text-base',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition duration-200 disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        sizes[size],
        className
      )}
    >
      {children}
    </button>
  );
};

export const Card = ({
  children,
  className = '',
  title,
  subtitle,
  action,
  padded = true,
}) => {
  return (
    <section
      className={cx(
        'rounded-[28px] border border-white/70 bg-white/92 shadow-[0_18px_45px_rgba(15,23,42,0.08)] backdrop-blur-sm',
        padded && 'p-6',
        className
      )}
    >
      {(title || subtitle || action) && (
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            {title && <h2 className="text-lg font-semibold text-slate-900">{title}</h2>}
            {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
};

const fieldBaseClasses =
  'w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0a66c2] focus:ring-4 focus:ring-[#0a66c2]/10';

export const Input = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  helper,
  className = '',
  ...props
}) => {
  return (
    <div className={cx('flex flex-col gap-2', className)}>
      {label && (
        <label htmlFor={name} className="text-sm font-semibold text-slate-700">
          {label}
          {required && <span className="text-rose-500"> *</span>}
        </label>
      )}
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={cx(fieldBaseClasses, error && 'border-rose-400 focus:ring-rose-200')}
        {...props}
      />
      {error ? (
        <p className="text-sm text-rose-600">{error}</p>
      ) : helper ? (
        <p className="text-xs text-slate-500">{helper}</p>
      ) : null}
    </div>
  );
};

export const Textarea = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  error,
  required = false,
  helper,
  className = '',
  rows = 4,
  ...props
}) => {
  return (
    <div className={cx('flex flex-col gap-2', className)}>
      {label && (
        <label htmlFor={name} className="text-sm font-semibold text-slate-700">
          {label}
          {required && <span className="text-rose-500"> *</span>}
        </label>
      )}
      <textarea
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        required={required}
        className={cx(fieldBaseClasses, 'resize-none', error && 'border-rose-400 focus:ring-rose-200')}
        {...props}
      />
      {error ? (
        <p className="text-sm text-rose-600">{error}</p>
      ) : helper ? (
        <p className="text-xs text-slate-500">{helper}</p>
      ) : null}
    </div>
  );
};

export const Select = ({
  label,
  name,
  value,
  onChange,
  options = [],
  placeholder,
  error,
  required = false,
  helper,
  className = '',
  ...props
}) => {
  return (
    <div className={cx('flex flex-col gap-2', className)}>
      {label && (
        <label htmlFor={name} className="text-sm font-semibold text-slate-700">
          {label}
          {required && <span className="text-rose-500"> *</span>}
        </label>
      )}
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className={cx(fieldBaseClasses, error && 'border-rose-400 focus:ring-rose-200')}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value ?? option} value={option.value ?? option}>
            {option.label ?? option}
          </option>
        ))}
      </select>
      {error ? (
        <p className="text-sm text-rose-600">{error}</p>
      ) : helper ? (
        <p className="text-xs text-slate-500">{helper}</p>
      ) : null}
    </div>
  );
};

export const Toggle = ({ checked, onChange, label, description }) => {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
      <div>
        <p className="text-sm font-semibold text-slate-800">{label}</p>
        {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
      </div>
      <span
        className={cx(
          'relative mt-0.5 inline-flex h-6 w-11 items-center rounded-full transition',
          checked ? 'bg-[#0a66c2]' : 'bg-slate-300'
        )}
      >
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer sr-only"
        />
        <span
          className={cx(
            'inline-block h-5 w-5 transform rounded-full bg-white shadow transition',
            checked ? 'translate-x-5' : 'translate-x-1'
          )}
        />
      </span>
    </label>
  );
};

export const Badge = ({ children, tone = 'default', className = '' }) => {
  const tones = {
    default: 'bg-slate-100 text-slate-700',
    brand: 'bg-[#0a66c2]/10 text-[#0a66c2]',
    success: 'bg-emerald-100 text-emerald-700',
    warning: 'bg-amber-100 text-amber-700',
    danger: 'bg-rose-100 text-rose-700',
    muted: 'bg-white text-slate-500 border border-slate-200',
  };

  return (
    <span
      className={cx(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold',
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
};

export const EmptyState = ({ title, description, action }) => {
  return (
    <Card className="text-center">
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-2xl">
        *
      </div>
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
};

export const Modal = ({ isOpen, title, children, onClose, footer }) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 backdrop-blur-sm">
      <Card className="w-full max-w-2xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            x
          </button>
        </div>
        <div>{children}</div>
        {footer && <div className="mt-6 flex justify-end gap-3">{footer}</div>}
      </Card>
    </div>
  );
};

export const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-[3px]',
    lg: 'h-12 w-12 border-4',
  };

  return (
    <div
      className={cx(
        'animate-spin rounded-full border-slate-200 border-t-[#0a66c2]',
        sizes[size],
        className
      )}
    />
  );
};

export const Alert = ({ type = 'info', message, onClose, className = '' }) => {
  const types = {
    info: 'border-sky-200 bg-sky-50 text-sky-700',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    warning: 'border-amber-200 bg-amber-50 text-amber-700',
    error: 'border-rose-200 bg-rose-50 text-rose-700',
  };

  return (
    <div
      className={cx(
        'flex items-start justify-between gap-4 rounded-2xl border px-4 py-3 text-sm',
        types[type],
        className
      )}
    >
      <p>{message}</p>
      {onClose && (
        <button type="button" onClick={onClose} className="font-semibold text-current">
          x
        </button>
      )}
    </div>
  );
};
