import dayjs from 'dayjs';

export const isSameDay = (a: number, b: number) => dayjs(a).isSame(b, 'day');

export const formatClock = (time: number) => dayjs(time).format('HH:mm');

export const formatDay = (time: number, now = Date.now()) => {
  const days = dayjs(now)
    .startOf('day')
    .diff(dayjs(time).startOf('day'), 'day');

  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';

  return dayjs(time).format(days < 7 ? 'dddd' : 'D MMM');
};

export const formatListTime = (time: number, now = Date.now()) =>
  isSameDay(time, now) ? formatClock(time) : formatDay(time, now);
