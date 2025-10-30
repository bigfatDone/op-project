<template>
  <view class="pages-toto-task__cantract op-p-b-lg">
    <ServiceOrderInfo :orderId="orderId" :customerInfo="customerInfo"></ServiceOrderInfo>
    <sl-collapse title="量尺签到" toggler>
      <template #rightIcon>
        <u-button size="mini" type="primary" @click="signInLocation">签到</u-button>
      </template>
      <template #content>
        <view class="op-flex op-flex-xy-center op-flex-between op-p-20" v-if="gaugeCheck">
          <u-icon name="map-fill" color="#4378ff" size="24"></u-icon>
          <view class="op-font-24 op-p-x-20 op-flex1">
            <view>{{ gaugeCheck }}</view>
            <view style="color: #aaa">
              {{ timeSignIn ? $u.timeFormat(timeSignIn, 'yyyy-mm-dd hh:MM') : '' }}
              <span v-if="isMeasureSignAddress">(来源量尺打卡)</span>
            </view>
          </view>
          <u-icon name="close-circle" color="#4378ff" size="24" @tap="delPosition"></u-icon>
        </view>
        <view class="op-text-center op-color-999 op-font-sm op-m-b-20" v-else>暂无签到信息</view>
      </template>
    </sl-collapse>
    <sl-collapse title="量尺标准" toggler>
      <template #content>
        <sl-cell title="量尺前" titleWidth="140rpx" align="right" content="核对客户信息，准备量尺工具，邀约客户到场量尺"></sl-cell>
        <sl-cell title="量尺中" titleWidth="140rpx" align="right" content="测量全屋空间，量客户抬手高度"></sl-cell>
        <sl-cell title="量尺后" titleWidth="140rpx" align="right" content="现场给出预算范围，确定看图时间"></sl-cell>
      </template>
    </sl-collapse>
    <AddSpace ref="AddSpaceRef" :dictionary="dictionary" :houseRecord="houseRecord"></AddSpace>
    <Communicate ref="CommunicateRef" :dictionary="dictionary"></Communicate>
    <TaskAttr ref="TaskAttrRef" :taskId="taskId"></TaskAttr>
    <!-- operateType !== 'detail' -->
    <view class="pages-toto-task__foot op-flex-xy-center op-flex-between op-p-lg" v-if="!loading">
      <view class="op-flex-1 op-m-r-20">
        <u-button type="primary" text="保存任务" size="small" @click="instanceTaskSave"></u-button>
      </view>
      <view class="op-flex-1">
        <u-button type="primary" text="任务完成" size="small" @click="toAssigned"></u-button>
      </view>
    </view>
    <HouseInfomationPopup ref="HouseInfomationPopupRef"></HouseInfomationPopup>
  </view>
</template>

<script>
const taskAssignedFn = 'TO_DO_TASK_ASSIGNED_MEASURE'

import { mapActions } from 'vuex'
import { getLocation, coordinateToAddress } from '@/utils/uniapi'

import ServiceOrderInfo from '@/pages-todo-task/components/service-order-info.vue'
import TaskAttr from '@/pages-todo-task/components/task-attr.vue'
import AddSpace from '@/pages-todo-task/measure/components/addSpace.vue'
import Communicate from '@/pages-todo-task/measure/components/communicate.vue'
import HouseInfomationPopup from '@/pages-todo-task/measure/components/houseInfomationPopup.vue'
export default {
  components: { ServiceOrderInfo, AddSpace, Communicate, TaskAttr, HouseInfomationPopup },
  data() {
    return {
      loading: true,
      // 任务ID
      taskId: null,
      // 服务单ID
      orderId: null,
      // 任务类型
      standardTaskCode: null,
      // 服务单详情
      orderSimpleInfo: null,
      params: {
        businessId: this.orderId,
        attachments: [], // 量尺沟通 - 家装公司图片上传
        voiceAttachments: [], // 量尺沟通 - 语音备注
        remark: '', // 量尺沟通 - 备注
        areaQuotation: '', // 量尺沟通 - 面积及报价
        timeReservation: Number(new Date()), // 量尺沟通 - 客户预约看方案时间
        houseDevice: [], // 家用大设备
        houseDeviceOther: '', // 其他家用大设备
        spaceDirection: '', // 房屋朝向
        spaceDirectionOther: '', // 房屋朝向其他
        houseDecorationProgress: '', // 施工进度
        decorationCompany: '', // 家装公司
        decorationCompanyContact: '', // 家装公司联系方式
        spaces: null // 空间数据
      },
      gaugeCheck: '', // 定位地址
      timeSignIn: '', // 定位时间
      isMeasureSignAddress: false, // 签到数据是否来自量尺打卡
      returnTask: '', //回退备注
      houseRecord: '', //户型记录
      dictionary: {
        spaceType: [], // 空间类型
        spaceTypeObj: [], // 空间类型对象
        houseEvice: [], // 家用大型设备
        houseSpaceDirection: [], // 房子朝向
        houseDecorationProgress: [], // 施工进度
        standardTaks: [] // 任务类型
      } // 字典数据
    }
  },
  computed: {
    // 客户信息
    customerInfo() {
      const customerInfo = this.orderSimpleInfo?.customerInfo || {}
      const brandName = this.orderSimpleInfo?.brandName
      const categoryName = this.orderSimpleInfo?.categoryName
      customerInfo.brandCategoryName = `${brandName || ''}${categoryName || ''}`
      return customerInfo
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    async init() {
      this.loading = true
      await this.getMtdsDics()
      await this.getOrderSimpleInfo()
      await this.getOrderMeasureInfo()
      this.loading = false
    },
    /**
     * @desc 签到功能
     */
    async signInLocation() {
      const res = await getLocation()
      const { latitude, longitude, locationDate } = res
      const { status, regeocode } = await coordinateToAddress({ latitude, longitude })
      if (status) {
        this.gaugeCheck = regeocode.formatted_address
        this.timeSignIn = locationDate
      } else {
        uni.showToast({ title: '定位失败，请检查手机定位服务是否已开启', icon: 'none' })
        return
      }
    },
    delPosition() {
      this.gaugeCheck = ''
      this.timeSignIn = ''
    },
    // 获取相关字典值
    async getMtdsDics() {
      const dictTypeList = [
        'ROOT_MTDS_space_type',
        'ROOT_MTDS_house_evice',
        'ROOT_MTDS_house_space_direction',
        'ROOT_MTDS_house_decoration_progress',
        'ROOT_MTDS_standard_taks_code'
      ]
      const resData = await this.selectDictMapByCon({
        dictTypeList,
        restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
      })
      this.dictionary.spaceType = resData['ROOT_MTDS_space_type']
      this.dictionary.spaceTypeObj = this.dictionary.spaceType.reduce((ele, item) => {
        ele[item.value] = item.label
        return ele
      }, {})
      this.dictionary.houseEvice = resData['ROOT_MTDS_house_evice']
      this.dictionary.houseSpaceDirection = resData['ROOT_MTDS_house_space_direction']
      this.dictionary.houseDecorationProgress = resData['ROOT_MTDS_house_decoration_progress']
      this.dictionary.standardTaks = resData['ROOT_MTDS_standard_taks_code']
      this.dictionary.standardTaksObj = this.dictionary.standardTaks.reduce((ele, item) => {
        ele[item.value] = item.label
        return ele
      }, {})
    },
    // 获取服务单详情
    async getOrderSimpleInfo() {
      if (!this.orderId) {
        return
      }
      try {
        const { status, data, message } = await this.$http('customer/orderSimpleInfo', {
          orderId: this.orderId,
          telEncrypt: true
        })
        if (!status) {
          this.$Toast(message || '服务单详情加载失败')
          return
        }
        this.orderSimpleInfo = data
        this.getHouseRecord()
      } catch (error) {
        console.error('获取服务单详情', error)
      }
    },
    // 获取空间名称
    getSpaceName(value) {
      return this.dictionary.spaceTypeObj[value] ? this.dictionary.spaceTypeObj[value] : ''
    },
    // 获取任务名称
    getStandardTaksName(value) {
      return this.dictionary.standardTaksObj[value] ? this.dictionary.standardTaksObj[value] : ''
    },
    // 获取客户户型记录
    async getHouseRecord() {
      const params = {
        orderId: this.orderId,
        orderDescs: [
          {
            col: 'relationDt',
            desc: true
          }
        ]
      }
      const { status, data, message } = await this.$http('todoTask/getMeasureSchemeList', params)
      if (!status) {
        this.$Toast(message || '客户户型记录加载失败')
        return
      }
      this.houseRecord = data.reduce((ele, item) => {
        const measureTypeText = this.getStandardTaksName(item.measureType)
        ele.push({
          ...item,
          label: `${item.measureSchemeName}(${measureTypeText})`
        })
        return ele
      }, [])
    },
    // 获取量尺打卡详情数据
    async getSelectMeasureInfo() {
      try {
        const { status, data, message } = await this.$http('todoTask/selectMeasureInfo', {
          id: '',
          orderId: this.orderId
        })
        if (!status) {
          this.$Toast(message || '量尺打卡详情查询失败')
          return
        }
        Object.keys(this.measureLocationInfo).forEach((item) => {
          data[item] && this.$set(this.measureLocationInfo, item, data[item])
        })
        // 量尺打卡记录、量尺任务签到 取时间最新展示
        if (data.measureSignAddress) {
          if (!this.gaugeCheck || data.measureSignDt > this.timeSignIn) {
            this.gaugeCheck = data.measureSignAddress
            this.timeSignIn = data.measureSignDt
            this.isMeasureSignAddress = true
          }
        }
      } catch (error) {
        this.$Toast('量尺打卡详情查询失败')
      }
    },
    // 获取量尺信息
    async getOrderMeasureInfo() {
      const { status, data, message } = await this.$http('todoTask/getOrderMeasureInfo', {
        orderId: this.orderId,
        measureType: this.standardTaskCode
      })
      if (!status) {
        this.$Toast(message || '量尺信息加载失败')
        return
      }
      console.log('getOrderMeasureInfo', data)
      this.setOrderMeasure(data)
      this.setSpaceData(data?.spaces || [])
    },
    // 处理附件
    handleFile(files = []) {
      return files.reduce((cur, next) => {
        const { url, name, size, suffix, type, ossKey, id, businessId, businessType, sysPlatform } = next
        cur.push({
          id,
          businessId,
          businessType,
          sysPlatform,
          path: url,
          url: url || ossKey,
          name,
          size,
          suffix,
          type,
          ossKey
        })
        return cur
      }, [])
    },
    // 回填量尺沟通数据
    setOrderMeasure(data) {
      const measureData = data || {}
      this.params.voiceAttachments = null
      Object.keys(this.params).forEach((item) => {
        if (measureData[item]) {
          if (item === 'houseDevice') {
            measureData[item] = measureData[item] ? measureData[item].split(',') : []
            this.dictionary.houseEvice.forEach((evice) => {
              if (measureData[item].includes(evice.value)) {
                this.$set(evice, 'checked', true)
              }
            })
          } else if (item === 'attachments') {
            measureData[item] = this.handleFile(measureData[item])
          }
          this.params[item] = measureData[item]
        }
      })
      if (data && data.timeSignIn) {
        this.gaugeCheck = data.gaugeCheck
        this.timeSignIn = data.timeSignIn
      }
      this.params.businessId = this.orderId
      this.$refs.CommunicateRef.initData(this.params)
    },
    // 获取空间信息
    setSpaceData(data = []) {
      const spaceList = data.reduce((cur, next) => {
        cur.push({
          ...next,
          attachments: this.handleFile(next.attachments),
          handDrawingAttachments: this.handleFile(next.handDrawingAttachments)
        })
        return cur
      }, [])
      this.$refs.AddSpaceRef.initData(spaceList)
    },
    handelParams() {
      const taskProperty = this.$refs.TaskAttrRef.taskProperty
      const communicate = this.$refs.CommunicateRef.params
      const taskParams = {
        id: this.taskId,
        planStartDt: taskProperty.planStartDt,
        planCompleteDt: taskProperty.planCompleteDt,
        createDt: taskProperty.createDt,
        actCompleteDt: taskProperty.actCompleteDt,
        businessId: this.orderId,
        businessData: Object.assign({}, communicate)
      }
      const spaceList = this.$refs.AddSpaceRef.spaceList
      taskParams.businessData.spaces = JSON.parse(JSON.stringify(spaceList))
      const houseDevice = taskParams.businessData.houseDevice
      ;(taskParams.businessData.houseDevice = Array.isArray(houseDevice) ? houseDevice.join(',') : ''),
        (taskParams.businessData.spaces = JSON.parse(JSON.stringify(spaceList)))
      taskParams.businessData.gaugeCheck = this.gaugeCheck
      taskParams.businessData.timeSignIn = this.timeSignIn
      return taskParams
    },
    // 保存任务
    async instanceTaskSave() {
      uni.showLoading({ title: '正在保存...', mask: true })
      const params = this.handelParams()
      console.log('instanceTaskSave', params)
      const { status, message } = await this.$http('todoTask/instanceTaskSave', params)
      if (!status) {
        this.$Toast(message || '保存失败')
        return
      }
      this.$Toast('保存成功')
    },
    // 去选择责任人
    toAssigned() {
      /* const { serviceId, brand, category, no } = this.orderSimpleInfo
      this.$refs.HouseInfomationPopupRef.show({
        serviceId,
        brand,
        category,
        no
      }) */
      this.$jumpTo({ name: 'todo-task-assigned', params: { taskAssignedFn, taskId: this.taskId } })
    },
    // 提交任务
    async instanceTaskDeal(nextTask) {
      const params = this.handelParams()
      params.nextTask = nextTask
      const { status, message } = await this.$http('todoTask/instanceTaskDeal', params)
      if (!status) {
        this.$Toast(message || '任务提交失败')
        return
      }
      this.$Toast('任务提交成功')
      const { serviceId, brand, category, no } = this.orderSimpleInfo
      this.$refs.HouseInfomationPopupRef.show({
        serviceId,
        brand,
        category,
        no
      })
    }
  },
  async onLoad(query) {
    this.taskId = query?.taskId
    this.orderId = query?.orderId
    this.standardTaskCode = query?.standardTaskCode
    if (query?.title) {
      uni.setNavigationBarTitle({
        title: query.title
      })
    }
    this.init()
    uni.$on('setSignIn', (data) => {
      this.gaugeCheck = data.measureSignAddress
      this.timeSignIn = data.measureSignDt
      this.isMeasureSignAddress = false
    })
    // 下一步任务确认
    uni.$on(taskAssignedFn, this.instanceTaskDeal)
  },
  onUnload() {
    uni.$off(taskAssignedFn)
    uni.$off('setSignIn')
  }
}
</script>
<style lang="scss" scoped>
.pages-toto-task {
  &__cantract {
    padding-bottom: 150rpx;
    /deep/ .u-modal__content {
      padding: 0;
      padding-top: 0;
    }
    /deep/ .u-checkbox {
      padding: 6rpx 0;
    }
  }
  &__foot {
    background-color: #fff;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 26;
    box-shadow: 0px 0px 15rpx 0rpx rgba(0, 0, 0, 0.1);
  }
}
</style>
