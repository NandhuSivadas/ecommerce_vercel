import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { useStore } from '../../context/StoreContext.jsx';

export default function ToastBanner() {
  const { toast } = useStore();
  if (!toast) return null;

  const styles =
    toast.type === 'error'
      ? 'border-rose-200 bg-rose-50 text-rose-900'
      : toast.type === 'info'
      ? 'border-slate-200 bg-white text-slate-900'
      : 'border-emerald-200 bg-emerald-50 text-emerald-950';

  const Icon =
    toast.type === 'error' ? AlertCircle : toast.type === 'info' ? Info : CheckCircle2;

  return (
    <div className="fixed right-4 top-20 z-50 animate-[fadeIn_0.2s_ease-out]">
      <div
        className={`flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${styles}`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
