<template>
  <view class="customer__potential">
    <view style="height: 20rpx"></view>
    <view class="search-select-box">
      <view class="op-p-x-lg op-p-t-lg op-flex">
        <!-- 搜索区域 -->
        <view class="op-flex-1 search-box">
          <sl-search
            class="op-flex-1"
            placeholder="客户姓名/电话/地址/导购/业务员"
            padding="0"
            backgroundColor="#FFF"
            v-model="params.searchText"
            @onSearch="onSearch"
            @onClear="onSearch"
            :showAction="false"
          >
            <template #right>
              <view class="search-btn" @click="onSearch()">搜索</view>
            </template>
          </sl-search>
        </view>
        <!-- <view class="op-flex select-all-button" @tap="showScreen">
            <sl-icon space="10" name="shaixuan" color="#4367ff" size="20"></sl-icon>
          </view> -->
      </view>

      <!-- 下拉选择 -->
      <view class="op-flex-xy-center op-flex-between op-p-x-lg">
        <sl-drop-down-select
          title="活跃排序"
          :list="sortTypeList"
          @confirm="sortTypeConfirm"
          v-model="params.orderBy"
          class="op-flex op-p-r-10"
          v-if="sortTypeList && sortTypeList.length"
        ></sl-drop-down-select>
        <sl-drop-down-select
          title="潜客状态"
          multiple
          :list="latentGuestStateList"
          @confirm="onSelectConfirm"
          v-model="params.latentGuestStateList"
          class="op-flex op-p-r-10"
          v-if="latentGuestStateList && latentGuestStateList.length"
        ></sl-drop-down-select>
        <sl-drop-down-select
          title="渠道来源"
          :list="sourceChannelList"
          @confirm="onSelectConfirm"
          v-model="params.sourceChannelList"
          class="op-flex op-p-r-10"
          v-if="sourceChannelList && sourceChannelList.length"
        ></sl-drop-down-select>
        <sl-drop-down-select
          title="分配状态"
          multiple
          :list="allocationStateList"
          @confirm="onSelectConfirm"
          v-model="params.allocationStateList"
          class="op-flex op-p-r-10"
          v-if="allocationStateList && allocationStateList.length"
        ></sl-drop-down-select>

        <view class="op-flex select-all-button" @tap="showScreen">
          <sl-icon
            label="筛选"
            labelPos="right"
            labelSize="26rpx"
            labelColor="#333"
            space="5"
            name="shaixuan"
            color="#666"
            size="14"
          ></sl-icon>
        </view>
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
      <view
        class="service-list"
        v-for="(item, index) in potentialList"
        :key="index"
        :class="{ 'op-m-b-base': index !== potentialList.length - 1 }"
      >
        <PotentialItem
          :item="item"
          :index="index"
          @read="readItem"
          :buttonList="potentialButtonList"
          :params="params"
          @showOtherAction="(e) => showOtherActionFun(e, item)"
        ></PotentialItem>
      </view>
      <view style="padding-bottom: 1rpx">
        <u-loadmore
          v-if="loadingStatus === 'loading' || (loadingStatus !== 'loading' && potentialList.length)"
          :status="loadingStatus"
          loading-text="努力加载中"
          loadmore-text="轻轻上拉"
          nomore-text="我是有底线的"
          bgColor="transparent"
        />
        <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
      </view>
    </scroll-view>
    <view id="safeBottomCustomer" class="safe-bottom-customer"></view>

    <PotentialPopup
      :createTimeList="createTimeList"
      :userScopeList="userScopeList"
      :followupTypeList="followupTypeList"
      :sortTypeList="sortTypeList"
      :sourceChannelList="sourceChannelList"
      :customerOrderFlag="customerOrderFlag"
      :latentGuestStateList="latentGuestStateList"
      :allocationStateList="allocationStateList"
      ref="potentialPopupRef"
      @changeTagList="changeTagList"
      @potentialSubmit="potentialSubmit"
      @confirm="screenConfirm"
      @close="screenClose"
      @onClickRead="screenOnClickRead"
    />

    <u-datetime-picker
      v-if="createTimeIsShow"
      :show="createTimeIsShow"
      :value="params[createTimeType]"
      :closeOntapOverlay="true"
      @close="createTimeIsShow = false"
      @cancel="createTimeIsShow = false"
      @confirm="confirmCreateTime"
      mode="date"
    ></u-datetime-picker>

    <!-- // 更多 -->
    <u-action-sheet
      :actions="otherActionList"
      :show="showOtherActionList"
      :closeOnClickOverlay="true"
      :safeAreaInsetBottom="true"
      :closeOnClickAction="true"
      @select="handleOperation"
      cancelText="取消"
      @close="showOtherActionList = false"
    ></u-action-sheet>
  </view>
</template>

<script>
import { mapActions } from 'vuex'
import { handleMenuPermission, btnCollector, objectToStyle } from '@/utils/tools'
import { Confirm } from '@/utils/dialog'

import PotentialPopup from './components/potential-popup'
import PotentialItem from './components/potential-item'

const paramsData = {
  searchText: '',
  shopId: '',
  salesmanId: '',
  isFollow: '',
  orderBy: 'createDt', // 创建时间排序
  orderByNewCustomer: true, // 未读置顶
  sourceChannel: '',
  sourceChannelList: '',
  beginCreateDt: new Date().getTime() - 365 * 24 * 3600 * 1000,
  endCreateDt: new Date().getTime(),
  scope: 'self',
  pageSize: 20,
  pageNo: 1,
  labelIds: [], // 标签ID列表
  customerSourceList: [], //客户来源
  createFlagList: '', // 创建标识
  newCustomer: false,
  allocationStateList: ['NOT_ASSIGN', 'ASSIGN'], //分配状态
  latentGuestStateList: ['NOT_RELATION', 'RELATION'], //潜客状态
  potCusStatusQueryList: []
}
export default {
  components: { PotentialPopup, PotentialItem },
  props: {
    scrollTop: {
      type: Number,
      default: 0
    }
    // addCustomerPermission: {
    //   type: Boolean,
    //   default: true
    // }
  },
  data() {
    return {
      // 滚动组件距离顶部的高度
      scrollContainerTop: 0,
      params: JSON.parse(JSON.stringify(paramsData)),
      // 是否正在加载
      loading: false,
      // 加载状态 loading loadmore nomore
      loadingStatus: 'loading',
      potentialList: [],
      total: 0,
      potentialButtonList: [
        {
          name: '关联/建档',
          title: '选择客户',
          type: 'guanliankehu',
          permission: 'potentialCustomer_relative',
          isH5: true,
          url: '/potential/#/pages/potential/selectCustomer',
          isHaveAuth: false
        },
        {
          name: '查看客户详情',
          title: '选择客户',
          type: 'yiguanliankehu',
          permission: 'potentialCustomer_relative',
          isH5: true,
          url: '/potential/#/pages/potential/selectCustomer',
          isHaveAuth: false
        },
        {
          name: '关联报备',
          type: 'guanlianbaobei',
          title: '新增报备',
          permission: 'potentialCustomer_relative',
          isH5: true,
          url: '/serviceNo/#/pages/serviceNo/report/reportHandler',
          isHaveAuth: false
        },
        {
          name: '查看报备详情',
          type: 'yiguanlianbaobei',
          permission: 'potentialCustomer_relative',
          isH5: true,
          url: '/potential/#/pages/potential/selectCustomer',
          isHaveAuth: false
        },
        {
          name: '跟进',
          title: '添加跟进',
          type: 'genjin',
          permission: 'potentialCustomer_follow',
          isH5: true,
          url: '/serviceNo/#/pages/serviceNo/addFollow',
          isHaveAuth: false
        },
        {
          name: '轨迹',
          title: '潜客详情',
          type: 'hudongleida',
          permission: '',
          isH5: true,
          url: '/potential/#/pages/potential/potentialInfo',
          isHaveAuth: false
        },
        {
          name: '分配',
          title: '分配客户',
          type: 'potential_assignedCustomer',
          permission: '',
          isH5: false,
          url: '',
          isHaveAuth: true,
          opCollectId: 'app_potential_assignedCustomer'
        },
        {
          name: '更多',
          title: '潜客详情',
          type: 'gengduo',
          permission: '',
          isH5: true,
          url: '/potential/#/pages/potential/potentialInfo',
          isHaveAuth: false
        }
      ],
      userScopeList: [],
      createTimeList: {
        beginCreateDt: new Date().getTime() - 365 * 24 * 3600 * 1000,
        endCreateDt: new Date().getTime()
      },
      followupTypeList: [
        { label: '全部', value: '', checked: true },
        { label: '待跟进', value: 'true', checked: false },
        { label: '超时跟进', value: 'false', checked: false }
      ],
      sortTypeList: [
        { label: '创建时间降序', value: 'createDt', checked: false },
        { label: '活跃时间降序', value: 'activeDt', checked: false },
        { label: '活跃分数升序', value: 'activeScore', checked: true }
      ],
      sourceChannelList: [],
      // 创建标识
      customerOrderFlag: [],
      selectTabsList: [],
      latentGuestStateList: [
        { label: '未关联', value: 'NOT_RELATION', checked: false },
        { label: '已建档', value: 'RELATION', checked: false },
        { label: '已删除', value: 'DELETED', checked: false }
      ], //潜客状态
      allocationStateList: [
        { label: '未分配', value: 'NOT_ASSIGN', checked: false },
        { label: '已分配', value: 'ASSIGN', checked: false }
      ], //分配状态
      selectAllTitle: ['跟进', '活跃排序', '渠道来源'],
      createTimeType: 'beginCreateDt',
      createTimeIsShow: false,
      showOtherActionList: false,
      otherActionList: [
        {
          name: '批量删除', // todo
          type: 'app/potential_all_delete',
          disabled: false,
          opCollectId: 'app_potential_all_delete'
        },
        {
          name: '删除', // todo
          type: 'app/potential_delete',
          disabled: false,
          opCollectId: 'app_potential_delete'
        }
      ],
      selectObj: null,
      isInitScope: true,
      scrollContentStyle: 'height: calc(100vh - 185px)'
    }
  },
  methods: {
    ...mapActions(['getListMenuByAccount', 'getDictHierarchyCacheList', 'selectDictMapByCon']),
    async getUserScope() {
      try {
        const { status, data, message } = await this.$http('customer/getUserScope')
        if (!status) {
          console.error('getUserScope error ', message)
          return
        }
        const potentialCustomer = data?.potentialCustomer || [
          {
            scope: 'all',
            name: '全部',
            menuId: '',
            checked: false
          }
        ]
        this.userScopeList = potentialCustomer
          .sort((a, b) => {
            return a.sort - b.sort
          })
          .reduce((ele, item) => {
            ele.push({
              label: item.name,
              value: item.scope,
              id: item.menuId || '',
              checked: false
            })
            return ele
          }, [])
      } catch (error) {
        console.error('getUserScope error ', error)
      }
    },
    // 初始化潜客范围类别
    scopeTypeInit() {
      if (this.userScopeList && this.userScopeList.length) {
        const positions = this.$store.getters?.userInfo?.positionList || []
        const positionsNames = positions.map((e) => e.type)
        const userScopeListNames = this.userScopeList.map((e) => e.value)
        const scopeObj = [
          { name: 'daogou', value: 'self' },
          { name: 'designer', value: 'self' },
          { name: 'dianzhang', value: 'shop' },
          { name: 'BuMenJiLi', value: 'department' },
          { name: 'ZhiYiJiLiRen', value: 'all' },
          { name: 'LaoBan', value: 'all' },
          { name: 'sysmanager', value: 'all' }
        ]

        scopeObj.forEach((item) => {
          if (positionsNames.includes(item.name) && userScopeListNames.includes(item.value)) {
            this.params.scope = item.value
          }
        })

        const selectedScope = this.userScopeList.find((item) => item.value === this.params.scope)
        if (!selectedScope) {
          const potentialScope = JSON.parse(JSON.stringify(this.userScopeList))[0]
          this.params.scope = potentialScope.value
        }
      }
    },
    checkCreateTime() {
      const isPass = this.params.beginCreateDt > this.params.endCreateDt
      if (isPass) {
        uni.showToast({
          title: '开始时间不能大于结束时间',
          icon: 'none'
        })
      }
      return isPass
    },
    confirmCreateTime(e) {
      let time = this.createTimeType === 'beginCreateDt' ? '00:00:00' : '23:59:59'
      time = new Date(`${this.$u.timeFormat(e.value, 'yyyy/mm/dd')} ${time}`).valueOf()
      this.params[this.createTimeType] = time
      this.createTimeList = {
        beginCreateDt: +this.params.beginCreateDt,
        endCreateDt: +this.params.endCreateDt
      }
      this.createTimeIsShow = false
      this.$forceUpdate()
      this.$nextTick(async () => {
        const isPass = await this.checkCreateTime()
        if (!isPass) {
          this.params.pageNo = 1
          this.total = 0
          this.$forceUpdate()
          this.getList()
        }
      })
    },
    selectTabsNow() {},
    async toSelectTabs({ index, index2, selectType }) {
      if (selectType === 'cancel') {
        return
      }
      this.selectTabsList[index].children[index2].checked = true
      switch (index) {
        case 1:
          this.sortTypeList.forEach((item3, index3) => {
            item3.checked = index2 === index3
          })
          break
        case 2:
          this.sourceChannelList.forEach((item3, index3) => {
            item3.checked = index2 === index3
          })
          break
        default:
          this.followupTypeList.forEach((item3, index3) => {
            item3.checked = index2 === index3
          })
      }
      this.selectToLoad({
        followupTypeList: this.followupTypeList,
        sortTypeList: this.sortTypeList,
        sourceChannelList: this.sourceChannelList
      })
    },
    setTelectTabsList() {
      this.selectTabsList = [
        {
          ...this.followupTypeList.filter((x) => x.checked)[0],
          isMultiple: false,
          children: this.followupTypeList
        },
        {
          ...this.sortTypeList.filter((x) => x.checked)[0],
          isMultiple: false,
          children: this.sortTypeList
        },
        {
          ...this.sourceChannelList.filter((x) => x.checked)[0],
          isMultiple: false,
          children: this.sourceChannelList
        }
      ]
    },
    showScreen() {
      this.$emit('changeScroll', true)
      this.$refs.potentialPopupRef && this.$refs.potentialPopupRef.show(this.params)
    },
    async screenConfirm(params) {
      Object.keys(params).forEach((key) => {
        this.params[key] = params[key]
      })
      this.params.pageNo = 1
      this.total = 0
      this.screenClose()
      this.getList()
    },
    screenClose() {
      this.$emit('changeScroll', false)
    },
    async screenOnClickRead(params) {
      Object.keys(params).forEach((key) => {
        this.params[key] = params[key]
      })
      this.params.pageNo = 1
      this.total = 0
      this.doReadAll()
      this.params.newCustomer = false
      setTimeout(() => {
        this.screenClose()
        this.getList()
      }, 1500)
    },

    async doReadAll(pageNo = 1) {
      if (this.loading) {
        return
      }
      pageNo === 1 && (this.potentialList = [])
      this.params.pageNo = pageNo

      const params = this.$deepClone(this.params)
      params.sourceChannelList = params.sourceChannelList && params.sourceChannelList.split(',')
      params.createFlagList = params.createFlagList && params.createFlagList.split(',')
      try {
        params.hasRelationCus = true
        params.potCusStatusQueryList = params.allocationStateList.concat(params.latentGuestStateList)
        delete params.allocationStateList
        delete params.latentGuestStateList
        const { status, message } = await this.$http('customer/readAllPotentialCustomer', params)
        if (!status) {
          this.$Toast(message || 'doReadAll error ')
          return
        }
      } catch (error) {
        console.error('doReadAll error ', error)
      }
    },
    changeTagList({ listName, item, index, isMultiple = false }) {
      this[listName].forEach((x, index2) => {
        const oldValue = isMultiple ? x.checked : false
        // x.checked = index === index2 ? !item.checked : oldValue
        if (index !== index2) {
          x.checked = oldValue
        } else if (!item.checked) {
          x.checked = !item.checked
        }
      })
      this.$forceUpdate()
    },
    // 获取按钮权限
    async getButtonMenuList() {
      const scopeConfig = {
        self: 'self',
        shop: 'shop',
        department: 'department',
        team: 'team',
        branch: 'branch',
        all: 'all'
      }
      const paramsScope = scopeConfig[this.params.scope]
      // 潜客权限
      let qiankePermission = []
      if (paramsScope) {
        qiankePermission = await this.getListMenuByAccount({
          menuPermission: `potentialCustomer_${paramsScope}`,
          treeFlag: false,
          filterRangeFlag: false
        })
      }
      const { permissionMapData } = handleMenuPermission(qiankePermission)

      const potentialButtonList = this.$deepClone(this.potentialButtonList)
      this.potentialButtonList = null
      this.potentialButtonList = potentialButtonList.reduce((prev, next) => {
        if (next.type === 'guanliankehu') {
          next.isHaveAuth = !!permissionMapData?.[next.permission]
        } else if (next.type === 'yiguanliankehu') {
          next.isHaveAuth = !!permissionMapData?.[next.permission]
        } else if (next.type === 'genjin') {
          next.isHaveAuth = !!permissionMapData?.[next.permission]
        } else if (next.type === 'hudongleida') {
          next.isHaveAuth = true
        } else if (next.type === 'guanlianbaobei') {
          next.isHaveAuth = true
          // next.isHaveAuth = !!permissionMapData?.[next.permission]
        } else if (next.type === 'yiguanlianbaobei') {
          next.isHaveAuth = !!permissionMapData?.[next.permission]
        } else if (next.type === 'gengduo') {
          next.isHaveAuth = true
        }
        prev.push(next)
        return prev
      }, [])
    },
    async getCustomerDicts() {
      // 客户状态字典数据
      const data = await this.selectDictMapByCon({
        dictTypeList: ['ROOT_MTDS_order_flag']
      })
      const { ROOT_MTDS_order_flag } = data
      // 创建标识字典数据
      const otherFlag = []
      this.customerOrderFlag = ROOT_MTDS_order_flag.filter((item) => {
        if (item.description === '其它') {
          otherFlag.push(item.value)
        }
        return item.description !== '其它' && item.code !== 'ROOT_MTDS_order_flag_normal_caxa'
      }).map((item) => {
        return { label: item.label, value: item.value, checked: false }
      })
      // 渠道来源字典数据
      const data1 = await this.getDictHierarchyCacheList({
        type: 'ROOT_DICT_RELATION_CONFIGURE_TYPE_SOURCE_CHANNEL'
      })
      const { ROOT_DICT_RELATION_CONFIGURE_TYPE_SOURCE_CHANNEL } = data1
      const sourceChannelList = ROOT_DICT_RELATION_CONFIGURE_TYPE_SOURCE_CHANNEL.reduce((prev, next) => {
        const composeDescription = next.composeDescription
        if (next.composeIsAvailable === 1 && composeDescription) {
          if (prev[composeDescription]) {
            prev[composeDescription].value.push(next.composeDictValues)
          } else {
            prev[composeDescription] = {
              label: next.composeDescription,
              value: [next.composeDictValues]
            }
          }
        }
        return prev
      }, {})
      this.sourceChannelList = Object.keys(sourceChannelList).reduce((prev, next) => {
        const value = sourceChannelList[next]?.value || []
        prev.push({
          label: next,
          value: value.join(',')
        })
        return prev
      }, [])
      this.sourceChannelList.unshift({ label: '全部', value: '' })
    },
    async selectToLoad({ followupTypeList, sortTypeList, sourceChannelList }) {
      const followupType = followupTypeList.filter((x) => x.checked)
      this.params.isFollow = followupType[0].value
      const sortType = sortTypeList.filter((x) => x.checked)
      this.params.orderBy = sortType[0].value
      const sourceChannel = sourceChannelList.filter((x) => x.checked)
      this.params.sourceChannel = sourceChannel[0].value
      this.params.pageNo = 1
      this.total = 0
      await this.setTelectTabsList()
      this.$forceUpdate()
      this.getList()
    },
    async potentialSubmit({ createTimeList, userScopeList, followupTypeList, sortTypeList, sourceChannelList, type }) {
      if (type === 'reset') {
        this.params = JSON.parse(JSON.stringify(paramsData))
        this.createTimeList = {
          beginCreateDt: +this.params.beginCreateDt,
          endCreateDt: +this.params.endCreateDt
        }
        this.userScopeList.forEach((item3) => {
          item3.checked = this.params.scope === item3.value
        })
        this.followupTypeList.forEach((item3) => {
          item3.checked = this.params.isFollow === item3.value
        })
        this.sortTypeList.forEach((item3) => {
          item3.checked = this.params.orderBy === item3.value
        })
        this.sourceChannelList.forEach((item3) => {
          item3.checked = this.params.sourceChannel === item3.value
        })
        return
      }
      this.params = {
        ...this.params,
        ...createTimeList
      }
      const userScope = userScopeList.filter((x) => x.checked)
      this.params.scope = userScope[0].value
      this.$forceUpdate()
      this.selectToLoad({ followupTypeList, sortTypeList, sourceChannelList })
    },
    async getList(pageNo = 1) {
      // if (!this.addCustomerPermission) {
      //   this.loadingStatus = 'nomore'
      //   this.loading = false
      //   return
      // }
      if (this.loading) {
        return
      }
      pageNo === 1 && (this.potentialList = [])
      this.params.pageNo = pageNo

      const params = this.$deepClone(this.params)
      params.sourceChannelList = params.sourceChannelList && params.sourceChannelList.split(',')
      params.createFlagList = params.createFlagList && params.createFlagList.split(',')
      try {
        this.loading = true
        this.loadingStatus = 'loading'
        params.hasRelationCus = true
        params.potCusStatusQueryList = params.allocationStateList.concat(params.latentGuestStateList)
        delete params.allocationStateList
        delete params.latentGuestStateList
        const { status, data, message } = await this.$http('customer/potentialPage', params)
        if (!status) {
          this.loadingStatus = this.potentialList.length < this.total ? 'loadmore' : 'nomore'
          this.loading = false
          this.$Toast(message || '潜客列表获取失败')
          return
        }
        const list = (data?.records || []).reduce((prev, next) => {
          prev.push({
            ...next,
            customerRegionText: next.customerRegionText ? next.customerRegionText.replace(/\./g, '') : ''
          })
          return prev
        }, [])
        // 计算新客户
        this.$emit('newCustomerCount', params)
        this.potentialList = this.potentialList.concat(list)
        this.total = data?.total || 0
        this.loadingStatus = this.potentialList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
      } catch (error) {
        this.loadingStatus = this.potentialList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
        console.error('客户列表获取', error)
      }
    },
    async resetList() {
      this.params = JSON.parse(JSON.stringify(paramsData))
      await this.getList()
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.potentialList.length < this.total) {
        this.getList(this.params.pageNo + 1)
      }
    },
    async onSearch() {
      this.params.pageNo = 1
      this.total = 0
      this.$forceUpdate()
      await this.getList()
    },
    setCreateTime(type) {
      let nowTime = new Date().getTime()
      nowTime = type === 'beginCreateDt' ? nowTime - 365 * 24 * 3600 * 1000 : nowTime
      let time = type === 'beginCreateDt' ? '00:00:00' : '23:59:59'
      time = new Date(`${this.$u.timeFormat(nowTime, 'yyyy/mm/dd')} ${time}`).valueOf()
      this.createTimeList[type] = +time
      this.params[type] = +time
      paramsData[type] = +time
      this.$forceUpdate()
    },
    // count用于控制是否只获取新客户数
    async initStart(params) {
      this.loading = false
      this.total = 0
      if (this.isInitScope) {
        await this.getUserScope()
        this.scopeTypeInit()
        this.isInitScope = false
      }

      this.getCustomerDicts()
      this.setCreateTime('beginCreateDt')
      this.setCreateTime('endCreateDt')
      this.setTelectTabsList()
      await this.getButtonMenuList()
      if (params) {
        Object.keys(params).forEach((key) => {
          this.params[key] = params[key]
        })
      }
      const scrollContentRect = await this.$u.getRect('#scrollContent')
      const scrollContentTop = scrollContentRect?.top || 0
      const safeBottomCustomerRect = await this.$u.getRect('#safeBottomCustomer')
      const safeBottomHeight = safeBottomCustomerRect?.height || 0
      this.scrollContentStyle = objectToStyle({
        height: `calc(100vh - (${scrollContentTop + safeBottomHeight}px)`
      })
      await this.getList()
    },
    // 下拉刷新
    pullDownRefresh() {
      this.resetParams()
      this.getList()
    },
    resetParams() {
      this.params.searchText = ''
      this.params.pageNo = 1
      this.total = 0
      this.potentialList = []
    },
    sortTypeConfirm() {
      this.params.orderByNewCustomer = false
      this.params.pageNo = 1
      this.total = 0
      this.getList()
    },
    // 选择筛选后的回调
    onSelectConfirm() {
      this.params.pageNo = 1
      this.total = 0
      this.getList()
    },
    // 更多面板
    showOtherActionFun(e, item) {
      this.selectObj = item
      this.showOtherActionList = true
    },
    // 更多
    async handleOperation(item) {
      if (item.disabled) {
        return
      }
      switch (item.name) {
        case '删除':
          if (this.selectObj && this.selectObj.potCusStatusDesc === '已建档') {
            Confirm({
              title: '温馨提示',
              content: '当前潜客已关联客户，删除后将解除关联关系',
              confirm: async () => {
                this.deletePotential()
              }
            })
            return
          } else {
            Confirm({
              title: '温馨提示',
              content: '确定删除潜客吗?',
              confirm: async () => {
                this.deletePotential()
              }
            })
          }
          break
        case '批量删除':
          this.$jumpTo({
            name: 'potential-batches-delete'
          })
          break
        default:
      }
      btnCollector(item.opCollectId)
    },
    async deletePotential() {
      const { status, message } = await this.$http('customer/deletePotentialCustomer', {
        potentialCustomerIds: [this.selectObj.id]
      })
      if (!status) {
        this.$Toast(message || '删除潜客失败')
      } else {
        this.$Toast('删除潜客成功')
        uni.$emit('refreshCustomer', { tabIndex: 1 })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.customer__potential {
  .search-select-box {
    background: #ffffff;
  }
  .add-service {
    font-size: 50rpx;
    color: #4367ff;
    margin-right: 10rpx;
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
  .select-all-button {
    padding-left: 10rpx;
    /* padding-top: 30rpx; */
    border-left: 1rpx solid #d8d8d8;
  }
  .scroll-content {
    padding: 16rpx 24rpx 0;
    box-sizing: border-box;
    color: #666;
    background: #f1f3f5;
    .service-list {
      background: #fff;
      border-radius: 12rpx;
    }
  }
  .loadmore-tips {
    padding: 12rpx 0;
  }

  .safe-bottom-customer {
    /* 兼容 iOS < 11.2 */
    height: calc(50px + constant(safe-area-inset-bottom));
    /* 兼容 iOS >= 11.2 */
    height: calc(50px + env(safe-area-inset-bottom));
  }
}
</style>
