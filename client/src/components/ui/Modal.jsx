import { X } from 'lucide-react';

export default function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-black/50" onClick={onClose} aria-label="Close modal backdrop" />
      <div className="card relative max-h-[90vh] w-full max-w-3xl overflow-y-auto">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 dark:border-slate-800">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" className="rounded-md p-2 text-muted hover:bg-surface dark:hover:bg-slate-900" onClick={onClose} aria-label="Close modal">
            <X size={20} />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
