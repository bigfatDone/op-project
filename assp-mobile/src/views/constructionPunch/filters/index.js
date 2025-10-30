import dayjs from "dayjs";

function dateformat(date) {
  return dayjs(date).format("YYYY-MM-DD HH:mm:ss");
}

export default {
  dateformat
};
