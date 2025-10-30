<template>
  <u-tabbar
    :value="type"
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
      :icon="imageConfig[`${item.icon}${type === item.type ? 'Active' : ''}`]"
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
const tabbarImageOss = `${env.ossCdnProUrl}/MTDS/sale-tool-frontend/images/tabbar-ui2024`

const menuList = [
  { title: '首页', type: 'home', route: 'home', icon: 'home', dot: false },
  { title: '发现', type: 'findpage', route: 'findpage', icon: 'find', dot: false },
  // { title: '服务工具', type: 'service-aid', route: 'service-aid', icon: 'chanpin', dot: false },
  { title: '数据', type: 'statistics', route: 'statistics-index', icon: 'statistics', dot: false },
  {
    title: '客户',
    type: 'customer',
    route: 'customer',
    icon: 'customer',
    templIds: [weixin.wxTmplIds.serviceNo, weixin.wxTmplIds.liveTraining, weixin.wxTmplIds.recommend],
    dot: false
  },
  { title: '工作台', type: 'my', route: 'my', icon: 'my', dot: false }
]
export default {
  props: {
    type: {
      type: String,
      default: 'home'
    }
  },
  data() {
    return {
      imageConfig: {
        home: `${tabbarImageOss}/home.png`,
        homeActive: `${tabbarImageOss}/home-active.png`,
        statistics: `${tabbarImageOss}/statistics.png`,
        statisticsActive: `${tabbarImageOss}/statistics-active.png`,
        customer: `${tabbarImageOss}/customer.png`,
        customerActive: `${tabbarImageOss}/customer-active.png`,
        my: `${tabbarImageOss}/my.png`,
        myActive: `${tabbarImageOss}/my-active.png`,
        find: `${tabbarImageOss}/find.png`,
        findActive: `${tabbarImageOss}/find-active.png`
      },
      isLoad: false
    }
  },
  computed: {
    ...mapGetters(['newCustomerCount', 'userInfo']),
    menuList() {
      return menuList.map((item) => {
        if (item.type === 'customer') {
          item.dot = !!(
            this.newCustomerCount.customerCount +
            this.newCustomerCount.potentialCustomerCount +
            this.newCustomerCount.zbdsCustomerCount
          )
        }
        return item
      })
    },
    // 登录用户为集团人员 并且不在营销线下
    isGroupNotMarketingLine() {
      return this?.userInfo?.isGroupNotMarketingLine
    }
  },
  mounted() {},
  methods: {
    changeTabbar(item) {
      // uni.$emit('showOperatingMask', 'no')
      // this.$storage.setItem('customerMaskShow', 'no')
      if (item.type === this.type) {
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

      // 集团人员非营销线下的账号需要判断角色是否存在
      if (item.type === 'good-things') {
        let result = false
        if (this.isGroupNotMarketingLine) {
          // result = judgeRole('SALE-TOOL-GROUP-CPZQ')
          result = true
        } else {
          result = true
        }
        if (!result) {
          this.$Toast('您暂无权限查看，请OA发送邮件给何运兰申请开通。')
          return
        }
      }

      // 【导购工具V1.4.0-新增客户提醒订阅消息优化】https://www.tapd.cn/23181131/prong/stories/view/1123181131001136623
      if (item.type === 'customer') {
        const now = new Date().getTime()
        const smt = this.$storage.getItem('subscribeMessageTime') || 0
        if (now - smt > 3600000) {
          // 显示订阅提醒操作蒙版
          // uni.$emit('showOperatingMask', 'yes')
          // this.$storage.setItem('customerMaskShow', 'yes')
          uni.requestSubscribeMessage({
            tmplIds: item.templIds
            // complete: () => {
            //   uni.$emit('showOperatingMask', 'no')
            //   this.$storage.setItem('customerMaskShow', 'no')
            // }
          })
          this.$storage.setItem('subscribeMessageTime', now)
        }
      }

      switchTab(item.route, {}, 'navigateTo')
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
