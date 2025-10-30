export default {
  inserted: function(el) {
    el = el.getElementsByClassName('el-table__body-wrapper')[0] || el
    if (el) {
      el.style.cursor = 'grab'
      el.onmousedown = function(event) {
        let gapX = event.clientX
        let startX = el.scrollLeft
        document.onmousemove = function(e) {
          let x = e.clientX - gapX
          el.scrollLeft = startX - x
          return false
        }
        document.onmouseup = function() {
          document.onmousemove = null
          document.onmouseup = null
        }
      }
    }
  },
}
