<template>
  <!-- 基本信息 -->
  <view class="pages-standard-process__customer-baseinfo op-flex op-flex-column">
    <sl-navbar :showSearchBtn="false"></sl-navbar>

    <u-loadmore v-if="list.length === 0" status="loading" loading-text="努力加载中" bgColor="transparent" />
    <div class="op-bg-fff op-m-lg" style="border-radius: 16rpx">
      <view class="card-panel op-p-x-lg op-p-y-sm" v-for="(card, index) in list" :key="card.title">
        <view class="head-panel op-flex-between op-flex-y-center">
          <div class="title-panel op-flex-y-center">
            <view class="icon-panel"></view>
            <text class="title">{{ card.title }}</text>
          </div>

          <div v-if="!card.hideToggle" class="collapse-panel op-flex-y-center" @click="cardToggle(index)">
            <text>{{ card.toggle ? '收起' : '展开' }}</text>
            <u-icon :name="card.toggle ? 'arrow-up' : 'arrow-down'" color="#93A4D0" size="18rpx"></u-icon>
          </div>
        </view>
        <div class="content-panel">
          <view
            v-show="(!cell.isHide || card.toggle) && !(cell.isEmptyHide && !cell.value)"
            class="cell"
            v-for="cell in card.list"
            :key="cell.key"
          >
            <view v-if="cell.type === 'line'" class="line"></view>
            <view v-else class="op-flex-between op-flex-y-center">
              <view class="label op-nowrap" :style="{ width: cell.label.length * 28 + 'rpx' }">
                {{ cell.label }}
              </view>
              <view class="content op-flex-1">
                <view
                  v-if="cell.type === 'time'"
                  @longpress="$copyText(cell.value ? formatDate(cell.value, 'yyyy-MM-dd HH:mm:ss') : '无', cell.label)"
                >
                  {{ cell.value ? formatDate(cell.value, 'yyyy-MM-dd HH:mm:ss') : '无' }}
                </view>
                <view
                  v-else-if="cell.type === 'date'"
                  @longpress="$copyText(cell.value ? formatDate(cell.value, 'yyyy-MM-dd') : '无', cell.label)"
                >
                  {{ cell.value ? formatDate(cell.value, 'yyyy-MM-dd') : '无' }}
                </view>
                <view v-else-if="cell.type === 'audio'">
                  <text v-if="!cell.value || !cell.value.length">无</text>
                  <sl-recorder v-else :disabled="true" :value="cell.value"></sl-recorder>
                </view>
                <view class="op-flex op-flex-wrap op-flex-end" v-else-if="cell.type === 'brandCategoryList'">
                  <view class="op-category" v-for="(item, index2) in cell.value" :key="index2" :class="['op-' + item]"></view>
                </view>
                <view v-else-if="cell.type === 'serviceOrder'">
                  <text v-if="!cell.value">无</text>
                  <div class="op-flex-y-center op-flex-end">
                    <view>服务单</view>
                    <view class="op-brand" :class="['op-' + cell.value.brand]"></view>
                    <view class="op-category" :class="['op-' + cell.value.category]"></view>
                    <!-- <view>{{ cell.value.no }}</view> -->
                  </div>
                </view>
                <view v-else @longpress="$copyText(cell.value || '无', cell.label)">{{ cell.value || '无' }}</view>
              </view>
            </view>
          </view>
        </div>
      </view>
    </div>
  </view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { formatDate } from '@/utils/tools'
import { AUDIO_SUFFIX } from '@/utils/_var'
export default {
  data() {
    return {
      query: {},
      serviceNoInfo: {},
      houseInfo: {},
      serviceOrderSalesmanInfo: {},
      serviceOrderList: [],
      onlineServiceOrder: [],
      list: []
    }
  },
  computed: {
    // ...mapGetters(['userInfo', 'systemInfo'])
    ...mapGetters(['getDictCodeName'])
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    cardToggle(index) {
      this.list[index].toggle = !this.list[index].toggle
    },
    setBaseInfo() {
      const age = (this.serviceNoInfo.age && this.getDictCodeName('ROOT_MTDS_age', `ROOT_MTDS_age_${this.serviceNoInfo.age}`)) || ''
      const audio = this.serviceNoInfo.attachments.filter((a) => AUDIO_SUFFIX.includes(a.suffix.toUpperCase()))
      // 客户分类
      const customerCategory = this.serviceNoInfo.relationBusinessList
        .filter((item) => item.businessType === 'favourable_package')
        .map((item) => item.businessName)
        .join('，')
      this.list.push({
        title: '基本个人信息',
        toggle: false, // false: 已收起, true: 已展开
        list: [
          { key: '', label: '姓名', value: this.serviceNoInfo.name },
          { key: '', label: '手机号', value: this.serviceNoInfo.tel },
          { key: '', label: '所在地区', value: this.serviceNoInfo.regionText.split('.').join('') },
          { key: '', label: '详细地址', value: this.serviceNoInfo.address },
          // 以下隐藏
          {
            key: '',
            label: '性别',
            value: this.getDictCodeName('ROOT_MTDS_sex', `ROOT_MTDS_sex_${this.serviceNoInfo.sex}`) || '未填写',
            isHide: true
          },
          { key: '', label: '年龄', value: (age && age + '岁') || '未填写', isHide: true },
          { key: '', label: '第二联系方式', value: this.serviceNoInfo.otherContact, isHide: true },
          { key: '', label: '生日', value: formatDate(this.serviceNoInfo.birthday, 'MM-dd') || '未填写', isHide: true },
          {
            key: '',
            label: '职业',
            value: this.getDictCodeName('ROOT_MTDS_profession', `ROOT_MTDS_profession_${this.serviceNoInfo.professional}`) || '未填写',
            isHide: true
          },
          { key: '', label: '座机/短号', value: this.serviceNoInfo.phone, isHide: true },
          { key: '', label: '微信号', value: this.serviceNoInfo.weixin, isHide: true },
          { key: '', label: 'QQ号', value: this.serviceNoInfo.qq, isHide: true },
          { key: '', label: '备注', value: this.serviceNoInfo.remark, isHide: true },
          { type: 'audio', key: '', label: '语音备注', value: audio, isHide: true }
        ]
      })
      const brandCategoryList = []
      this.serviceNoInfo.brandCategoryList.forEach((item) => {
        const { brand, category } = item
        const index = brandCategoryList.findIndex((x) => x.key === brand)
        if (index === -1) {
          brandCategoryList.push({
            key: brand,
            label: this.getDictCodeName('ROOT_brand', 'ROOT_brand_' + brand),
            value: [category],
            type: 'brandCategoryList'
          })
        } else {
          brandCategoryList[index].value.push(category)
        }
      })
      this.list.push({
        title: '意向品类',
        hideToggle: true,
        list: brandCategoryList
      })
      this.list.push({
        title: '建档信息',
        toggle: false, // false: 已收起, true: 已展开
        list: [
          { key: '', label: '服务号', value: this.serviceNoInfo.serviceNo },
          { key: '', label: '建档时间', value: this.serviceNoInfo.createDt, type: 'time' },
          {
            key: '',
            label: '客户来源',
            value: this.getDictCodeName('ROOT_MTDS_customer_source', `ROOT_MTDS_customer_source_${this.serviceNoInfo.customerSource}`)
          },
          {
            key: '',
            label: '客户分类',
            value: customerCategory
          },
          {
            key: '',
            label: '导购',
            value: `${this.serviceNoInfo.salesman || '未填写导购'}[${this.serviceNoInfo.shopName || '未填写门店'}]`
          },
          // 以下隐藏
          { key: '', label: '是否重复建档', value: this.serviceNoInfo.isRepeat ? '是' : '否', isHide: true, isEmptyHide: true },
          {
            key: '',
            label: '建档标签',
            value: this.getDictCodeName('ROOT_MTDS_create_label', `ROOT_MTDS_create_label_${this.serviceNoInfo.createLabel}`),
            isHide: true,
            isEmptyHide: true
          },
          {
            key: '',
            label: '报备员',
            value: this.serviceNoInfo.reportInfo && this.serviceNoInfo.reportInfo.reportUserName,
            isHide: true,
            isEmptyHide: true
          },
          {
            key: '',
            label: '报备时间',
            value: this.serviceNoInfo.reportInfo && this.serviceNoInfo.reportInfo.reportDt,
            type: 'time',
            isHide: true,
            isEmptyHide: true
          },
          { key: '', label: '电商标签', value: this.serviceNoInfo.channelLabel, isHide: true, isEmptyHide: true },
          // { key: '', label: '关联项目', value: '', isHide: true, isEmptyHide: true }, // todo
          { key: '', label: '渠道来源（企业合作）', value: this.serviceNoInfo.sourceChannelText, isHide: true, isEmptyHide: true },
          // { key: '', label: '关联项目（装企报备）', value: '', isHide: true, isEmptyHide: true }, // todo
          { key: '', label: '关联拎包项目', value: '', isHide: true, isEmptyHide: true },
          { key: '', label: '第三方推荐人', value: this.serviceNoInfo.thirdRefererName, isHide: true, isEmptyHide: true },
          { key: '', label: '第三方公司', value: this.serviceNoInfo.thirdCompanyName, isHide: true, isEmptyHide: true },
          { key: '', label: '老介新推荐人', value: this.serviceNoInfo.introduceCustomerName, isHide: true, isEmptyHide: true },
          { key: '', label: '客户来源备注', value: this.serviceNoInfo.customerSourceNotes, isHide: true },
          {
            key: '',
            label: '带单方式',
            value:
              this.getDictCodeName(
                'ROOT_MTDS_introduct_order_mode',
                `ROOT_MTDS_introduct_order_mode_${this.serviceNoInfo.introductOrderMode}`
              ) || '未填写',
            isHide: true
          },
          {
            key: '',
            label: '营销活动',
            value: this.serviceNoInfo.activityList.map((item) => item.name).join('，'),
            isHide: true
          },
          { key: '', label: '活动卡', value: this.serviceNoInfo.activityCard, isHide: true },
          { key: '', label: '商场自定义标签', value: this.serviceNoInfo.agentTag, isHide: true },
          // { key: '', label: '建店项目号', value: '', isHide: true }, // todo
          {
            key: '',
            label: '创建标识',
            value: this.getDictCodeName('ROOT_MTDS_order_flag', `ROOT_MTDS_order_flag_${this.serviceNoInfo.createFlag}`),
            isHide: true
          }
        ]
      })
      this.list.push({
        title: '需求信息',
        toggle: false, // false: 已收起, true: 已展开
        list: [
          { key: '', label: '客户预算（元）', value: this.serviceNoInfo.customerBudget || '未填写' },
          {
            key: '',
            label: '是否已进店',
            value: this.getDictCodeName('ROOT_MTDS_arrive_status', `ROOT_MTDS_arrive_status_${this.serviceNoInfo.arriveStatus}`) || '未填写'
          },
          // 以下隐藏
          {
            key: '',
            label: '家庭成员',
            value: this.getDictCodeName('ROOT_MTDS_family', `ROOT_MTDS_family_${this.houseInfo.houseFamily}`) || '未填写',
            isHide: true
          },
          { key: '', label: '预计进店时间', value: this.serviceNoInfo.arriveDt, type: 'time', isHide: true },
          {
            key: '',
            label: '是否星标',
            value: this.getDictCodeName('ROOT_MTDS_StarCustomer', `ROOT_MTDS_StarCustomer_${this.serviceNoInfo.customerRank}`) || '未填写',
            isHide: true
          },
          {
            key: '',
            label: '是否了解欧派',
            value:
              this.getDictCodeName('ROOT_MTDS_shifouliaojieoupai', `ROOT_MTDS_shifouliaojieoupai_${this.serviceNoInfo.hasKnowOppein}`) ||
              '未填写',
            isHide: true
          }
        ]
      })
    },
    // 房屋信息
    setHouseInfo() {
      const houseStatus = this.getDictCodeName('ROOT_MTDS_home_status', `ROOT_MTDS_home_status_${this.houseInfo.houseStatus}`)
      const houseStatusTwo = this.getDictCodeName(
        `ROOT_MTDS_home_status_${this.houseInfo.houseStatus}`,
        `ROOT_MTDS_home_status_${this.houseInfo.houseStatus}_${this.houseInfo.houseStatusTwo}`
      )
      console.log('houseStatus + houseStatusTwo:', houseStatus, houseStatusTwo)
      this.list.push({
        title: '房屋信息',
        toggle: false, // false: 已收起, true: 已展开
        list: [
          { key: '', label: '户型', value: this.houseInfo.huxingStr || '未填写' },
          {
            key: '',
            label: '房屋状态',
            value: houseStatus + houseStatusTwo || '未填写'
          },
          // 以下隐藏
          {
            key: '',
            label: '楼盘类型',
            value:
              this.getDictCodeName('ROOT_MTDS_house_garden_type', `ROOT_MTDS_house_garden_type_${this.houseInfo.gardenType}`) || '未填写',
            isHide: true
          },
          {
            key: '',
            label: '是否已交房',
            value:
              this.getDictCodeName('ROOT_MTDS_house_delivered', `ROOT_MTDS_house_delivered_${this.houseInfo.hasDelivered}`) || '未填写',
            isHide: true
          },
          {
            key: '',
            label: '施工进度',
            value:
              this.getDictCodeName(
                'ROOT_MTDS_house_decoration_progress',
                `ROOT_MTDS_house_decoration_progress_${this.houseInfo.houseDecorationProgress}`
              ) || '未填写',
            isHide: true
          },
          {
            key: '',
            label: '产品风格',
            value: this.houseInfo.houseDecorationStyle
              ? this.houseInfo.houseDecorationStyle
                  .split(',')
                  .map((x) => this.getDictCodeName('ROOT_MTDS_house_decoration_style', `ROOT_MTDS_house_decoration_style_${x}`))
                  .join(',')
              : '未填写',
            isHide: true
          },
          {
            key: '',
            label: '全屋系列',
            value:
              this.getDictCodeName('ROOT_MTDS_house_whole_style', `ROOT_MTDS_house_whole_style_${this.houseInfo.houseWholeStyle}`) ||
              '未填写',
            isHide: true
          }
        ]
      })
    },
    // 业务员信息
    setSalesmanInfo() {
      // console.log('reportorInfo', this.serviceNoInfo.reportInfo)
      const salesmanInfo = {
        title: '业务员信息',
        toggle: false, // false: 已收起, true: 已展开
        list: []
      }
      // 服务号业务员
      if (this.serviceNoInfo.reportInfo) {
        const serviceNoReportInfo = this.serviceNoInfo.reportInfo
        const serviceNoSalesmanInfo = [
          { key: '业务员信息服务号业务员', label: '业务员', value: serviceNoReportInfo.reportUserName, isHide: true },
          { key: '业务员信息服务号业务员电话', label: '业务员电话', value: serviceNoReportInfo.reportUserTel, isHide: true },
          { key: '业务员信息关联服务号', label: '关联', value: '服务号', actionName: '详情', actionType: '进入报备详情', isHide: true },
          { key: '业务员信息服务号关联时间', label: '关联时间', value: serviceNoReportInfo.reportDt, type: 'time', isHide: true }
        ]
        salesmanInfo.list = salesmanInfo.list.concat(serviceNoSalesmanInfo)
      }
      // 服务单业务员（多个）
      if (this.serviceOrderSalesmanInfo.length !== 0) {
        let i = 0
        const creatLine = () => {
          salesmanInfo.list.push({ key: '业务员信息line' + i++, type: 'line', isHide: true })
        }
        this.serviceOrderSalesmanInfo.forEach((item, index) => {
          const serviceNoSalesmanInfo = [
            { key: '业务员信息服务单业务员' + index, label: '业务员', value: item.reportUserName, isHide: true },
            // { key: '业务员信息服务单业务员电话' + index, label: '业务员电话', value: item.reportUserTel, isHide: true, isEmptyHide: true },
            { key: '业务员信息关联服务单' + index, label: '关联', type: 'serviceOrder', value: item.relationOrder, isHide: true },
            { key: '业务员信息服务单关联时间' + index, label: '关联时间', value: item.createDt, type: 'time', isHide: true }
          ]
          if (salesmanInfo.list.length) {
            creatLine() // 添加横线分割
          }
          salesmanInfo.list = salesmanInfo.list.concat(serviceNoSalesmanInfo)
        })
      }
      if (salesmanInfo.list.length) {
        this.list.push(salesmanInfo)
      }
    },
    // 获取电商信息
    setOnlineServiceOrder() {
      const OnlineServiceOrder = {
        title: '电商信息',
        toggle: false, // false: 已收起, true: 已展开
        list: []
      }
      if (this.onlineServiceOrder.length !== 0) {
        let i = 0
        const creatLine = () => {
          OnlineServiceOrder.list.push({ key: '业务员信息line' + i++, type: 'line', isHide: true })
        }
        this.onlineServiceOrder.forEach((item, index) => {
          const list = [
            { key: '电商订单品牌品类' + index, label: '品牌品类', value: item.brandName + item.categoryName, isHide: true },
            { key: '电商订单商场客服' + index, label: '商场客服', value: item.mallCustomerService, isHide: true },
            { key: '电商订单派单时间' + index, label: '派单时间', value: item.dispatchTime, type: 'time', isHide: true },
            { key: '电商订单订单类型' + index, label: '订单类型', value: item.orderGroupId, isHide: true }
          ]
          if (OnlineServiceOrder.list.length) {
            creatLine() // 添加横线分割
          }
          OnlineServiceOrder.list = OnlineServiceOrder.list.concat(list)
        })
      }
      if (OnlineServiceOrder.list.length) {
        this.list.push(OnlineServiceOrder)
      }
    },
    // 获取服务号详情
    async getServiceNoInfo() {
      const { serviceId } = this.query
      if (!serviceId) {
        return console.error('服务号ID不存在')
      }
      const { status, data, message } = await this.$http('customer/selectCustomerService', {
        telEncrypt: true,
        serviceId
      })
      if (!status) {
        return this.$Toast(message || '服务号信息加载失败')
      }
      this.serviceNoInfo = data
    },
    async selectServiceHouse() {
      const { serviceId } = this.query
      const { status, data } = await this.$http('customer/selectServiceHouse', { serviceId })
      if (status && data) {
        this.houseInfo = {
          ...data,
          huxingStr:
            data.houseSpaceS || data.houseSpaceT || data.houseSpaceW || data.houseSpaceC || data.houseSpaceY
              ? (data.houseSpaceS || '0') +
                '室' +
                (data.houseSpaceT || '0') +
                '厅' +
                (data.houseSpaceW || '0') +
                '卫' +
                (data.houseSpaceC || '0') +
                '厨房' +
                (data.houseSpaceY || '0') +
                '阳台'
              : '未填写'
        }
      }
    },
    // 获取服务单列表
    async getServiceOrderList() {
      const { serviceId } = this.query
      if (!serviceId) {
        return console.error('服务号ID不存在')
      }
      const { status, data, message } = await this.$http('customer/serviceOrderList', {
        serviceId,
        searchType: 'orderService'
      })
      if (!status) {
        // Toast(message || '服务单信息加载失败')
        return console.error(message || '服务单信息加载失败')
      }
      this.serviceOrderList = data
    },
    async selectOrderReportPage() {
      await this.getServiceOrderList()
      const { serviceId } = this.query
      const { status, data } = await this.$http('customer/selectOrderReportPage', { serviceId })
      const list = status && data.records
      this.serviceOrderSalesmanInfo = list.map((x) => ({
        ...x,
        relationOrder: this.serviceOrderList.find((y) => y.id === x.orderId)
      }))
    },
    async selectCrmByServiceId() {
      const { serviceId } = this.query
      const { status, data } = await this.$http('customer/selectCrmByServiceId', { serviceId })
      this.onlineServiceOrder = status && data
    },
    // 初始化
    async init() {
      await this.selectDictMapByCon({
        dictTypeList: [
          'ROOT_brand',
          'ROOT_MTDS_age',
          'ROOT_MTDS_sex',
          'ROOT_MTDS_profession',
          'ROOT_MTDS_customer_source',
          'ROOT_MTDS_create_label',
          'ROOT_MTDS_introduct_order_mode',
          'ROOT_MTDS_order_flag',

          'ROOT_MTDS_arrive_status',
          'ROOT_MTDS_family',
          'ROOT_MTDS_StarCustomer',
          'ROOT_MTDS_shifouliaojieoupai',

          'ROOT_MTDS_home_status',
          'ROOT_MTDS_home_status_maopi',
          'ROOT_MTDS_home_status_quangai',
          'ROOT_MTDS_house_garden_type',
          'ROOT_MTDS_house_delivered',
          'ROOT_MTDS_house_decoration_progress',
          'ROOT_MTDS_house_decoration_style',
          'ROOT_MTDS_house_whole_style'
        ],
        restart: true
      })
      this.list = []
      this.setBaseInfo()
      this.setHouseInfo()
      this.setSalesmanInfo()
      this.setOnlineServiceOrder()

      // 格式化key
      this.list.forEach((block) => {
        block.list.forEach((item) => {
          if (!item.key) {
            item.key = item.label
          }
        })
      })
    }
  },
  async onLoad(query) {
    this.query = query
    await this.getServiceNoInfo()
    await this.selectServiceHouse()
    await this.selectOrderReportPage()
    await this.selectCrmByServiceId()
    this.init()
  }
}
</script>
<style lang="scss" scoped>
.pages-standard-process__customer-baseinfo {
  height: 100vh;
}
.card-panel {
  position: relative;

  & + .card-panel::before {
    content: '';
    display: block;
    position: absolute;
    left: 24rpx;
    right: 0;
    top: 0;
    height: 1rpx;
    background-color: #edeff5;
  }

  .title-panel {
    height: 74rpx;
    font-size: 28rpx;
    font-family: PingFangSC-Semibold, PingFang SC;
    font-weight: 600;
    color: #333333;
    line-height: 74rpx;
  }
  .collapse-panel {
    font-size: 24rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #93a4d0;
    line-height: 48rpx;
  }
  .cell {
    padding: 7rpx 0;
    font-size: 26rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
    line-height: 44rpx;
    .content {
      word-break: break-all;
      text-align: right;
    }
  }
  .line {
    height: 1rpx;
    background-color: #edeff5;
  }
}
</style>
