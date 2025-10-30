<template>
  <view class="broker-container op-height-100vh op-flex-column">
    <sl-navbar :priorityComponentTitle="true" :title="title" :showSearchBtn="false"></sl-navbar>

    <!-- 合作列表 -->
    <view class="page-content op-flex-1 op-flex-shrink" v-show="currentType === 'cooperate'">
      <Cooperate ref="CooperateRef"></Cooperate>
    </view>
    <!-- 带单列表 -->
    <view class="page-content op-flex-1 op-flex-shrink" v-show="currentType === 'bringOrder'">
      <BringOrder ref="BringOrderRef"></BringOrder>
    </view>
    <!-- 数据 -->
    <view class="page-content op-flex-1 op-flex-shrink" v-if="currentType === 'brokerData'">
      <BrokerData />
    </view>
    <!-- 工作台 -->
    <view class="page-content op-flex-1 op-flex-shrink" v-show="currentType === 'workbenches'">
      <Workbenches ref="WorkbenchesRef" :todoNumber="todoNumber"></Workbenches>
    </view>
    <u-safe-bottom></u-safe-bottom>
    <!-- tabbar有flex: 1的样式，添加多一层避免tabbar的高度覆盖到上面组件 -->
    <view>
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
          :badge="statistics[statisticsMap[item.type]]"
          :icon="imageConfig[`${item.icon}${currentType === item.type ? 'Active' : ''}`]"
          @click="changeTabbar(item, index)"
        ></u-tabbar-item>
      </u-tabbar>
    </view>
  </view>
</template>

<script>
import env from '@/utils/env'
import Cooperate from './components/cooperate/index.vue'
import BringOrder from './components/bringOrder/index.vue'
import BrokerData from './components/brokerData/index.vue'
import Workbenches from './components/workbenches/index.vue'
import { toLoginPage } from '@/utils/uniapi'
import { Confirm } from '@/utils/dialog'
import { ACCESS_TOKEN } from '@/utils/_var.js'
const tabbarImageOss = `${env.ossCdnProUrl}/MTDS/broker/images/tabbar-ui2025`

const menuList = [
  { title: '合作列表', type: 'cooperate', icon: 'cooperate', dot: false },
  { title: '带单列表', type: 'bringOrder', icon: 'bringOrder', dot: false },
  { title: '数据', type: 'brokerData', icon: 'bringOrder', dot: false },
  { title: '工作台', type: 'workbenches', icon: 'my', dot: false }
]
export default {
  components: { Cooperate, BringOrder, Workbenches, BrokerData },
  provide() {
    return {
      statistics: this.statistics
    }
  },
  data() {
    return {
      title: '合作列表',
      currentType: 'cooperate',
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
      todoNumber: 0,
      statistics: {},
      statisticsMap: {
        cooperate: 'cooperationTotal',
        bringOrder: 'customerTotal'
      }
    }
  },
  computed: {
    menuList() {
      return menuList.map((item) => {
        return item
      })
    }
  },
  methods: {
    changeTabbar(item) {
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
      this.currentType = item.type
      this.title = item.title
      if (this.currentType === 'cooperate') {
        this.$refs.CooperateRef.initStart()
      } else if (this.currentType === 'bringOrder') {
        this.$refs.BringOrderRef.initStart()
      } else {
        this.$refs.WorkbenchesRef.initStart()
      }
    },
    async getTodoDataList() {
      const params = {
        pageNo: 1,
        pageSize: 100
      }
      try {
        const { status, data } = await this.$http('broker/getBrokerTodoPage', params)
        if (!status) {
          return
        }
        const list = (data.records || []).filter((item) => !item.isRead)
        this.todoNumber = list?.length || 0
      } catch (error) {
        console.error('待办列表获取', error)
      }
    },
    async getStatistics() {
      const { status, data } = await this.$http('broker/getStatistics', {})
      if (status) {
        // NOTE: 异步数据依赖注入
        Object.keys(data).forEach((key) => {
          this.$set(this.statistics, key, data[key])
        })
      }
    }
  },
  async onShow() {
    // 获取待办事项未读数
    await this.getTodoDataList()
  },
  async onLoad(query) {
    this.query = {
      ...this.$deepClone(query),
      isComponent: true
    }
    this.currentType = query?.tabType || 'cooperate'
    this.title = query?.title || '合作列表'
    const todoId = query?.todoId
    const bringOrderId = query?.bringOrderId

    this.$nextTick(() => {
      if (this.currentType === 'cooperate') {
        this.title = '合作列表'
        this.$refs.CooperateRef.initStart()
      } else if (this.currentType === 'bringOrder') {
        this.title = '带单列表'
        this.$refs.BringOrderRef.initStart({ ...query, todoId, bringOrderId })
      } else {
        this.title = '工作台'
        this.$refs.WorkbenchesRef.initStart()
      }
    })
    this.getStatistics()

    uni.$on('refreshBroker', (params) => {
      console.log('refreshBroker-params===', params)
      this.currentType = params.tabType
      if (this.currentType === 'cooperate') {
        this.title = '合作列表'
        this.$refs.CooperateRef.initStart()
      } else if (this.currentType === 'bringOrder') {
        this.title = '带单列表'
        this.$refs.BringOrderRef.initStart()
      } else if (this.currentType === 'workbenches') {
        this.title = '工作台'
        this.$refs.WorkbenchesRef.initStart()
      }
      this.getStatistics()
    })
  },
  onUnLoad() {
    uni.$off('refreshBroker')
  }
}
</script>

<style lang="scss" scoped>
.broker-container {
  box-sizing: border-box;
  overflow: hidden;
}
.page-content {
  height: 0;
}
</style>
