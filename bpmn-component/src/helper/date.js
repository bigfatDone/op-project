import dayjs from 'dayjs';

export const dateFormat = (t = new Date(), f = 'YYYY-MM-DD HH:mm:ss') => {
  return dayjs(t).format(f);
};
