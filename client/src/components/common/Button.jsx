import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-marigold text-brand hover:brightness-95',
  accent: 'bg-marigold text-brand hover:brightness-95',
  dark: 'bg-brand text-white hover:bg-brand-dark',
  secondary: 'border border-line bg-white text-ink hover:border-marigold',
  ghost: 'text-ink hover:bg-brand-soft',
  onDark: 'border border-white/30 text-white hover:border-marigold hover:text-marigold',
  ghostOnDark: 'text-white hover:text-marigold',
  danger: 'bg-danger text-white hover:brightness-90',
};
const SIZES = { sm: 'px-3 py-1.5 text-sm', md: 'px-4 py-2.5 text-[15px]', lg: 'px-6 py-3 text-base' };

// <Button to="/x"> renders a router link, otherwise a <button>
export default function Button({ variant = 'primary', size = 'md', loading = false, to, className = '', children, ...props }) {
  const cls = `inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${className}`;
  if (to) return <Link to={to} className={cls} {...props}>{children}</Link>;
  return (
    <button className={cls} disabled={loading || props.disabled} {...props}>
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}