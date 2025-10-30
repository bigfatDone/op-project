<!--
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2025-09-02 10:52:53
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-09-09 20:37:26
 * @FilePath: \sale-tool-frontend\src\pages-super-broker\workbenches\quickBudgetConfig.vue
-->
<template>
  <view class="quick-budget-config-page">
    <view class="config-content">
      <scroll-view class="op-height-100" scroll-y>
        <view class="config-item" v-for="(item, index) in configList" :key="index">
          <view class="config-item__label">{{ item.name }}</view>
          <u-input
            v-model.number="formData[item.key]"
            type="number"
            border="bottom"
            :placeholder="`请输入${item.unit}`"
            @input="onInput(index)"
          >
            <template slot="suffix">
              <view class="config-item__unit">{{ item.unit }}</view>
            </template>
          </u-input>
        </view>
      </scroll-view>
    </view>

    <view class="footer safe-bottom">
      <u-button type="primary" @click="saveConfig">保存配置</u-button>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { isInteger } from '@/utils/validate'

export default {
  name: 'QuickBudgetConfig',
  data() {
    return {
      configList: [
        { name: '橱柜', key: 'chuguiSingle', unit: '/m' },
        { name: '衣柜', key: 'yiguiSingle', unit: '/m²' },
        { name: '木门', key: 'mumenSingle', unit: '/扇' },
        { name: '卫浴', key: 'weiyuSingle', unit: '/套' },
        { name: '家配', key: 'jiapeiSingle', unit: '/套餐' }
      ],
      formData: {
        chuguiSingle: '',
        yiguiSingle: '',
        mumenSingle: '',
        weiyuSingle: '',
        jiapeiSingle: ''
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  onLoad() {
    this.getConfigData()
  },
  methods: {
    onInput(index) {
      // 可选：输入校验逻辑
      const value = this.formData[this.configList[index].key]
      if (!isInteger(value)) {
        this.$Toast('仅可输入正整数')
      }
    },
    async getConfigData() {
      const { status, data, message } = await this.$http('broker/getQuotationConfig', {
        orgId: this.userInfo?.orgId || ''
      })
      if (!status) {
        return this.$Toast(message)
      }
      Object.keys(this.formData).forEach((key) => {
        this.formData[key] = data[key]
      })
      this.formData.id = data.id
    },
    async saveConfig() {
      // 校验是否为空
      for (const item of this.configList) {
        const value = this.formData[item.key]
        if (!value || !isInteger(value)) {
          this.$Toast('请填写正确的单价')
          return
        }
      }

      const submitData = {
        orgId: this.userInfo?.orgId || '',
        ...this.formData
      }

      // 将所有表单数据转换为数字类型
      Object.keys(submitData).forEach((key) => {
        if (key !== 'orgId' && key !== 'id' && submitData[key] !== '') {
          submitData[key] = parseInt(submitData[key])
        }
      })

      const { status, message } = await this.$http('broker/quotationConfigSave', submitData)
      if (!status) {
        return this.$Toast(message)
      }
      this.$Toast('保存成功！')
      uni.navigateBack()
    }
  }
}
</script>

<style lang="scss" scoped>
.quick-budget-config-page {
  padding: 24rpx 24rpx 120rpx;
  height: fit-content;
  box-sizing: border-box;

  .config-content {
    margin-bottom: 24rpx;
    padding-bottom: 48rpx;
    overflow: hidden;
    background: #fff;
    border-radius: 16rpx;
    .config-item {
      margin: 0 48rpx;
      padding-top: 34rpx;

      &__label {
        margin-bottom: 8rpx;
        width: 150rpx;
        font-weight: 600;
        color: #333;
      }

      &__unit {
        color: #666;
      }
    }
  }

  .footer {
    position: fixed;
    left: 0;
    bottom: 0;
    right: 0;
    padding: 20rpx 24rpx;
    background: #fff;
  }
}
</style>
