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
  CONCERT: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
  CONFERENCE: 'bg-sky-50 text-sky-700 border-sky-200',
  SPORTS: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  THEATRE: 'bg-amber-50 text-amber-700 border-amber-200',
};
