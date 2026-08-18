const Spinner = ({ size = 'md', className = '', style = {} }) => {
  const sizeClass =
    size === 'sm' ? 'spinner-sm' : size === 'lg' ? 'spinner-lg' : size === 'xl' ? 'spinner-xl' : '';

  return (
    <span
      className={['spinner', sizeClass, className].filter(Boolean).join(' ')}
      style={style}
      role="status"
      aria-label="Loading"
    />
  );
};

export const PageSpinner = ({ message = 'Loading…' }) => (
  <div className="spinner-page">
    <Spinner size="xl" style={{ color: 'var(--primary)' }} />
    <span style={{ color: 'var(--neutral-500)', fontSize: 'var(--font-sm)' }}>
      {message}
    </span>
  </div>
);

export default Spinner;
