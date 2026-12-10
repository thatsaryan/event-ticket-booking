export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
}

export function formatDateTime(isoString) {
  if (!isoString) return '';
  return new Date(isoString).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export const CATEGORY_STYLES = {
  CONCERT: 'bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30',
  CONFERENCE: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  SPORTS: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  THEATRE: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
};
