<template>
  <view class="op-p-20">
    <rich-text :nodes="content"></rich-text>
  </view>
</template>

<script>
export default {
  data() {
    return {
      content: ''
    }
  },
  mounted() {
    this.getCodeHlepFun()
  },
  methods: {
    async getCodeHlepFun() {
      uni.showLoading({ title: '加载中...', mask: true })
      const { status, message, data } = await this.$http('home/getCodeHlep')
      if (status) {
        let content = data.content || ''
        if (content) {
          content = content.replace(/<img src=\"\/\//g, '<img mode="widthFix" src="https://')
          content = content.replace(/<img/g, '<img style="width:100%;height:auto;display:flex"')
        }
        this.content = content
      } else {
        this.$Toast(message || '数据获取失败')
      }
      uni.hideLoading()
    }
  }
}
</script>

<style lang="scss">
page {
  background-color: #fff;
}
</style>
