/**
 * 数据统计引入
 *数据采集
 *设置统计全局变量
 *
 */
/* eslint-disable */
!(function (param) {
  var w = window,
    d = document,
    p = param.sdk_url,
    n = param.sdk_name,
    x = null,
    y = null
  w[n] =
    w[n] ||
    function (a) {
      return function () {
        ;(w[n]._q = w[n]._q || []).push([a, arguments])
      }
    }
  var fn = ['init', 'setMtdsId', 'pageView', 'setInfo', 'setAppCode','setAppid', 'setSourceid', 'trackCustomerEvent']
  for (var i = 0; i < fn.length; i++) {
    w[n][fn[i]] = w[n].call(null, fn[i])
  }
  x = d.createElement('script')
  y = d.getElementsByTagName('script')[0]
  x.async = 1
  x.src = p
  w[n].param = param
  y.parentNode.insertBefore(x, y)
})({
  sdk_url: `${import.meta.env.VITE_COLLECT_URL}`,
  sdk_name: 'opCollect'
})
