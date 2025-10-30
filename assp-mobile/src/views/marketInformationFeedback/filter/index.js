import dayjs from "dayjs";

export function dateformat(date) {
  return dayjs(date).format("YYYY-MM-DD HH:mm:ss");
}
