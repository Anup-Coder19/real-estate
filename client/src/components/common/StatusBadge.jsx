import { STATUS_LABEL, STATUS_STYLE } from '../../utils/constants.js';

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLE[status] || 'bg-line text-muted'}`}>
      {STATUS_LABEL[status] || status}
    </span>
  );
}
