<template>
  <view class="template-list__container op-p-b-lg">
    <view class="op-m-t-lg op-flex" v-for="(item, index) in templateList" :key="index" @click="toggleTemplate(item)">
      <view class="op-flex-xy-center" style="width: 80rpx; margin-bottom: 0">
        <view class="checkbox op-flex-xy-center" :class="{ active: callingCardInfo.tmplType === item.templateType }">
          <u-icon v-if="callingCardInfo.tmplType === item.templateType" name="checkbox-mark" color="#FFFFFF"></u-icon>
        </view>
      </view>
      <view class="op-flex-1">
        <CardTemplate :callingCardInfo="callingCardInfo" :templateType="item.templateType"></CardTemplate>
      </view>
    </view>
  </view>
</template>

<script>
import CardTemplate from '../components/card-template'

export default {
  components: { CardTemplate },
  data() {
    return {
      templateList: [
        { name: '模板1', templateType: 'template1' },
        { name: '模板2', templateType: 'template2' },
        { name: '模板3', templateType: 'template3' },
        { name: '模板4', templateType: 'template4' },
        { name: '模板5', templateType: 'template5' },
        { name: '模板6', templateType: 'template6' }
      ],
      // 名片信息
      callingCardInfo: {
        tmplType: 'template1', // 模板类型
        name: '',
        mobile: '',
        tel: '',
        position: '',
        address: '',
        introduction: '',
        avatar: '',
        qrcodeType: 'WECHAT',
        qrcode: '',
        caseIds: '',
        articleIds: '',
        customerNum: '',
        serviceLength: ''
      }
    }
  },
  methods: {
    toggleTemplate(item) {
      this.callingCardInfo.tmplType = item.templateType
      // this.setBizcard()
      uni.$emit('TEMPLATE_TOGGLE_SUCCESS', item.templateType)
      this.$back()
    },
    // 获取名片信息
    async getBizcard() {
      const { status, data } = await this.$http('callingCard/getBizcard', {})
      if (!status) {
        return
      }
      if (data) {
        Object.keys(this.callingCardInfo).forEach((item) => {
          data[item] && (this.callingCardInfo[item] = data[item])
        })
      }
    },
    // 保存名片信息
    async setBizcard() {
      const { status, message } = await this.$http('callingCard/setBizcard', this.callingCardInfo, {
        loading: '保存名片...'
      })
      if (!status) {
        uni.showToast({ title: message || '模板切换失败', icon: 'none' })
        return
      }
      uni.showToast({ title: '模板切换成功' })
      uni.$emit('TEMPLATE_TOGGLE_SUCCESS')
      this.$back()
    }
  },
  async onLoad(query) {
    this.getBizcard()
  }
}
</script>
<style lang="scss" scoped>
.template-list__container {
  .checkbox {
    width: 36rpx;
    height: 36rpx;
    background-color: #fff;
    border: 1px solid #c8c9cc;
    border-radius: 100%;
    &.active {
      background-color: #4367ff;
      border-color: #4367ff;
    }
  }
}
</style>
