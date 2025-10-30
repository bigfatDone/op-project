import dayjs from 'dayjs'
// import Vue from 'vue'
const dataFilter = (dataStr, pattern = 'YYYY-MM-DD HH:mm:ss') => {
  if (dataStr) {
    return dayjs(Number(dataStr)).format(pattern)
  } else {
    return ''
  }
}
// Vue.filter('dataFormat', dataFilter)
export default dataFilter
