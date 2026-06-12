import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: { label: string; onClick: () => void };
}

export default function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
        <Icon className="w-8 h-8 text-slate-400" />
      </div>
      <h3 className="text-slate-900 font-semibold text-lg mb-1">{title}</h3>
      <p className="text-slate-500 text-sm text-center max-w-xs">{description}</p>
      {action && (
        <button onClick={action.onClick} className="btn-primary mt-5">{action.label}</button>
      )}
    </div>
  );
}
