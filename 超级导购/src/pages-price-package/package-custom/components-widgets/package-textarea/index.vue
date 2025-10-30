<template>
  <view :class="[setting.marginX ? 'op-p-x-lg' : '']" v-if="!isDetail || (isDetail && value)">
    <div class="package-textarea op-p-lg">
      <div class="package-title op-p-b-lg op-m-b-lg" v-if="title">
        {{ title }}
      </div>
      <u-textarea
        v-model="textareaValue"
        :placeholder="placeholder"
        :count="!isDetail"
        height="234rpx"
        style="overflow-y: scroll"
        :disabled="isDetail"
        :maxlength="attrs.maxlength || 200"
      />
    </div>
  </view>
</template>

<script>
export default {
  name: 'PackageTextarea',
  props: {
    operationType: {
      type: String,
      default: ''
    },
    setting: {
      type: Object,
      default: () => {
        return {}
      }
    },
    attrs: {
      type: Object,
      default: () => {
        return {}
      }
    },
    title: {
      type: String,
      default: ''
    },
    value: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: '请输入'
    }
  },
  data() {
    return {
      textareaValue: this.value
    }
  },
  computed: {
    isDetail() {
      return this.operationType === 'detail'
    }
  },
  watch: {
    textareaValue(val) {
      this.$emit('input', val)
    }
  }
}
</script>

<style lang="scss" scoped>
.package-textarea {
  background-color: #fff;
  border-radius: 16rpx;

  .package-title {
    font-weight: 500;
    font-size: 36rpx;
    color: #333333;
    border-bottom: 1rpx solid #eee;
  }
}
</style>
