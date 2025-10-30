export default {
  install: (_Vue) => {
    // 全局APP、Page mixin操作
    _Vue.mixin({
      onUnload(){
        this.$storage.removeItem('downloadIVMpOptions')
        this.$storage.removeItem('downloadIVMpCodeUrl')
        this.$storage.removeItem('downloadIV')
      }
    })
  }
}
