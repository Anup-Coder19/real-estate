import { Link } from 'react-router-dom';
import logo from '../../assets/logo.png';
import { APP_NAME } from '../../utils/constants.js';

export default function Logo({ size = 'size-10', showName = true, className = '', onClick }) {
  return (
    <Link to="/" onClick={onClick} aria-label={`${APP_NAME} home`} className={`inline-flex items-center gap-2 ${className}`}>
      <img src={logo} alt="" className={`${size} object-contain`} />
      {showName && <span className="font-display text-xl font-bold text-marigold">{APP_NAME}</span>}
    </Link>
  );
}