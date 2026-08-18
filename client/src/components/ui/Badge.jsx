const colorMap = {
  blue:   'badge-blue',
  green:  'badge-green',
  orange: 'badge-orange',
  red:    'badge-red',
  purple: 'badge-purple',
  gray:   'badge-gray',
  teal:   'badge-teal',
};

// Auto-assign color by category name
const categoryColor = {
  academic:       'blue',
  administrative: 'purple',
  hostel:         'teal',
  canteen:        'orange',
  cafeteria:      'orange',
  sports:         'green',
  medical:        'red',
  library:        'blue',
  parking:        'gray',
  lab:            'blue',
  auditorium:     'purple',
  gym:            'green',
  default:        'gray',
};

const Badge = ({ children, color, category, className = '' }) => {
  let resolvedColor = color;
  if (!resolvedColor && category) {
    resolvedColor =
      categoryColor[category?.toLowerCase()] || categoryColor.default;
  }
  if (!resolvedColor) resolvedColor = 'gray';

  const colorClass = colorMap[resolvedColor] || 'badge-gray';

  return (
    <span className={['badge', colorClass, className].filter(Boolean).join(' ')}>
      {children}
    </span>
  );
};

export default Badge;
