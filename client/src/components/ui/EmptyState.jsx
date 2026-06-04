export default function EmptyState({ title, description, action }) {
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-12 text-center">
      <h3 className="text-base font-semibold text-ink dark:text-slate-100">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-muted dark:text-slate-400">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
