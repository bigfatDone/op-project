<template>
  <view class="pages-todo-task__list">
    <!-- 滚动列表模块 -->
    <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading" ref="opScrollList" style="width: 650rpx">
      <view slot="head">
        <sl-search
          :disabled="type === 'select'"
          placeholder="搜索客户姓名、电话、地址"
          v-model="params.keywords"
          @onSearch="onSearch"
          showAction
          clearabled
          backgroundColor="#fff"
          bgColor="#f5f5f5"
          class="op-case-search"
        >
          <template #right>
            <sl-icon space="10" name="shaixuan" color="#4367ff" size="18" @click="handleRightSearch"></sl-icon>
          </template>
        </sl-search>
        <!-- 下拉选择 -->
        <view class="drop-down-select">
          <sl-drop-down-select
            title="任务范围"
            :list="dicObj.taskScopeList"
            :disabled="loading === 'loading'"
            @confirm="confirmTaskScope"
            v-model="params.scope"
            class="op-flex op-p-r-10"
            v-if="dicObj.taskScopeList && dicObj.taskScopeList.length"
          ></sl-drop-down-select>
          <sl-drop-down-select
            title="任务节点"
            :list="dicObj.taskNodeList"
            :disabled="loading === 'loading'"
            :isEssential="true"
            @confirm="confirmTaskNode"
            v-model="params.standardTaskCode"
            class="op-flex op-p-r-10"
            v-if="dicObj.taskNodeList && dicObj.taskNodeList.length"
          ></sl-drop-down-select>
          <sl-drop-down-select
            title="客户确认状态"
            :list="dicObj.confirmStatusList"
            :disabled="loading === 'loading'"
            @confirm="confirmStatus"
            v-model="params.contractConfirmStatus"
            class="op-flex op-p-r-10"
            v-if="dicObj.confirmStatusList && dicObj.confirmStatusList.length"
          ></sl-drop-down-select>
        </view>
      </view>
      <view v-if="dataList.length" slot="content" class="scroll-list__content">
        <view v-for="(item, index) in dataList" :key="index" class="list-item op-m-b-lg">
          <view class="op-flex-y-center op-flex-between">
            <view class="list-item-title" @click="toServiceOrderInfo(item)">
              任务节点: {{ item.standardTaskCodeText || item.taskName }}
              <text class="list-item-status op-m-l-10" v-if="item.contractConfirmStatus">[{{ item.contractConfirmStatusText }}]</text>
            </view>
            <view class="list-item-brand op-flex-xy-center">
              <i :class="['op-brand', 'op-' + item.brand]"></i>
              <i :class="['op-category', 'op-' + item.category]"></i>
            </view>
          </view>
          <view>
            <view class="list-item-time">
              {{ formatDate(item.planStartDt, 'yyyy/MM/dd') }} - {{ formatDate(item.planCompleteDt, 'yyyy/MM/dd') }}
            </view>
            <u-tag v-if="item.isDelay" text="已延期"></u-tag>
          </view>
          <view class="list-item-dec op-p-lg">
            <view class="list-item-dec-title">
              <text @longpress="$copyText(item.customerName, '客户姓名')">{{ item.customerName }}</text>
              <span @click="makePhoneCall(item.customerTel)" @longpress="$copyText(item.customerTel, '客户手机号')">
                {{ item.customerTel }}
                <sl-crm-tel-decrypt
                  class="op-m-l-10"
                  style="display: inline-block; vertical-align: middle"
                  :tel="item.customerTel"
                  :customerId="item.customerId"
                  scene="customer_tel"
                  @telDecrypt="
                    (tel) => {
                      dataList[index].customerTel = tel
                    }
                  "
                ></sl-crm-tel-decrypt>
              </span>
            </view>
            <view class="list-item-dec-text op-m-t-10">{{ item.customerAddress }}</view>
          </view>
          <view class="op-p-lg btns">
            <!-- 待客户确认 只展示查看按钮 -->

            <template v-if="item.contractConfirmStatus === 'confirming'">
              <view class="op-m-l-lg">
                <u-button type="primary" plain size="mini" shape="circle" @tap="handleTask(item, 'detail')">查看</u-button>
              </view>
              <view class="op-m-l-lg" v-if="showVCodeSecurity(item)">
                <u-button type="primary" plain size="mini" shape="circle" @tap="handleTaskShare(item, 'code')">输入验证码</u-button>
              </view>
              <view class="op-m-l-lg" v-if="showVCodeMessage(item)">
                <u-button type="primary" plain size="mini" shape="circle" @tap="sendVCodeMessage(item)">发送验证码短信</u-button>
              </view>
              <view class="op-m-l-lg">
                <u-button type="primary" size="mini" shape="circle" @tap="handleTaskShare(item, 'share')">转发给客户</u-button>
              </view>
            </template>
            <!-- <view v-if="item.contractConfirmStatus === 'confirming' && params.scope === 'self'" class="op-m-l-lg">
              <u-button type="primary" size="mini" shape="circle" @tap="handleTask(item, 'message')">验证码确认</u-button>
            </view> -->
            <template v-else-if="item.contractConfirmStatus !== 'confirming' && params.scope === 'self'">
              <view v-if="delayAuthority(item.standardTaskCode)" class="op-m-l-lg">
                <u-button type="primary" plain size="mini" shape="circle" @tap="handleDelay(item)">延期办理</u-button>
              </view>
              <view v-if="item.canFallback" class="op-m-l-lg">
                <u-button type="primary" plain size="mini" shape="circle" @tap="handlerReturnTask(item)">回退</u-button>
              </view>
              <view v-if="isPhoneTask(item.standardTaskCode, item.workflowType)" class="op-m-l-lg">
                <u-button type="primary" size="mini" shape="circle" @tap="handleTask(item)">办理</u-button>
              </view>
            </template>
          </view>
        </view>
      </view>
    </sl-scroll-page>
    <!-- 搜索Popup Start -->
    <SearchPopup
      ref="searchPopupRef"
      :params="params"
      :dicObj="dicObj"
      @confirm="searchPopupConfirm"
      @reset="searchPopupReset"
      @close="popupClose"
    ></SearchPopup>
    <!-- 搜索Popup End -->

    <!-- 延期办理 Start -->
    <DelayHandlePopup ref="delayHandlePopupRef" @confirm="getDataList()"></DelayHandlePopup>
    <!-- 延期办理 End -->

    <!-- 个人中心小程序码 Start -->
    <SmallProgramPopup
      ref="smallProgramPopupRef"
      :shareData="shareData"
      :orderSimpleInfo="orderSimpleInfo"
      @painterConfigChange="painterConfigChange"
    ></SmallProgramPopup>

    <KuPainter
      customStyle="position: absolute; left: -99999rpx;"
      :dancePalette="painterConfig.dancePalette"
      :palette="painterConfig.palette"
      :LRU="true"
      @didShow="handleDidShow"
      @imgOK="handleImgOk"
      @imgErr="handleImgErr"
      scaleRatio="7"
    />
    <!-- 个人中心小程序码 End -->

    <!-- 验证码 Start -->
    <u-modal
      :show="modalObj.showModal"
      title="输入验证码"
      :showCancelButton="true"
      @confirm="confirmFun"
      @cancel="modalObj.showModal = false"
    >
      <u-row gutter="10" customStyle="margin-bottom: 10px">
        <u-col span="4">
          <u-text text="验证码" align="right"></u-text>
        </u-col>
        <u-col span="8">
          <u-input v-model="modalObj.value" placeholder="请输入验证码" type="number" />
        </u-col>
      </u-row>
    </u-modal>

    <u-modal
      :show="isHoursVisible"
      title="温馨提示"
      @close="isHoursVisible = false"
      @cancel="isHoursVisible = false"
      @confirm="isHoursVisible = false"
    >
      <view style="text-indent: 32rpx; font-size: 26rpx">
        <text>
          欧派品牌的服务单发起合同确认后24小时内需消费者前往小程序【欧派家居集团】手动确认合同，如24小时未确认，您可再次手动点击“发送验证码短信”按钮，系统可下发短信验证码给客户。
        </text>
        <view class="op-flex op-flex-y-center op-m-y-40">
          <view>小程序二维码：</view>
          <sl-image width="240rpx" height="240rpx" radius="8rpx" bg-color="d8d8d8" :isPreview="true" :src="imageModalUrl"></sl-image>
        </view>
      </view>
    </u-modal>
  </view>
</template>

<script>
// 任务列表 目前只有合同签订任务
import { mapActions, mapGetters } from 'vuex'
import { formatDate, initDateTime } from '@/utils/tools'
import { makePhoneCall } from '@/utils/uniapi'
import env from '@/utils/env'

import SearchPopup from './components/searchPopup.vue'
import DelayHandlePopup from './components/delayHandlePopup.vue'
import SmallProgramPopup from '../contract/components/smallProgramPopup.vue'
import KuPainter from '@/root-components/ku-painter'

export default {
  components: { SearchPopup, DelayHandlePopup, SmallProgramPopup, KuPainter },
  data() {
    return {
      loading: '',
      params: {
        keywords: '',
        brand: '',
        category: '',
        customerAddress: '', // 客户地址
        customerName: '', // 客户姓名
        customerTel: '', // 客户手机号
        no: '', // 服务单号
        contractDeliverDtS: '', // 合同交期开始
        contractDeliverDtE: '', // 合同交期结束
        planCompleteDtS: '', // 计划完成时间开始
        planCompleteDtE: '', // 计划完成时间结束
        planStartDtE: '', // 计划开始时间开始
        planStartDtS: '', // 计划开始时间结束
        contractDeliverDt: '', // 合同交期
        planStartDt: '', // 计划开始时间
        planCompleteDt: '', // 计划完成时间
        createDtS: '', // 任务到达时间-开始
        createDtE: '', // 任务到达时间-结束
        principalId: '', // 责任人
        serviceNo: '', // 服务号
        shopId: '', // 门店
        standardTaskCode: '', // 任务类型
        taskStatusQueryType: '', //查询类型
        isArrears: '', // 是否欠款
        status: 'todo', // 任务状态
        isGroup: '', // 是否齐套
        // 我的任务:self--我的下属任务:branch--全部任务:all--本店任务:shop--部门任务:department--我的历史任务:myHistory
        scope: 'self', // 查询范围
        type: 'tasks',
        contractConfirmStatus: '', //客户确认状态
        pageNo: 1,
        pageSize: 10
      },
      total: 0, // 总条数
      dataList: [],
      orderSimpleInfo: {},
      modalObj: {
        showModal: false,
        value: '',
        orderId: ''
      },
      orderId: '',
      disabledScroll: false,
      disabledDropDown: false,
      dicObj: {
        taskScopeList: [],
        confirmStatusList: [],
        taskNodeList: []
      },
      painterConfig: {
        palette: null, // 静态模板
        dancePalette: null, // 动态模板
        currentPalette: null // 获取模板
      },

      isHoursVisible: false,
      imageModalUrl: `${env.ossUrl}/MTDS/sale-tool-frontend/images/mp-qrcode/uc-mp-home_black.png`
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 分享带的参数。
    shareData() {
      return {
        shareType: 'contractSigned',
        saleOrgId: this?.userInfo?.orgId,
        title: this?.customerInfo?.name ? `${this.customerInfo?.name}的合同签订任务` : '合同签订',
        orderId: this.orderId,
        mtdsUserId: this?.userInfo?.id
      }
    },
    // 客户信息
    customerInfo() {
      return this.orderSimpleInfo?.customerInfo
    }
  },
  watch: {
    // 控制页面滚动效果 比用class效果更好 不会导致top置顶问题
    disabledScroll: {
      deep: true,
      handler(value) {
        wx.setPageStyle({
          style: {
            overflow: value ? 'hidden' : 'unset'
          }
        })
      }
    }
  },
  methods: {
    ...mapActions(['getDictSimple']),
    formatDate,
    makePhoneCall,
    showVCodeSecurity(item) {
      return (item?.brand === 'brand_oppein' && item?.sentConfirmVerificationCode) || item.contractConfirmStatus === 'confirming'
    },
    showVCodeMessage(item) {
      return item?.brand === 'brand_oppein' && item?.contractConfirmStatus === 'confirming' && !item?.sentConfirmVerificationCode
    },
    // 是否未手机端处理任务
    isPhoneTask(taskCode, workflowType) {
      if (workflowType === 'workflow_orderType_design') {
        return true
      }
      switch (taskCode) {
        case 't_xiadan': //下单//12
        case 't_dingdanxiadan': //订单下单
        case 't_xiadanchuangjian': //下单创建//650
        case 't_dingdanchaidan': //订单拆单//700
        case 't_dingdanshenjia': //订单审价//800
        case 't_dingdanshentu': //订单审图//900
        case 't_dingdanchuandan': //订单传单//1000
        case 't_dingdangendan': //订单跟单//1100
        case 't_diaodu': //调度//dd
        case 't_huifang': //回访//hf
        case 't_chubaojiabiao': //出报价表//design_bj
        case 't_xuqiuqueren': //需求确认//xqqr
        case 't_hetongxiadan': //合同下单
        case 't_hetongshenhe': //合同审核
        case 't_hetongshentu': //合同审图
        case 't_hetongshenjia': //合同审价
        case 't_chuandanshenhe': //传单审核
        case 't_anzhuangdiaodu': //安装调度//azdd
        case 't_songhuodiaodu': //送货调度//shdd
          return false
        default:
          return true
      }
    },
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // 获取客户列表筛选权限
    async getUserScope() {
      const { status, data, message } = await this.$http('customer/getUserScope')
      if (!status) {
        console.error('getUserScope error ', message)
        return
      }
      this.dicObj.taskScopeList = (data.task || [])
        .sort((a, b) => {
          return a.sort - b.sort
        })
        .reduce((ele, item) => {
          ele.push({
            label: item.name,
            value: item.scope,
            menuId: item.menuId
          })
          return ele
        }, [])
      if (this.dicObj.taskScopeList && this.dicObj.taskScopeList.length) {
        // 【ID1113883】MTDS APP端菜单权限展示需求
        // 导购，设计师默认我的，店长默认本店，部门经理默认部门
        const positionType = this.userInfo?.positionType
        // admin-全部任务，部门经理-部门任务，店长-本店任务，其他岗位-我的任务
        const scopeObj = {
          dianzhang: 'shop',
          BuMenJiLi: 'department',
          sysmanager: 'all'
        }
        this.params.scope = scopeObj[positionType] || 'self'
        /* const scopeObj = [
          { name: 'daogou', value: 'self' },
          { name: 'designer', value: 'self' },
          { name: 'dianzhang', value: 'shop' },
          { name: 'BuMenJiLi', value: 'department' }
        ]
        scopeObj.forEach((item) => {
          if (positionType === item.name) {
            this.params.scope = item.value
          }
        }) */
        // 匹配是否有权限
        const hasInWhitelist = this.dicObj.taskScopeList.some((item) => {
          if (item.value === this.params.scope) {
            return true
          }
          return false
        })
        if (!hasInWhitelist) {
          const taskScope = JSON.parse(JSON.stringify(this.dicObj.taskScopeList))[0]
          this.params.scope = taskScope.value
        }
      }
    },
    // 获取客户状态字典
    async getConfirmStatusList() {
      const data = await this.getDictSimple({
        type: 'ROOT_MTDS_contract_confirm_status',
        restart: true
      })
      this.dicObj.confirmStatusList = data
      this.dicObj.confirmStatusList.unshift({
        label: '全部',
        value: ''
      })
    },
    // 获取任务节点
    async getTaskNodeList() {
      const { status, data, message } = await this.$http('todoTask/findMyTaskStatList', this.params)
      if (!status) {
        console.error('getTaskNodeList error ', message)
        return
      }
      let count = 0
      const list = data.map((item) => {
        count += item.num
        return {
          label: `${item.name}(${item.num})`,
          value: item.code
        }
      })
      this.dicObj.taskNodeList = [
        {
          label: `全部(${count})`,
          value: ''
        },
        ...list
      ]
    },
    confirmTaskScope(e) {
      this.params.scope = e
      this.getDataList()
    },
    confirmTaskNode(e) {
      this.params.standardTaskCode = e
      this.getDataList()
    },
    confirmStatus(e) {
      this.params.contractConfirmStatus = e
      this.getDataList()
    },
    // 显示筛选面板
    handleRightSearch() {
      this.disabledScroll = true
      this.$refs.searchPopupRef && this.$refs.searchPopupRef.show()
    },
    // 筛选面板选择回调
    searchPopupConfirm({ brand, category, contractConfirmStatus, scope, standardTaskCode }) {
      this.params.brand = brand
      this.params.category = category
      this.params.contractConfirmStatus = contractConfirmStatus
      this.params.scope = scope
      this.params.standardTaskCode = standardTaskCode
      this.popupClose()
      this.getDataList()
    },
    popupClose() {
      this.disabledScroll = false
    },
    // 筛选面板重置回调
    searchPopupReset() {
      this.resetParams()
      this.getDataList()
    },
    // 重置参数
    resetParams() {
      const { startDate, endDate } = initDateTime()
      this.params = {
        keywords: '',
        brand: '',
        category: '',
        customerAddress: '', // 客户地址
        customerName: '', // 客户姓名
        customerTel: '', // 客户手机号
        no: '', // 服务单号
        contractDeliverDtS: '', // 合同交期开始
        contractDeliverDtE: '', // 合同交期结束
        planCompleteDtS: '', // 计划完成时间开始
        planCompleteDtE: '', // 计划完成时间结束
        planStartDtE: '', // 计划开始时间开始
        planStartDtS: '', // 计划开始时间结束
        contractDeliverDt: '', // 合同交期
        planStartDt: '', // 计划开始时间
        planCompleteDt: '', // 计划完成时间
        createDtS: startDate, // 任务到达时间-开始
        createDtE: endDate, // 任务到达时间-结束
        principalId: '', // 责任人
        serviceNo: '', // 服务号
        shopId: '', // 门店
        standardTaskCode: '', // 任务类型
        taskStatusQueryType: '', //查询类型
        isArrears: '', // 是否欠款
        status: 'todo', // 任务状态
        isGroup: '', // 是否齐套
        // 我的任务:self--我的下属任务:branch--全部任务:all--本店任务:shop--部门任务:department--我的历史任务:myHistory
        scope: 'self', // 查询范围
        type: 'tasks',
        contractConfirmStatus: '', //客户确认状态
        pageNo: 1,
        pageSize: 10
      }
    },
    // 输入框搜索
    async onSearch() {
      this.getDataList()
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      if (!this.params.scope) {
        return
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      this.params.pageNo = pageNo
      try {
        const { status, data, message } = await this.$http('todoTask/getTaskList', this.params)
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '列表获取失败')
          return
        }
        const checked = !!(this.type === 'select')
        const list = (data?.records || []).reduce((cur, next) => {
          cur.push({
            ...next.dyfo_project,
            ...next.dyfo_project_decorate,
            ...next.dyfo_project_market,
            ...next,
            checked
          })
          return cur
        }, [])

        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data.total
      } catch (error) {
        console.error('获取任务列表数据', error)
      }
    },
    // 跳转到服务单详情
    toServiceOrderInfo(item) {
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(`${env.aiUrl}/serviceNo/#/pages/serviceNo/serviceOrderInfo?serviceOrderId=${item.orderId}`),
          title: '服务单详情',
          opCollectId: 'sale-tool-page-h5-fuwudanxiangqing'
        }
      })
    },
    // 延时办理权限
    delayAuthority(type) {
      const authorises = ['t_chuchi', 't_fuchi', 't_shenhe', 't_hetongqianding', 't_fanganqueren', 't_qianyueyuyue']
      return authorises.indexOf(type) > -1
    },
    // 延期处理
    handleDelay(item) {
      this.$refs.delayHandlePopupRef && this.$refs.delayHandlePopupRef.show(item)
    },
    // 任务回退
    handlerReturnTask(item) {
      const { id: taskId, orderId } = item
      this.$jumpTo({ name: 'todo-task-return', params: { taskId, orderId } })
    },
    // 任务办理、验证码确认
    handleTask(item, operateType) {
      if (item.workflowType && item.workflowType === 'workflow_orderType_design') {
        // 标准设计流程
        this.jumpTostandardProcess(item, operateType)
      } else {
        // 旧MTDS流程
        this.jumpToMtdsProcess(item, operateType)
      }
    },
    async jumpTostandardProcess(item, operateType) {
      const { orderId, standardNodeCode: nodeCode, standardTaskCode: taskCode, taskName: workflowTaskName } = item
      const isView = operateType === 'detail'
      const params = {
        taskId: item.id,
        orderId: orderId,
        title: workflowTaskName,
        standardNodeCode: nodeCode,
        standardTaskCode: taskCode,
        serviceId: item.serviceId,
        serviceType: this.params.scope,
        customerId: item.customerId,
        operateType: isView ? 'detail' : 'edit'
      }

      if (taskCode === 't_chuchi') {
        // 初尺
        this.$jumpTo({
          name: 'standard-process-measure',
          params
        })
      } else if (taskCode === 't_fanganchugao') {
        // 方案初稿
        this.$jumpTo({
          name: 'plan-first-draft',
          params
        })
      } else if (taskCode === 't_fanganjiancha') {
        // 方案检查
        this.$jumpTo({
          name: 'plan-inspect',
          params
        })
      } else if (taskCode === 't_kehuyaoyue') {
        // 客户邀约
        this.$jumpTo({
          name: 'customer-invite',
          params
        })
      } else if (taskCode === 't_fanganjiangjie') {
        // 方案讲解
        this.$jumpTo({
          name: 'plan-explain',
          params: { ...params, serviceType: this.params.scope || '' }
        })
      } else if (taskCode === 't_fanganquegao') {
        // 方案确稿
        this.$jumpTo({
          name: 'plan-definitive-draft',
          params
        })
      } else if (taskCode === 't_shangmenfuchi') {
        // 上门复尺
        this.$jumpTo({
          name: 'standard-process-measure',
          params
        })
      } else if (taskCode === 't_fangandinggao') {
        // 方案定稿
        this.$jumpTo({
          name: 'plan-finalization',
          params
        })
      } else if (taskCode === 't_hetongqianding') {
        // 合同签订
        this.$jumpTo({
          name: 'standard-process-contract',
          params: {
            ...params,
            showForwardToCustomerBtn: isView ? 1 : ''
          }
        })
      } else if (taskCode === 't_hetongxiadan') {
        // 合同下单
        this.$jumpTo({
          name: 'standard-process-task-contractOrder',
          params
        })
      } else if (taskCode === 't_hetongshentu') {
        // 合同技审
        this.$jumpTo({
          name: 'standard-process-task-contractReviewDrawing',
          params
        })
      } else if (taskCode === 't_hetongshenjia') {
        // 合同审价
        this.$jumpTo({
          name: 'standard-process-task-contractReviewPrice',
          params
        })
      } else if (taskCode === 't_dingdanxiadan') {
        // 传单生产
        this.$jumpTo({
          name: 'leaflet-production',
          params
        })
      } else if (taskCode === 't_chanpinanzhuang') {
        const orgNo = await this.selectOrgById(item?.orgId)
        const customerMobile = await this.selectCustomerInfo(item?.customerId)
        // 产品安装闭环
        this.$jumpTo({
          name: 'install-index',
          params: { orgNo, customerMobile, categoryList: item.category, taskId: item.id }
        })
      }
    },

    async selectOrgById(orgId) {
      return new Promise((resolve, reject) => {
        this.$http('standardProcess/selectOrgById', { orgId })
          .then(({ data }) => {
            resolve(data && data.orgNo)
          })
          .catch((err) => {
            reject('')
          })
      })
    },

    async selectCustomerInfo(id) {
      return new Promise((resolve, reject) => {
        this.$http('todoTask/selectCustomerInfo', { id, telEncrypt: false })
          .then(({ data }) => {
            resolve(data && data.tel)
          })
          .catch((err) => {
            reject('')
          })
      })
    },
    jumpToMtdsProcess(item, operateType) {
      const { id: taskId, standardNodeCode, standardTaskCode, standardTaskCodeText, orderId, taskName } = item
      const params = {
        taskId: taskId,
        orderId: orderId,
        title: standardTaskCodeText || taskName,
        standardNodeCode: standardNodeCode,
        standardTaskCode: standardTaskCode
      }
      let name = ''
      switch (standardTaskCode) {
        case 't_hetongqianding':
          name = 'todo-task-contract'
          params.operateType = operateType
          params.showForwardToCustomerBtn = operateType === 'detail' ? 1 : ''
          break
        case 't_chuchi':
          name = 'todo-task-measure'
          break
        case 't_fuchi':
          name = 'todo-task-measure'
          break
        case 't_chushejitu':
          name = 'todo-task-design-drawing'
          break
        case 't_chuxiaoguotu':
          name = 'todo-task-design-drawing'
          break
        case 't_chushuidiantu':
          name = 'todo-task-design-drawing'
          break
        case 't_kehuyaoyue':
          name = 'todo-task-customer-invitation'
          break
        case 't_qianyueyuyue':
          name = 'todo-task-customer-invitation'
          break
        case 't_fanganqueren':
          name = 'todo-task-scheme-confirm'
          break
        case 't_fanganshenhe':
          name = 'todo-task-scheme-confirm'
          break
        case 't_shenhe':
          name = 'todo-task-audit'
          break
        default:
          break
      }
      this.$jumpTo({ name, params })
    },
    // handleTaskShare 转发给客户
    handleTaskShare(item, operateType) {
      if (operateType === 'share') {
        this.getOrderSimpleInfo(item.orderId)
        // this.$refs.smallProgramPopupRef && this.$refs.smallProgramPopupRef.show()
      } else {
        this.modalObj.showModal = true
        this.modalObj.orderId = item.orderId
      }
    },
    // 发送验证码短信
    async sendVCodeMessage(item) {
      // 当前时间
      const now = new Date()
      // 第一次发送短信时间
      const selected = new Date(item.sendDt)
      const diff = now - selected
      const oneDayInMs = 24 * 60 * 60 * 1000
      const isMoreThan24HoursAgo = diff > oneDayInMs
      if (!isMoreThan24HoursAgo) {
        this.isHoursVisible = true
        return
      }
      if (!item.orderId) {
        return
      }
      const { status, message } = await this.$http('customer/sendContractConfirmSms', {
        orderId: item.orderId
      })
      if (!status) {
        this.$Toast(message || '验证码短信发送失败')
      } else {
        this.$Toast('验证码短信发送成功')
      }
    },
    async confirmFun() {
      if (!this.modalObj.value) {
        this.$Toast('请输入验证码')
      } else {
        this.modalObj.showModal = false
        const { status, message } = await this.$http('customer/checkContractVerificationCode', {
          orderId: this.modalObj.orderId,
          confirmVerificationCode: this.modalObj.value
        })
        if (status) {
          this.$Toast(message)
          this.onSearch()
        }
        // this.onSearch()
      }
    },
    // 获取服务号手机号
    async getServiceNoTel(orderId) {
      if (!orderId) {
        return ''
      }
      const { status, data } = await this.$http('customer/crmTelDecrypt', {
        customerId: '',
        serviceId: '',
        orderId,
        scene: 'customer_tel'
      })
      if (!status) {
        return ''
      }
      return data || ''
    },
    // 获取服务单详情
    async getOrderSimpleInfo(orderId) {
      if (!orderId) {
        return
      }
      const customerTel = await this.getServiceNoTel(orderId)
      const { status, data, message } = await this.$http('customer/orderSimpleInfo', {
        orderId: orderId,
        telEncrypt: true
      })
      if (!status) {
        this.$Toast(message || '合同信息加载失败')
        return
      }
      data.customerInfo.telEncrypt = customerTel
      this.orderSimpleInfo = data
      if (this.orderSimpleInfo.id) {
        this.orderId = orderId
        this.$nextTick(() => {
          this.$refs.smallProgramPopupRef && this.$refs.smallProgramPopupRef.show()
        })
      }
    },
    // 绘制结束生成URL成功
    handleImgOk(data) {
      this.$refs.smallProgramPopupRef.handleImgOk(data)
    },
    // 绘制结束生成URL失败
    handleImgErr(e) {
      this.$refs.smallProgramPopupRef.handleImgErr(e)
    },
    // 绘制结束
    handleDidShow() {
      this.$refs.smallProgramPopupRef.handleDidShow()
    },
    painterConfigChange(painterConfig) {
      this.painterConfig = painterConfig
    }
  },
  async onLoad(query) {
    const { startDate, endDate } = initDateTime()
    this.params.createDtS = startDate
    this.params.createDtE = endDate
    query?.title &&
      uni.setNavigationBarTitle({
        title: query.title
      })
    this.params.standardTaskCode = query?.standardTaskCode || ''
    await this.getUserScope()
    await this.getConfirmStatusList()
    await this.getTaskNodeList()
    await this.getDataList()
    uni.$on('CONTRACT_LIST_REFRESH', () => {
      this.params.standardTaskCode = ''
      this.getTaskNodeList()
      this.getDataList()
    })
  },
  onUnload() {
    uni.$off('CONTRACT_LIST_REFRESH')
  }
}
</script>

<style lang="scss" scoped>
.pages-todo-task__list {
  .btns {
    overflow-x: auto;
    white-space: nowrap;
    display: flex;
    flex-direction: row-reverse;
    align-items: center;
  }
  .drop-down-select {
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 48rpx;
  }
  .scroll-list__content {
    overflow: auto;
    padding: 24rpx 24rpx 0;
    .list-item {
      width: 100%;
      background-color: white;
      border-radius: 15rpx;
      &:last-child {
        margin-bottom: 0;
      }
      &-title {
        font-size: 26rpx;
        font-weight: 600;
        padding: 24rpx 24rpx 0 24rpx !important;
      }
      &-brand {
        padding: 24rpx 24rpx 0 0;
        color: #666666;
        .op-brand {
          padding: 2rpx;
          font-size: 24rpx;
          height: 40rpx;
          width: 40rpx;
          line-height: 40rpx;
          text-align: center;
          margin-left: 10rpx;
          font-weight: 400;
        }
      }
      &-time {
        font-size: 24rpx;
        color: #888888;
        padding: 12rpx 24rpx;
      }
      &-status {
        text-align: right;
        padding-right: 24rpx;
        color: #fa3534;
        font-size: 22rpx;
      }
      &-dec {
        // background-color: #fffaf5;
        background-color: #f0f4ff;
        &-title {
          color: #333333;
          font-size: 26rpx;
          font-weight: 600;
          span {
            margin-left: 24rpx;
            font-weight: 400;
            font-size: 24rpx;
            color: $u-type-primary;
          }
        }
        &-text {
          color: #888888;
          font-size: 24rpx;
        }
      }
      &-btn {
        padding: 24rpx !important;
        button {
          margin-right: 24rpx !important;
        }
      }
    }
  }
}
</style>
