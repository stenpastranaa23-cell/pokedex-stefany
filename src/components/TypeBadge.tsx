import { typeInfo } from '../types';

const TypeBadge = ({ type, size = 'md' }: { type: string; size?: 'sm' | 'md' }) => {
  const { es, color } = typeInfo(type);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold border border-white/20 shadow-sm ${
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-4 py-1.5 text-sm'
      }`}
      style={{ background: `linear-gradient(135deg, ${color}, ${color}bb)`, boxShadow: `0 4px 14px -4px ${color}` }}
    >
      <span className="size-1.5 rounded-full bg-white/90" />
      {es}
    </span>
  );
};

export default TypeBadge;
