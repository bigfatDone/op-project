
import { getCurPage } from '@/utils/uniapi.js'
export default {
  data() {
    return {
      // 调用锁屏的页面路由
      routeKey: null,

      // 是否禁止滚动
      // 已存在的需要手动锁页的弹窗对话框，需要全部解锁页面才真正解锁
      disabledScrollDialogList: []
    }
  },
  watch: {
    // 禁用页面滚动x
    disabledScrollDialogList: {
      deep: true,
      handler(value) {
        //#ifdef MP-WEIXIN
        if(this.routeKey && getCurPage().route !== this.routeKey){
          return
        }
        wx.setPageStyle({
          style: {
            overflow: value.length > 0 ? 'hidden' : 'unset'
          }
        })
        //#endif
      }
    },
  },
  methods: {
    lockScroll(routeKey, name) {
      this.routeKey = routeKey
      if (this.disabledScrollDialogList.includes(name)) {
        console.warn(`重复锁页：${name}`)
      } else {
        this.disabledScrollDialogList.push(name)
      }
    },
    unlockScroll(name) {
      const index = this.disabledScrollDialogList.indexOf(name)
      if (index > -1) {
        this.disabledScrollDialogList.splice(index, 1)
      } else {
        console.warn(`锁不存在：${name}`)
      }
    },
    lockScrollChange(name, isShow) {
      // 弹窗的时候禁止页面滚动
      if (isShow) {
        this.lockScroll(name)
      } else {
        this.unlockScroll(name)
      }
    },
  },
  onShow() {
    const disabledScrollDialogList = this.$deepClone(this.disabledScrollDialogList)
    this.disabledScrollDialogList = []
    // 回到当前页面时恢复锁
    if(this.routeKey && disabledScrollDialogList.length){
      disabledScrollDialogList.forEach(item => {
        this.lockScroll(this.routeKey, item)
      });
    }
  }
}
