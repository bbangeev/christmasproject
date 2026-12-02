export type Countdown = { days: number; hours: number; minutes: number; isChristmas: boolean };

/** Time left until Christmas Eve evening (24 December, 18:00 local time). */
export function christmasCountdown(now: Date = new Date()): Countdown {
  const year = now.getFullYear();
  let target = new Date(year, 11, 24, 18, 0, 0);
  const christmasEnd = new Date(year, 11, 26, 0, 0, 0);
  if (now >= target && now < christmasEnd) {
    return { days: 0, hours: 0, minutes: 0, isChristmas: true };
  }
  if (now >= christmasEnd) {
    target = new Date(year + 1, 11, 24, 18, 0, 0);
  }
  const totalMinutes = Math.floor((target.getTime() - now.getTime()) / 60000);
  return {
    days: Math.floor(totalMinutes / (60 * 24)),
    hours: Math.floor((totalMinutes % (60 * 24)) / 60),
    minutes: totalMinutes % 60,
    isChristmas: false,
  };
}
