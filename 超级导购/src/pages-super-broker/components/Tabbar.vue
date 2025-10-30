<template>
  <u-tabbar
    :value="currentType"
    :fixed="true"
    :placeholder="false"
    :safeAreaInsetBottom="true"
    activeColor="#347DFF"
    inactiveColor="#8D94A7"
    zIndex="10002"
  >
    <u-tabbar-item
      v-for="(item, index) in menuList"
      :key="index"
      :text="item.title"
      :name="item.type"
      :dot="item.dot"
      :icon="imageConfig[`${item.icon}${currentType === item.type ? 'Active' : ''}`]"
      @click="changeTabbar(item, index)"
    ></u-tabbar-item>
  </u-tabbar>
</template>
<script>
/**
 * tabbar 底部菜单钻
 * @description 本组件用于底部菜单的展示。
 * @property {Array} menuList 是否需要点击预览图片 默认为 false
 */

import { switchTab, toLoginPage } from '@/utils/uniapi'
// import { judgeRole } from '@/utils/tools'
import { Confirm } from '@/utils/dialog'
import { ACCESS_TOKEN } from '@/utils/_var.js'
import { mapGetters } from 'vuex'
import weixin from '@/libs/weixin.js'
import env from '@/utils/env'
const tabbarImageOss = `${env.ossCdnProUrl}/MTDS/broker/images/tabbar-ui2025`

const menuList = [
  { title: '合作', type: 'cooperate', route: 'cooperate-list', icon: 'cooperate', dot: false },
  { title: '带单列表', type: 'bringOrder', route: 'bring-order-list', icon: 'bringOrder', dot: false },
  { title: '工作台', type: 'workbenches', route: 'broker-workbenches', icon: 'my', dot: false }
]
export default {
  props: {
    currentPage: {
      type: String,
      default: 'cooperate'
    }
  },
  data() {
    return {
      value1: 0,
      imageConfig: {
        cooperate: `${tabbarImageOss}/cooperate.jpg`,
        cooperateActive: `${tabbarImageOss}/cooperate-active.jpg`,
        bringOrder: `${tabbarImageOss}/bringOrder.jpg`,
        bringOrderActive: `${tabbarImageOss}/bringOrder-active.jpg`,
        my: `${tabbarImageOss}/my.jpg`,
        myActive: `${tabbarImageOss}/my-active.jpg`
      },
      isLoad: false,
      currentType: 'cooperate'
    }
  },
  computed: {
    ...mapGetters(['newCustomerCount', 'userInfo']),
    // 登录用户为集团人员 并且不在营销线下
    isGroupNotMarketingLine() {
      return this?.userInfo?.isGroupNotMarketingLine
    },
    menuList() {
      return menuList.map((item) => {
        return item
      })
    }
  },
  mounted() {
    this.currentType = this.currentPage || 'cooperate'
  },
  methods: {
    changeTabbar(item) {
      this.currentType = item.type
      if (item.type === this.currentPage) {
        return
      }
      const accessToken = this.$storage.getItem(ACCESS_TOKEN)
      if (!accessToken) {
        Confirm({
          content: '用户未登录，当前功能包含公司内部资料及核心功能仅限于欧派集团及经销商员工使用, 是否去登录？',
          confirmText: '前往登录',
          cancelText: '暂不登录',
          confirm: () => {
            toLoginPage(true)
          }
        })
        return
      }
      this.$emit('changeTabbar', item.type)
    }
  }
}
</script>
<style lang="scss" scoped>
.tabbar_content {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  padding: 10rpx 20rpx;
  box-sizing: border-box;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-around;
  .item {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    .title {
      font-size: 24rpx;
      font-weight: 400;
    }
  }
}
</style>
