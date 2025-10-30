import dayjs from 'dayjs'

export function formatDate(date: Date | number | string, format = 'YYYY-MM-DD HH:mm:ss'): string {
  if (!date) return ''
  return dayjs(date).format(format)
}
