<template>
  <view class="customer__service-no">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <view class="search-select-box">
      <view class="op-p-lg">
        <!-- 搜索区域 -->
        <view class="op-flex-1 search-box">
          <sl-search
            v-model="params.searchText"
            class="op-flex-1"
            placeholder="搜索客户姓名/电话/地址等"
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
    </view>
    <view class="scroll-content">
      <sl-scroll-list
        ref="opScrollList"
        :list="serviceNoList"
        :total="total"
        :loading="loadingStatus"
        @reachBottom="reachBottom"
        :bottom="80"
      >
        <view slot="content">
          <u-checkbox-group v-model="serviceVal" placement="column" @change="checkboxChange">
            <view class="service-list op-m-b-20" v-for="(item, index) in serviceNoList" :key="index">
              <view class="service-list-checkbox">
                <u-checkbox
                  activeColor="#3D7FFF"
                  labelColor="white"
                  :iconSize="14"
                  shape="circle"
                  :label="item.name"
                  :name="item.customerId"
                  v-model="item.checked"
                  v-if="!potential"
                ></u-checkbox>
                <u-checkbox
                  activeColor="#3D7FFF"
                  labelColor="white"
                  :iconSize="14"
                  shape="circle"
                  :label="item.name"
                  :name="item.id"
                  v-model="item.checked"
                  v-else
                ></u-checkbox>
              </view>
              <view class="service-list-item" v-if="potential">
                <PotentialItem
                  :item="item"
                  :index="index"
                  @read="readItem"
                  :params="paramsData"
                  @showOtherAction="(e) => showOtherActionFun(e, item)"
                  :showMenu="false"
                ></PotentialItem>
              </view>
              <view class="service-list-item" v-else>
                <ServiceNoItem
                  :item="item"
                  :index="index"
                  @read="readItem"
                  @changeParent="(e) => changeParentFun(e, item)"
                  @changeBox="changeBox"
                  :ifDefaultCheck="serviceVal.find((x) => x === item.customerId)"
                  :empty="empty"
                  :params="params"
                  :showMenu="false"
                  :showCheckbox="showServiceOrderCheckbox"
                ></ServiceNoItem>
              </view>
            </view>
          </u-checkbox-group>
        </view>
      </sl-scroll-list>
    </view>
    <!-- 全选继承 -->
    <view class="foot-fixed op-bg-fff">
      <u-row>
        <u-col span="3">
          <u-checkbox-group v-model="allCheck">
            <u-checkbox @change="checkChangeAll" name="all" shape="circle" label="全选"></u-checkbox>
          </u-checkbox-group>
        </u-col>
        <template v-if="selectState === 'salesman'">
          <u-col span="9">
            <!-- 业务员修改 -->
            <SalesmanPopup
              ref="SalesmanPopupRef"
              :serviceNoIds="serviceNoIds"
              :serviceOrderIds="serviceOrderIds"
              v-if="serviceVal.length"
            ></SalesmanPopup>
          </u-col>
        </template>
        <template>
          <u-col span="4">
            <view v-if="selectState === 'assignedCustomer'" @click="goToPage" class="blue">已继承记录</view>
          </u-col>
          <u-col span="4">
            <u-button
              type="info"
              shape="circle"
              @click="operate('no')"
              v-if="!serviceVal.length && ['disabled', 'assignedCustomer', 'lost'].includes(selectState)"
            >
              {{ btnText }}
            </u-button>
            <u-button
              type="primary"
              shape="circle"
              @click="operate"
              v-if="
                (serviceOrderIds.length && (serviceVal.length || showServiceOrderCheckbox)) ||
                (serviceVal.length && ['assignedCustomer', 'disabled', 'lost', 'stores'].includes(selectState))
              "
            >
              {{ btnText }} {{ ['assignedCustomer', 'disabled', 'lost', 'stores'].includes(selectState) ? ` (${serviceVal.length})` : '' }}
            </u-button>
          </u-col>
        </template>
      </u-row>
    </view>

    <!-- //失单弹框 -->
    <u-modal :show="showModal" :title="title" :showCancelButton="true" @confirm="confirmFun" @cancel="showModal = false" :asyncClose="true">
      <u-input :placeholder="placeholder" border="surround" v-model="loseReason" v-if="selectState === 'lost'"></u-input>
      <u-text :text="placeholder" align="center" v-if="selectState === 'disabled'"></u-text>
    </u-modal>

    <!-- 分配客户弹窗 -->
    <u-modal
      :show="showAssignedCustomerModal"
      title="温馨提示"
      :showCancelButton="true"
      @confirm="confirmAssignedCustomerFun"
      @cancel="showAssignedCustomerModal = false"
      :asyncClose="true"
    >
      <u-text :text="assignedCustomerModalText" align="center"></u-text>
    </u-modal>
  </view>
</template>

<script>
import { DEFAULT_HEAD } from '@/utils/_var'
import { initDateTime } from '@/utils/tools'
import { mapActions, mapGetters } from 'vuex'

import ServiceNoItem from '../components/service-no-item.vue'
import PotentialItem from '../components/potential-item.vue'
import SalesmanPopup from '@/pages-crm/customer-info/components/SalesmanPopup.vue'

export default {
  components: { ServiceNoItem, PotentialItem, SalesmanPopup },
  data() {
    return {
      defaultHead: DEFAULT_HEAD,
      //下拉筛选控制
      showDatetimePicker: false,
      // 是否正在加载
      loading: false,
      // 加载状态 loading loadmore nomore
      loadingStatus: 'loading',
      timeSort: 'desc',
      userScopeList: [],
      selectTabsList: [],
      selectAllTitle: ['时间选择', '客户状态', '渠道来源'],
      // 时间排序选项
      sortTypeList: [],
      // 时间排序value
      sortTypeValue: 'activeDt-desc',
      // 客户状态选项
      customerStatusList: [],
      // 客户状态value
      customerStatusValue: [],
      // 渠道来源选项
      sourceChannelList: [],
      serviceNoList: [],
      total: 0,
      pickerKey: 'beginCreateDt',
      params: {
        customerName: '',
        customerTel: '',
        serviceNo: '',
        customerAddress: '',
        salesman: '',
        reportUserName: '',
        beginCreateDt: initDateTime().startDate, // 建档时间开始
        endCreateDt: initDateTime().endDate, // 建档时间结束
        isRepeat: '', // 重复建档
        customerRank: '', // 星标客户
        isFollow: '', // 跟进状态
        isFollowTxt: '',
        orderBy: 'createDt', // 活跃排序
        orderByNewCustomer: true,
        isPayed: '', // 是否交款
        customerSource: '',
        sourceChannel: '', // 渠道来源sourceChannelList
        sourceChannelList: '', // 渠道来源
        sourceChannelListName: '',
        shopId: '',
        salesmanId: '',
        scope: 'self',
        pageSize: 20,
        pageNo: 1,
        customerStatusList: [], // 客户状态
        searchText: '',
        client: 'wx',
        userStatus: '',
        isArrears: '', // 是否欠款
        channelLabel: '', // 电商标签
        labelIds: '', // 标签ID列表
        hasArrived: '', // 是否已进店，true/false
        correlateWechat: '', // 是否关联潜客微信，true/false
        desc: true,
        newCustomer: false
      },
      // 客户模块权限
      serviceNoMenuDataList: null,
      allCheck: [],
      selectObj: null,
      selectState: '',
      serviceVal: [],
      btnText: '',
      showModal: false,
      title: '',
      placeholder: '请输入失单原因',
      loseReason: '',
      radiovalue: '',
      potential: '',
      empty: false,
      currentCustomerId: '',
      showAssignedCustomerModal: false,
      assignedCustomerModalText: '',
      assignedMember: {}
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'userMenuHref']),
    // 获取已选中的服务单ID
    serviceOrderIds() {
      return this.serviceNoList.reduce((ele, item) => {
        const orderIds = (item?.orderList || []).reduce((ele1, item1) => {
          item1.checked && ele1.push(item1.id)
          return ele1
        }, [])
        ele.push(...orderIds)
        return ele
      }, [])
    },
    // 获取已选中的服务号id
    serviceNoIds() {
      const newList = this.serviceNoList.filter((item) => this.serviceVal.includes(item.customerId))
      if (newList.length) {
        return newList.map((item) => item.serviceId)
      }
      return []
    },
    showServiceOrderCheckbox() {
      return ['designer', 'lost'].includes(this.selectState)
    }
  },
  watch: {
    params: {
      handler(n) {
        this.$emit('change', n.scope)
      },
      immediate: true,
      deep: true
    }
  },
  mounted() {
    // / 设置更多菜单
    this.$nextTick(() => {
      if (this.$refs.opScrollList) {
        if (this.systemInfo.uniPlatform === 'mp-weixin') {
          if (this.systemInfo.windowHeight / 100 > 7.3) {
            this.$refs.opScrollList.scrollListHeight = '84vh'
          } else {
            this.$refs.opScrollList.scrollListHeight = '79vh'
          }
        }
      }
    })
    // 初始化字典，为了给SalesmanPopup组件用
    this.selectDictMapByCon({
      dictTypeList: ['ROOT_brand', 'ROOT_category'],
      restart: true
    })
  },
  async onLoad(query) {
    this.setTitle(query)
    await this.getUserScope()
    await this.customerTypeInit()
    this.selectState = query.selectState
    query.btnText && (this.btnText = query.btnText)
    this.potential = query.potential || query?.fromType === 'potential'
    if (['disabled', 'lost', 'assignedCustomer'].includes(this.selectState)) {
      this.currentCustomerId = query?.customerId || query?.potentialId || ''
      const params = this.params
      this.params = query.currentParams ? JSON.parse(query.currentParams) : params
    }
    if (query?.orderBy) {
      this.params.orderBy = query.orderBy
    }
    if (query?.scope) {
      this.params.scope = query.scope
    }
    if (query?.userStatus) {
      this.params.userStatus = query.userStatus
    }
    if (query?.cleanTime === 'yes') {
      this.params.beginCreateDt = ''
      this.params.endCreateDt = ''
    }
    await this.getList()
  },
  // 下拉刷新
  onPullDownRefresh() {
    this.resetParams()
    this.getList()
  },
  methods: {
    ...mapActions(['getListMenuByAccount', 'selectDictMapByCon', 'getDictHierarchyCacheList']),
    setTitle(query) {
      const titleList = {
        customer: {
          title: '选择分配客户',
          btnText: '分配客户'
        },
        potential: {
          title: '选择分配潜客',
          btnText: '分配客户'
        },
        lost: {
          title: '选择失单服务单',
          btnText: '失单'
        },
        disabled: {
          title: '选择失效服务号',
          btnText: '失效'
        },
        salesman: {
          title: '修改业务员',
          btnText: '确定'
        },
        designer: {
          title: '修改设计师',
          btnText: '确定'
        },
        stores: {
          title: '修改门店',
          btnText: '确定'
        }
      }
      let title = query.title || ''
      if (query?.fromType && titleList[query?.fromType]) {
        this.btnText = titleList[query?.fromType].btnText
        title = titleList[query?.fromType].title
      }
      if (title) {
        uni.setNavigationBarTitle({
          title: title
        })
      }
    },
    // 复选框选择
    changeParentFun(obj, item) {
      if (obj.flag) {
        if (obj.select === 'all') {
          this.serviceVal.push(item.customerId)
        } else {
          // eslint-disable-next-line no-lonely-if
          if (this.serviceVal.find((x) => x === item.customerId)) {
            this.serviceVal = this.serviceVal.filter((x) => x !== item.customerId)
          }
        }
        this.empty = false
      } else {
        // eslint-disable-next-line no-lonely-if
        if (this.serviceVal.find((x) => x === item.customerId)) {
          this.serviceVal = this.serviceVal.filter((x) => x !== item.customerId)
        }
        this.empty = true
      }
    },
    changeBox(obj) {
      let findIndex = null
      if (this.potential) {
        findIndex = this.serviceNoList.findIndex((e) => e.id === obj.id)
      } else {
        findIndex = this.serviceNoList.findIndex((e) => e.customerId === obj.customerId)
      }
      if (findIndex !== -1) {
        // this.serviceNoList[findIndex] = obj
        this.$set(this.serviceNoList, findIndex, obj)
        this.$forceUpdate()
      }
    },
    checkboxChange(val) {
      if (this.showServiceOrderCheckbox) {
        this.serviceVal = val
        const indexList = []
        const noList = []
        this.serviceNoList.map((ele, index) => {
          if (val.includes(this.potential ? ele.id : ele.customerId)) {
            indexList.push(index)
          } else {
            noList.push(index)
          }
        })
        indexList.map((findIndex) => {
          this.serviceNoList[findIndex].orderList.forEach((ele) => {
            ele.checked = true
          })
          this.$set(this.serviceNoList, findIndex, this.serviceNoList[findIndex])
          this.$forceUpdate()
        })

        noList.map((findIndex) => {
          this.serviceNoList[findIndex].orderList.forEach((ele) => {
            ele.checked = false
          })
          this.$set(this.serviceNoList, findIndex, this.serviceNoList[findIndex])
          this.$forceUpdate()
        })
        if (noList.length) {
          this.empty = true
        }
        this.$forceUpdate()
      }
    },
    // 全选
    checkChangeAll(e) {
      if (e) {
        if (this.potential) {
          this.serviceVal = this.serviceNoList.map((item) => item.id)
        } else {
          this.serviceVal = this.serviceNoList.map((item) => item.customerId)
        }
      } else {
        this.serviceVal = []
      }
    },
    // 失单操作
    operate(type) {
      console.log('serviceVal', this.serviceVal)
      console.log('serviceOrderIds', this.serviceOrderIds)
      if (type === 'no') {
        if (this.selectState === 'lost') {
          this.$Toast('请选择服务单')
        } else if (this.selectState === 'disabled') {
          this.$Toast('请选择服务号')
        } else if (this.selectState === 'assignedCustomer') {
          if (this.potential) {
            this.$Toast('请选择潜客')
          } else {
            this.$Toast('请选择服务号')
          }
        }
      } else if (this.selectState === 'lost') {
        this.showModal = true
        this.title = '是否确认批量失单'
        this.placeholder = '请输入失单原因'
      } else if (this.selectState === 'disabled') {
        this.showModal = true
        this.title = '温馨提示'
        this.placeholder = '确定批量失效所选择的服务号？'
      } else if (this.selectState === 'assignedCustomer') {
        const params = {
          positionType: '',
          callBack: 'ALLOT_CHOOSE_MEMBER_CALLBACK',
          title: '选择人员'
        }
        this.$jumpTo({ name: 'choose-member', params })
        uni.$on('ALLOT_CHOOSE_MEMBER_CALLBACK', this.assignedCustomer)
      } else if (this.selectState === 'designer') {
        uni.$on('CHOOSE_MEMBER_CALLBACK', this.modifyDesigner)
        const params = {
          positionType: '',
          callBack: 'CHOOSE_MEMBER_CALLBACK',
          title: '选择设计师'
        }
        this.$jumpTo({ name: 'choose-member', params })
      } else if (this.selectState === 'stores') {
        uni.$on('CHOOSE_SHOP_CALLBACK', this.modifyStores)
        const params = {
          single: 1,
          callback: 'CHOOSE_SHOP_CALLBACK',
          title: '选择门店'
        }
        this.$jumpTo({ name: 'choose-shop', params })
      }
    },
    // 分配客户
    async assignedCustomer(e) {
      this.assignedMember = e.length ? e[0] : {}
      const list = this.serviceNoList.filter((item) => this.serviceVal.includes(this.potential ? item.id : item.customerId))
      let selectedCustomerInfo = ''
      if (list.length) {
        selectedCustomerInfo = (this.potential ? list[0].nickName : list[0].customerName) + '等等' + list.length + '个客户'
      }
      if (this.assignedMember.name) {
        this.showAssignedCustomerModal = true
        this.assignedCustomerModalText = `已选择${selectedCustomerInfo}继承给${this.assignedMember.name}？`
      }
    },
    async confirmAssignedCustomerFun() {
      let params = {}
      if (this.potential) {
        params = {
          inheritContent: 'customer',
          inheritType: 'on_job',
          potentialCustomerIds: this.serviceVal,
          salesmanId: this.assignedMember.id
        }
      } else {
        params = {
          inheritContent: 'customer',
          inheritType: 'on_job',
          mtdsCustomerIds: this.serviceVal,
          salesmanId: this.assignedMember.id
        }
      }
      this.$http('customer/inherit', params).then((res) => {
        if (res.status) {
          this.showAssignedCustomerModal = false
          this.$Toast('客户继承成功')
          uni.$emit('refreshCustomer', { tabIndex: this.potential ? 1 : 0 })
        }
      })
    },
    async modifyDesigner(e) {
      const designer = e.length ? e[0]['name'] : ''
      const designerId = e.length ? e[0]['id'] : ''
      const { status, message } = await this.$http('customer/multiUpdateOrder', {
        designer,
        designerId,
        orderIds: this.serviceOrderIds
      })
      if (status) {
        this.$Toast('修改成功')
        setTimeout(() => {
          this.$back()
        }, 2000)
      } else {
        uni.showModal({
          title: '温馨提示',
          content: message,
          showCancel: false
        })
      }
      uni.$off('CHOOSE_MEMBER_CALLBACK')
    },
    async modifyStores(e) {
      const shopId = e.length ? e[0]['shopId'] : ''
      const params = {
        serviceIds: this.serviceNoIds, // 服务号ID
        salesmanId: '', // 导购ID
        shopId, // 门店ID
        reportUserId: '' // 报备人员ID
      }
      const { status, message } = await this.$http('customer/batchUpdate', params)
      if (status) {
        setTimeout(() => {
          this.$Toast('修改成功', () => {
            this.$back()
          })
        }, 500)
      } else {
        setTimeout(() => {
          this.$Toast(message || '修改失败')
        }, 500)
      }
      uni.$off('CHOOSE_SHOP_CALLBACK')
    },
    confirmFun() {
      // 失单
      if (this.selectState === 'lost') {
        if (!this.loseReason) {
          this.$Toast(this.placeholder)
          return
        } else {
          this.$http('customer/batchLoseOrder', {
            orderIds: this.serviceOrderIds, //
            loseReason: this.loseReason
          }).then((res) => {
            this.$Toast(res.message)
            uni.$emit('refreshCustomer', { tabIndex: 0 })
            this.showModal = false
            setTimeout(() => {
              uni.navigateBack()
            }, 1000)
          })
        }
      } else if (this.selectState === 'disabled') {
        // 失效
        const newList = this.serviceNoList.filter((item) => this.serviceVal.includes(item.customerId))
        let serviceNoIds = []
        if (newList.length) {
          serviceNoIds = newList.map((item) => item.serviceId)
        }
        this.$http('customer/invalidService', {
          serviceIds: serviceNoIds,
          invalidReason: '失效'
        }).then((res) => {
          this.$Toast(res.message)
          uni.$emit('refreshCustomer', { tabIndex: 0 })
          this.showModal = false
          setTimeout(() => {
            uni.navigateBack()
          }, 1000)
        })
      } else if (this.selectState === 'hetong') {
        // hetong
        this.showModal = false
      }
    },
    resetParams() {
      this.params.pageNo = 1
      this.total = 0
      this.serviceNoList = []
    },
    // 输入框搜索 change
    async onSearch() {
      this.resetParams()
      await this.getList()
    },
    async getList(pageNo = 1) {
      if (this.loading) {
        return
      }
      pageNo === 1 && (this.serviceNoList = [])
      this.params.pageNo = pageNo
      const customerStatusList = this.params?.customerStatusList || []
      const params = this.$deepClone(this.params)
      // params['customerStatusList'] = customerStatusList.join(',')
      params['customerStatusList'] = customerStatusList
      try {
        this.loading = true
        this.loadingStatus = 'loading'
        let res = null
        if (this.potential) {
          params.hasRelationCus = true
          res = await this.$http('customer/potentialPage', params)
        } else {
          res = await this.$http('customer/serviceNoPage', params)
        }
        const { status, data, message } = res
        if (!status) {
          this.loadingStatus = this.serviceNoList.length < this.total ? 'loadmore' : 'nomore'
          this.$Toast(message || '客户列表获取失败')
          return
        }
        const list = (data?.records || []).reduce((prev, next) => {
          prev.push({
            ...next,
            customerRegionText: next.customerRegionText ? next.customerRegionText.replace(/\./g, '') : ''
          })
          return prev
        }, [])
        this.serviceNoList = this.serviceNoList.concat(list)
        this.total = data?.total || 0
        this.loadingStatus = this.serviceNoList.length < this.total ? 'loadmore' : 'nomore'
        if (['disabled', 'lost', 'assignedCustomer'].includes(this.selectState)) {
          this.currentCustomerId && !this.serviceVal.includes(this.currentCustomerId) && this.serviceVal.push(this.currentCustomerId)
          this.serviceNoList = this.serviceNoList.map((item) => {
            item.orderList.forEach((orderItem) => {
              orderItem.checked = this.serviceVal.includes(this.potential ? item.id : item.customerId)
            })
            return { ...item, checked: this.serviceVal.includes(this.potential ? item.id : item.customerId) }
          })
        }
        this.loading = false
      } catch (error) {
        this.loadingStatus = this.serviceNoList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
        console.error('客户列表获取', error)
      }
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.serviceNoList.length < this.total) {
        this.getList(this.params.pageNo + 1)
      }
    },
    async getUserScope() {
      try {
        const { status, data, message } = await this.$http('customer/getUserScope')
        if (!status) {
          console.error('getUserScope error ', message)
          return
        }
        const customer = data?.customer || [
          {
            scope: 'all',
            name: '全部',
            menuId: '',
            checked: false
          }
        ]
        this.userScopeList = customer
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
    // 初始化客户类别
    async customerTypeInit() {
      if (this.userScopeList && this.userScopeList.length) {
        // 导购，设计师默认我的，店长默认本店，部门经理默认部门
        const positions = this.$store.getters?.userInfo?.positionList || []
        const positionsStr = JSON.stringify(positions)
        const userScopeListStr = JSON.stringify(this.userScopeList)
        const scopeObj = [
          { name: 'daogou', value: 'self' },
          // { name: 'designer', value: 'self' },
          { name: 'designer', value: 'relation' },
          { name: 'dianzhang', value: 'shop' },
          { name: 'BuMenJiLi', value: 'department' },
          { name: 'ZhiYiJiLiRen', value: 'all' },
          { name: 'LaoBan', value: 'all' },
          { name: 'sysmanager', value: 'all' }
        ]
        scopeObj.forEach((item) => {
          // 如果存在对应角色并有对应角色权限则
          if (positionsStr.indexOf(item.name) > -1 && userScopeListStr.indexOf(item.value) > -1) {
            this.params.scope = item.value
          }
        })
        const selectedScope = this.userScopeList.find((item) => item.value === this.params.scope)
        if (!selectedScope) {
          const customerType = JSON.parse(JSON.stringify(this.userScopeList))[0]
          this.params.scope = customerType.value
        }
      }
    },
    readItem(index) {
      this.serviceNoList[index]['newCustomer'] = false
    },
    // 已继承记录
    goToPage() {
      this.$jumpTo({
        name: 'customer-inheritRecord'
      })
    },
    // 单选合同
    radioChange(e, item, type) {
      if (type === 'click') {
        this.radiovalue = item.serviceId
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.customer__service-no {
  height: 100vh;
  overflow: hidden;
  // padding-bottom: 50px;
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
  .select-all-button {
    padding-left: 15rpx;
    border-left: 1rpx solid #d8d8d8;
  }
  .scroll-content {
    padding: 16rpx 12rpx;
    box-sizing: border-box;
    color: #666;
    background: #f1f3f5;
    // height: calc(100% - 200rpx);
    // overflow: auto;
    // overflow: hidden;
    .service-list {
      background: #fff;
      border-radius: 12rpx;
      display: flex;
      &-checkbox {
        width: 36rpx;
        padding-left: 10rpx;
        padding-top: 28rpx;
      }
      &-item {
        flex: 1;
      }
    }
  }
  .foot-fixed {
    padding: 20rpx 24rpx;
    position: fixed;
    width: calc(100% - 48rpx);
    bottom: 0;
    z-index: 99;
    padding-bottom: calc(constant(safe-area-inset-bottom) + 24rpx);
    padding-bottom: calc(env(safe-area-inset-bottom) + 24rpx);
  }
  .loadmore-tips {
    padding: 12rpx 0;
  }
  .radio {
    background: #ddd;
    border-radius: 10rpx;
    padding: 10rpx;
    .radio-item {
      width: 46rpx;
    }
  }
  .blue {
    color: #5581ed;
  }
}
</style>
