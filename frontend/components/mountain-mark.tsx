export function MountainMark({ className = 'h-5 w-auto' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <path fill="currentColor" d="M12 6 1.5 26h29L21 11.5l-3.6 5z" />
    </svg>
  );
}
