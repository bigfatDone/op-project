<script>
import BusinessConfigCard from '@/pages-super-broker/components/businessConfig/BusinessConfigCard.vue'
import { Toast } from '@/utils/dialog'
import env from '@/utils/env'
import { mapGetters } from 'vuex'

export default {
  name: 'BusinessConfig',
  components: { BusinessConfigCard },
  data() {
    return {
      isLoading: false,
      tabsIndex: 0,
      current: 0,
      currentStyle: null,
      tabsList: [],
      isAgree: false,
      form: {
        title: '',
        attachments: [],
        remark: '',
        buttonName: ''
      },
      bg: `${env.ossUrl}/SPIAMP001/images/customer/vip-service-confirm.jpg`
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    isOP() {
      return this.userInfo && this.userInfo.orgId === '1'
    }
  },
  mounted() {
    this.fetchData()
    uni.$on('REFRESH_BUSINESS_CONFIG', async ({ item: currentStyle, tabsIndex }) => {
      await this.fetchData()
      this.currentStyle = tabsIndex === -1 ? this.tabsList[this.tabsList.length - 1] : currentStyle
      this.tabsIndex = tabsIndex === -1 ? this.tabsList.length - 1 : tabsIndex
      this.current = tabsIndex === -1 ? this.tabsList.length - 1 : tabsIndex
    })
  },
  destroyed() {
    uni.$off('REFRESH_BUSINESS_CONFIG')
  },
  methods: {
    // 获取商场自定义列表
    async fetchData() {
      this.isLoading = true
      uni.showLoading({
        title: '加载中'
      })
      const orgIdList = this.userInfo.orgId === '1' ? [this.userInfo.orgId] : ['1', this.userInfo.orgId]
      const res = await this.$http('broker/confirmConfigList', { orgIdList, type: 'arrive_shop_gift_page' }).finally(() => {
        uni.hideLoading()
        this.isLoading = false
      })
      const { status, data } = res
      if (status && data && Array.isArray(data)) {
        this.tabsList = data.map((item, index) => {
          return {
            name: item.orgId && item.orgId + '' === '1' ? `集团默认` : `样式${index}`, // 样式名称
            value: item.id || '',
            ...item
          }
        })
        this.tabsIndex = 0
        this.current = 0 // swiper索引需要跟tab分开，避免死亡监听
        this.currentStyle = this.tabsList[this.tabsIndex] || null
      }
      return res
    },
    // 切换样式
    changeTabs(item) {
      this.currentStyle = item
      const _index = this.tabsList.findIndex((_item) => _item.id === item.id)
      this.tabsIndex = _index
      this.current = _index
    },
    // 新增样式
    addNewConfig() {
      this.$jumpTo({ name: 'broker-customer-config-style-form' })
    },
    onDelete() {
      if (this.tabsIndex === 0) {
        return
      }
      // 计算索引
      const index = this.tabsIndex
      const _tabsIndex = index === this.tabsList.length - 1 ? index - 1 : index
      uni.showModal({
        title: '温馨提示',
        content: '是否确认删除该样式？请谨慎操作。',
        showCancel: true,
        confirmText: '确认删除',
        success: async (res) => {
          if (res.confirm) {
            const { status, message } = await this.$http('broker/confirmConfigDelete', { id: this.currentStyle.id })
            if (status) {
              await this.fetchData()
              // 删除重置选中索引
              this.tabsIndex = _tabsIndex
              this.current = _tabsIndex
              this.currentStyle = this.tabsList[_tabsIndex]
              return Toast('删除成功！')
            }
            return Toast(message || '删除失败！')
          } else if (res.cancel) {
            console.log('用户点击取消')
          }
        }
      })
    },
    onEdit() {
      // 非集团默认样式不可编辑
      if (this.userInfo.orgId !== '1' && this.tabsIndex === 0) {
        return
      }
      this.$jumpTo({ name: 'broker-customer-config-style-form', params: { id: this.currentStyle.id, index: this.tabsIndex } })
    },
    async onUse() {
      uni.showLoading()
      const setDefault = (id, isDefault) => this.$http('broker/confirmConfigSetDefault', { id, isDefault })
      const _requestAll = []
      this.tabsList.map((item) => {
        if (item.id === this.currentStyle.id) {
          _requestAll.push(setDefault(this.currentStyle.id, 1))
          item.isDefault = 1
        } else if (item.isDefault === 1 && item.orgId !== '1') {
          _requestAll.push(setDefault(item.id, 0))
          item.isDefault = 0
        }
        return item
      })
      const res = await Promise.all(_requestAll).finally(() => uni.hideLoading())
      if (!Array.isArray(res) || !res.some((item) => !!item.status)) {
        return Toast('设置失败！')
      }
      Toast('设置成功！')
    },

    onchange({ detail }) {
      this.tabsIndex = detail.current
      this.currentStyle = this.tabsList[detail.current]
    },
    isActive(item, index) {
      const hasDefault = this.tabsList.some((_item) => _item.isDefault === 1 && _item.orgId !== '1')
      if (hasDefault) {
        return index !== 0 && item.isDefault === 1
      } else {
        return item.isDefault === 1
      }
    }
  }
}
</script>

<template>
  <view class="business-config">
    <view class="business-config__tabs" v-if="tabsList.length">
      <sl-u-tabs :list="tabsList" :current="tabsIndex" active-color="var(--color-primary)" inactive-color="#333333" @change="changeTabs">
        <view slot="right" style="height: 100%; background-color: #ffffff; padding-right: 14rpx" v-if="!isOP">
          <view @tap="addNewConfig" class="add-btn">新增</view>
        </view>
      </sl-u-tabs>
    </view>
    <swiper class="business-config__swiper" :show-dots="false" :show-pagination="false" :current="current" @change="onchange">
      <swiper-item v-for="(item, index) in tabsList" :key="item.id">
        <view class="business-config__tip">
          以下为样式效果图
          <span style="color: var(--color-primary); margin-left: 6rpx" v-if="isActive(item, index)">(当前样式)</span>
        </view>
        <view class="business-config__content">
          <view class="business-config__sub-content">
            <BusinessConfigCard :item="item" v-if="item" />
            <!--            <view style="color: #ffffff" v-if="!currentStyle && !isLoading">数据异常，请联系管理员</view>-->
          </view>
        </view>
      </swiper-item>
    </swiper>
    <view class="footer-button" style="justify-content: center" v-if="isOP">
      <view class="button-item primary-btn" style="width: 650rpx" @click="onEdit">编辑</view>
    </view>
    <view class="footer-button" :class="{ 'justify-end': currentStyle.orgId === '1' }" v-else>
      <view class="button-item" v-if="currentStyle.orgId !== '1'" style="width: 160rpx" @click="onDelete">删除</view>
      <view class="button-item" v-if="currentStyle.orgId !== '1'" style="width: 160rpx" @click="onEdit">编辑</view>
      <view class="button-item primary-btn" :style="{ width: currentStyle.orgId === '1' ? '702rpx' : '334rpx' }" @click="onUse">
        点击使用此样式
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
:root {
  --color-primary: #4378ff;
  --color-membership-primary: #ff853f;
}
.business-config {
  background: #f5f5f5;
  height: 100vh;
  overflow-y: auto;
  padding-bottom: 70rpx;
  width: 750rpx;
}
.business-config {
  &__swiper {
    height: 1180rpx;
  }

  &__content {
    background-color: transparent;
    padding-bottom: 24rpx;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  &__sub-content {
    width: 576rpx;
    height: 1158rpx;
    background-size: 100%;
    background-repeat: no-repeat;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  &__tabs {
    border-bottom-left-radius: 24rpx;
    border-bottom-right-radius: 24rpx;
    background-color: #ffffff;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  &__tip {
    height: 40rpx;
    line-height: 40rpx;
    font-weight: 400;
    font-size: 28rpx;
    color: #666666;
    width: 100%;
    text-align: center;
    margin: 24rpx 0;
  }
  .add-btn {
    background-color: var(--color-primary);
    width: 104rpx;
    height: 64rpx;
    border-radius: 8px;
    font-size: 24rpx;
    line-height: 64rpx;
    box-sizing: border-box;
    color: #ffffff;
    text-align: center;
  }
  .footer-button {
    display: flex;
    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 160rpx;
    background-color: #ffffff;
    padding-left: 24rpx;
    padding-right: 24rpx;
    padding-top: 24rpx;
    box-sizing: border-box;
    justify-content: space-between;
    .button-item {
      height: 100rpx;
      line-height: 100rpx;
      text-align: center;
      border: 1px solid #979797;
      border-radius: 8rpx;
      box-sizing: border-box;
      width: 72px;
      font-weight: 400;
      font-size: 36rpx;
      color: #333333;
    }
    .primary-btn {
      width: 334rpx;
      background: var(--color-primary);
      border-radius: 8rpx;
      color: #fff;
      border: solid 1rpx var(--color-primary);
    }
  }
  .disabled-btn {
    background-color: #ededed !important;
  }
  .justify-end {
    justify-content: center;
  }
}
</style>
