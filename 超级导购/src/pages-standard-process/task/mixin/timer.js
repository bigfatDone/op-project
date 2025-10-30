export default {
  data() {
    return {
      // 定时器
      timer: null,
      // 是否执行
      isDoTimer: false
    }
  },
  methods: {
    clearTimer() {
      this.timer && clearInterval(this.timer)
      this.timer = null
    }
  },
  onShow() {
    this.clearTimer()
    console.log('进入定时器mixins')
    console.log('this.isDoTimer', this.isDoTimer)
    setTimeout(() => {
      this.isDoTimer &&
        !this.timer &&
        (this.timer = setInterval(() => {
          console.log('执行定时器')
          this.timerOperate && this.timerOperate()
        }, 1000 * 60 * 2))
    }, 2000)
  },
  onUnload() {
    this.clearTimer()
  },
  onHide() {
    this.clearTimer()
  }
}
