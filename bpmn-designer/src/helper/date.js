import dayjs from 'dayjs';

export const dateFormat = (t = new Date(), f = 'YYYY-MM-DD HH:mm:ss') => {
  const d = dayjs(t).format(f);
  if (d === 'Invalid Date') return '';
  return d;
};
