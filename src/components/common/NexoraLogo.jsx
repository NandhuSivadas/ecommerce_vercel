export default function NexoraLogo({ dark = false, size = 'md' }) {
  const iconDim = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textClass =
    size === 'sm'
      ? 'text-lg'
      : size === 'lg'
      ? 'text-2xl'
      : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg className={iconDim} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <rect width="64" height="64" rx="16" fill={dark ? '#1E293B' : '#0B1220'} />
        <path
          d="M18 46V18L34 36V18"
          stroke="#FFFFFF"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M38 18L48 46" stroke="#3B82F6" strokeWidth="5.5" strokeLinecap="round" />
        <circle cx="48" cy="20" r="4" fill="#6366F1" />
      </svg>
      <span className={`font-display font-extrabold tracking-tight ${textClass} ${dark ? 'text-white' : 'text-slate-950'}`}>
        NEX<span className="text-blue-600">ORA</span>
      </span>
    </span>
  );
}
