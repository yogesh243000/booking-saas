export type SlotOptions = {
  date: string;
  openTime: string;
  closeTime: string;
  durationMin: number;
  intervalMin?: number;
};

export function parseTimeToMinutes(value: string) {
  const [hour, minute] = value.split(":").map((part) => Number(part));
  return hour * 60 + minute;
}

export function addMinutes(date: Date, minutes: number) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

export function buildDateTime(date: string, minutesFromMidnight: number) {
  const base = new Date(`${date}T00:00:00`);
  return addMinutes(base, minutesFromMidnight);
}

export function overlaps(
  slotStart: Date,
  slotEnd: Date,
  existingStart: Date,
  existingEnd: Date,
) {
  return slotStart < existingEnd && slotEnd > existingStart;
}

export function generateSlots(options: SlotOptions) {
  const { date, openTime, closeTime, durationMin, intervalMin = 15 } = options;
  const openMinutes = parseTimeToMinutes(openTime);
  const closeMinutes = parseTimeToMinutes(closeTime);
  const slots: Date[] = [];

  for (
    let cursor = openMinutes;
    cursor + durationMin <= closeMinutes;
    cursor += intervalMin
  ) {
    slots.push(buildDateTime(date, cursor));
  }

  return slots;
}
