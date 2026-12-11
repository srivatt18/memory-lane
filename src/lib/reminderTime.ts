export function formatReminderTime(hour: string, minute: string): string {
  const formattedHour = hour.replace(/\D/g, '').slice(-2).padStart(2, '0');
  const formattedMinute = minute.replace(/\D/g, '').slice(-2).padStart(2, '0');
  return `${formattedHour}:${formattedMinute}`;
}

export function parseReminderTime(value: string) {
  const digits = value.replace(/\D/g, '').slice(-4).padStart(4, '0');
  return {
    reminderHour: digits.slice(0, 2),
    reminderMinute: digits.slice(2),
  };
}