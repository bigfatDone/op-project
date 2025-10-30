<template>
  <sl-collapse title="附件" icon="xuqiuxinxi" iconColor="#fff" iconSize="24rpx" showLine toggler :showRight="false">
    <template #content>
      <view class="op-p-30">
        <sl-upload v-model="params.attachments"></sl-upload>
      </view>
    </template>
  </sl-collapse>
</template>

<script>
export default {
  components: {},
  data() {
    return {
      params: {
        attachments: []
      }
    }
  },
  computed: {},
  watch: {
    params: {
      handler(n) {
        uni.$emit('updateParams', n)
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    initData(arr = []) {
      if (arr.length) {
        this.params.attachments = arr.filter((item) => {
          return item.fileType === 'picture'
        })
      }
    }
  }
}
</script>

<style lang="scss" scoped></style>
