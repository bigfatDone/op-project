<template>
  <view>
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <view class="customer__container">
      <view class="search-select-box">
        <view class="op-p-x-lg op-p-t-lg op-flex-xy-center">
          <!-- 搜索区域 -->
          <view class="op-flex-1 search-box">
            <sl-search
              v-model="params.searchKeyword"
              class="op-flex-1"
              placeholder="搜索项目名称/客户姓名/客户电话等"
              padding="0"
              backgroundColor="#FFF"
              @onSearch="onSearch"
              @onClear="onSearch"
              :showAction="false"
              :clearabled="true"
            >
              <template #right>
                <view class="search-btn" @click="onSearch()">搜索</view>
              </template>
            </sl-search>
          </view>
        </view>
        <!-- 下拉选择 -->
        <view class="op-flex-xy-center op-flex-between op-p-x-lg">
          <sl-drop-down-select
            title="项目状态"
            :list="statusOptions"
            @confirm="onSearch"
            v-model="params.status"
            class="op-flex op-p-r-10"
          ></sl-drop-down-select>
        </view>
      </view>
      <scroll-view
        id="scrollContent"
        class="scroll-content"
        :scroll-top="scrollTop"
        :style="scrollContentStyle"
        scroll-y
        @scrolltolower="reachBottom"
      >
        <view v-for="(item, index) in list" :key="index" :class="{ 'op-m-b-base': index !== list.length - 1 }">
          <ProjectItem :item="item" :btnList="btnList"></ProjectItem>
        </view>
        <view style="padding-bottom: 1rpx">
          <u-loadmore
            v-if="loadingStatus === 'loading' || (loadingStatus !== 'loading' && list.length)"
            :status="loadingStatus"
            loading-text="努力加载中"
            loadmore-text="轻轻上拉"
            nomore-text="我是有底线的"
            bgColor="transparent"
          />
          <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
        </view>
      </scroll-view>
    </view>
  </view>
</template>

<script>
import { EventBus } from '@/utils/eventBus'
import { mapGetters, mapActions } from 'vuex'
import ProjectItem from './components/ProjectItem'
import { objectToStyle } from '@/utils/tools'

const STATUS_OPTIONS = [
  { value: '', label: '全部' },
  { value: 'lost', label: '客户失单' },
  { value: 'create', label: '项目创建' },
  { value: 'confirming', label: '资料待确认' },
  { value: 'updating', label: '资料待修改' },
  { value: 'confirmed', label: '资料确认' },
  { value: 'enterprise_signing', label: '装企签约中' },
  { value: 'customer_signing', label: '客户签约中' },
  { value: 'contract_cancelled', label: '合同已取消' },
  { value: 'signed', label: '已签约' },
  { value: 'contract_invalidated', label: '合同已作废' },
  { value: 'contract_pass', label: '合同审核通过' },
  { value: 'customer_payment', label: '客户打款' },
  { value: 'project_start', label: '项目施工' },
  { value: 'project_finish', label: '项目完结' }
]

export default {
  components: { ProjectItem },
  data() {
    return {
      scrollTop: 0,
      // 加载状态 loading loadmore nomore
      loadingStatus: 'loading',
      params: {
        orgId: '',
        searchKeyword: '',
        status: '',
        pageNo: 1,
        pageSize: 10
      },
      list: [],
      total: 0,
      statusOptions: STATUS_OPTIONS,
      scrollContentStyle: 'height: calc(100vh - 222px)',
      btnList: [
        {
          name: '资料审核',
          permission: '/decoration-management/list/data-audit-btn',
          status: 'confirming'
        },
        {
          name: '电子签约',
          permission: '/decoration-management/list/data-audit-btn',
          status: 'confirmed'
        }
      ],
      loaded: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'userMenuPermission'])
  },
  methods: {
    ...mapActions(['userInfoInit', 'getListMenuByAccount', 'checkUserMenuToPost']),
    // 初始化当前激活面板
    async initStart() {
      this.getList()
      await this.getPermission()
      const scrollContentRect = await this.$u.getRect('#scrollContent')
      const scrollContentTop = scrollContentRect?.top || 0
      this.scrollContentStyle = objectToStyle({
        height: `calc(100vh - ${scrollContentTop}px`
      })
      this.loaded = true
    },
    async getPermission() {
      const menuList = this.btnList.map((item) => item.permission)
      const { status, data, message } = await this.$http('common/ucMenuListPost', {
        menuPermissionList: menuList,
        userId: this.userInfo?.userId
      })
      if (!status) {
        this.$Toast(message)
        return
      }
      this.btnList = this.btnList.filter((item) => {
        return data.find((menu) => {
          return menu.permission === item.permission
        })
      })
    },
    onSearch() {
      this.getList()
    },
    async getList(pageNo = 1) {
      this.params.pageNo = pageNo
      this.params.orgId = this.userInfo?.orgId
      this.loadingStatus = 'loading'
      const { status, data } = await this.$http('decoration/getProjectList', this.params)
      if (!status) {
        return
      }
      const records = data?.records || []
      this.list = pageNo === 1 ? records : this.list.concat(records)
      this.total = data?.total || 0
      this.loadingStatus = this.list.length < this.total ? 'loadmore' : 'nomore'
    },
    // 上拉加载
    reachBottom() {
      if (this.loadingStatus === 'loading') {
        return
      }
      // 当前列表数量小于总条数才加载
      if (this.list.length < this.total) {
        this.getList(this.params.pageNo + 1)
      }
    }
  },
  async onLoad() {
    this.initStart()
  },
  onShow() {
    if (this.loaded) {
      this.getList()
    }
  },
  onPageScroll() {
    uni.$u.throttle(() => {
      // 关闭当前所有激活的选择项
      EventBus.$emit('DROP_DOWN_SELECT_TOGGLE')
    }, 10)
  },
  onUnLoad() {
    uni.$off('refreshCustomer')
  }
}
</script>

<style lang="scss" scoped>
.customer__container {
  height: calc(100vh - 128rpx);
  box-sizing: border-box;
  overflow: hidden;

  .search-select-box {
    background: #ffffff;
  }
  .search-box {
    background: #f1f3f5;
    border: 2rpx solid #c4d5ff;
    border-radius: 999rpx;
    box-sizing: content-box;
    overflow: hidden;
  }
  .search-btn {
    line-height: 1;
    padding: 20rpx 30rpx;
    background: linear-gradient(90deg, #6c95ff 0%, #4378ff 100%);
    border-radius: 999rpx;
    border: 4rpx solid #c4d5ff;
    font-size: 28rpx;
    font-weight: 400;
    color: #ffffff;
    text-align: center;
  }
  .scroll-content {
    padding: 16rpx 16rpx 0;
    box-sizing: border-box;
    color: #666;
    background: #f1f3f5;
  }
}
</style>
