export const formatMinutes = (minutes: number) => {
  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder ? `${hours}h ${remainder}m` : `${hours}h`;
};

export const formatRelativeTime = (iso: string) => {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const deltaMinutes = Math.max(0, Math.round((now - then) / 60000));

  if (deltaMinutes < 1) {
    return "just now";
  }

  if (deltaMinutes < 60) {
    return `${deltaMinutes}m ago`;
  }

  const hours = Math.floor(deltaMinutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }

  return new Date(iso).toLocaleString();
};

export const formatPercent = (value: number) => `${Math.round(value)}%`;
