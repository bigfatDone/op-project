export function judgePoiInPdf(left, bottom) {
  return !(left < 0 || left > 595 || bottom < 0 || bottom > 841);
}
