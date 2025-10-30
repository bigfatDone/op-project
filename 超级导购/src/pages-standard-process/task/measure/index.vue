<template>
  <view class="pages-toto-task__cantract op-p-b-lg">
    <OrderTaskSelector
      v-if="!disabled"
      ref="OrderTaskSelector"
      v-model="checkedServiceOrder"
      :serviceId="serviceId"
      :orderId="orderId"
      :standardTaskCode="standardTaskCode"
      @change="changeOrder"
    />
    <!-- <ServiceOrderInfo :orderId="orderId" :customerInfo="customerInfo"></ServiceOrderInfo> -->
    <DemandInfo ref="DemandInfoRef" :orderId="orderId" :standardTaskCode="standardTaskCode" :disabled="disabled" />
    <HouseTypeInfo
      ref="HouseTypeInfoRef"
      title="量尺信息"
      showAttachments
      :houseRecord="houseRecord"
      :orderSimpleInfo="orderSimpleInfo"
      :standardTaskCode="standardTaskCode"
      :isFuchi="standardTaskCode === 't_shangmenfuchi'"
      :disabled="disabled"
    ></HouseTypeInfo>
    <SignInLocation
      ref="SignInLocationRef"
      title="量尺签到"
      showAttachments
      :houseRecord="houseRecord"
      :orderSimpleInfo="orderSimpleInfo"
      :standardTaskCode="standardTaskCode"
      :isFuchi="standardTaskCode === 't_shangmenfuchi'"
      :disabled="disabled"
    ></SignInLocation>
    <AddSpace
      ref="AddSpaceRef"
      title="量尺信息"
      showAttachments
      :dictionary="dictionary"
      :houseRecord="houseRecord"
      :orderSimpleInfo="orderSimpleInfo"
      :standardTaskCode="standardTaskCode"
      :isFuchi="standardTaskCode === 't_shangmenfuchi'"
      :disabled="disabled"
      @save="instanceTaskSave"
    ></AddSpace>
    <!-- <TaskAttr ref="TaskAttrRef" :taskId="taskId"></TaskAttr> -->
    <!-- operateType !== 'detail' -->
    <view class="pages-toto-task__foot op-flex-xy-center op-flex-between op-p-lg" v-if="!loading && !disabled">
      <view class="op-flex-1 op-m-r-20">
        <u-button type="primary" text="保存任务" size="small" @click="instanceTaskSave"></u-button>
      </view>
      <view class="op-flex-1">
        <u-button type="primary" text="任务完成" size="small" @click="submitTask"></u-button>
      </view>
    </view>
    <HouseInfomationPopup ref="HouseInfomationPopupRef"></HouseInfomationPopup>

    <AlterationBtn
      :serviceId="serviceId"
      :orderId="orderId"
      :taskName="title"
      :source="standardTaskCode"
      :brand="brand"
      :category="category"
    ></AlterationBtn>
  </view>
</template>

<script>
const taskAssignedFn = 'TO_DO_TASK_ASSIGNED_MEASURE'

import { mapGetters, mapActions } from 'vuex'

// import ServiceOrderInfo from '@/pages-todo-task/components/service-order-info.vue'
// import TaskAttr from '@/pages-todo-task/components/task-attr.vue'
import { getQrCodeContent, isObject, waitForUserInfo, deepClone } from '@/utils/tools.js'
import DemandInfo from '@/pages-standard-process/task/measure/components/demandInfo'
import AddSpace from '@/pages-standard-process/task/measure/components/addSpace'
import HouseInfomationPopup from '@/pages-standard-process/task/measure/components/houseInfomationPopup'
import OrderTaskSelector from '@/pages-standard-process/task/components/orderTaskSelector'
import AlterationBtn from '@/pages-standard-process/customer-detail/components/AlterationBtn.vue'
import HouseTypeInfo from '@/pages-standard-process/task/measure/components/houseTypeInfo'
import SignInLocation from '@/pages-standard-process/task/measure/components/signInLocation'
export default {
  components: { DemandInfo, AddSpace, HouseInfomationPopup, OrderTaskSelector, AlterationBtn, HouseTypeInfo, SignInLocation },
  data() {
    this.autoSaveTimeId = null
    return {
      loading: true,
      serviceId: '',
      // 任务ID
      taskId: null,
      // 服务单ID
      orderId: null,
      // 任务类型
      standardTaskCode: null,
      standardNodeCode: null,
      // 服务单详情
      orderSimpleInfo: null,
      params: {
        businessId: this.orderId,
        attachments: [], // 量尺沟通 - 家装公司图片上传
        voiceAttachments: [], // 量尺沟通 - 语音备注
        remark: '', // 量尺沟通 - 备注
        areaQuotation: '', // 量尺沟通 - 面积及报价
        timeReservation: null, // 量尺沟通 - 客户预约看方案时间
        measureDtReservation: Number(new Date()), // 预约量尺时间
        orderMeasureRelations: [], // 关联案例
        houseDevice: [], // 家用大设备
        houseDeviceOther: '', // 其他家用大设备
        spaceDirection: '', // 房屋朝向
        spaceDirectionOther: '', // 房屋朝向其他
        houseDecorationProgress: '', // 施工进度
        decorationCompany: '', // 家装公司
        decorationCompanyContact: '', // 家装公司联系方式
        spaces: null // 空间数据
      },
      returnTask: '', //回退备注
      houseRecord: '', //户型记录
      dictionary: {
        spaceType: [], // 空间类型
        spaceTypeObj: [], // 空间类型对象
        houseEvice: [], // 家用大型设备
        houseSpaceDirection: [], // 房子朝向
        houseDecorationProgress: [], // 施工进度
        standardTaks: [] // 任务类型
      },
      checkedServiceOrder: [],
      disabled: false,
      taskDetail: {},
      title: '',
      brand: '',
      category: '',
      spaceList: [],
      checkedOrderList: [], // 服务单列表
      checkedOrder: {
        orderId: '',
        brand: '',
        brandName: '',
        category: '',
        categoryName: '',
        standardTaskCode: '',
        standardNodeCode: ''
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
    // 客户信息
    // customerInfo() {
    //   const customerInfo = this.orderSimpleInfo?.customerInfo || {}
    //   const brandName = this.orderSimpleInfo?.brandName
    //   const categoryName = this.orderSimpleInfo?.categoryName
    //   customerInfo.brandCategoryName = `${brandName || ''}${categoryName || ''}`
    //   return customerInfo
    // }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    async init() {
      this.loading = true
      await this.getMtdsDics()
      await this.getOrderSimpleInfo()
      await this.getOrderMeasureInfo(this.orderId)
      // await this.getTaskDetail()
      this.loading = false
    },
    // 获取相关字典值
    async getMtdsDics() {
      const dictTypeList = [
        'ROOT_MTDS_space_type_design',
        'ROOT_MTDS_house_evice',
        'ROOT_MTDS_house_space_direction',
        'ROOT_MTDS_house_decoration_progress',
        'ROOT_MTDS_standard_taks_code'
      ]
      const resData = await this.selectDictMapByCon({
        dictTypeList,
        restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
      })
      this.dictionary.spaceType = resData['ROOT_MTDS_space_type_design']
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
        this.brand = data?.brand || ''
        this.category = data?.category
        if (!this.spaceList.length || !this.spaceList.find((item) => item.orderId === this.orderId)) {
          this.checkedOrder = deepClone(this.orderSimpleInfo)
          this.spaceList.push({ ...this.checkedOrder, orderId: this.orderId, taskId: this.taskId, spaceList: [] })
        }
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
    // 获取量尺信息
    async getOrderMeasureInfo(orderId) {
      const { status, data, message } = await this.$http('todoTask/getOrderMeasureInfo', {
        orderId: orderId,
        measureType: this.standardTaskCode
      })
      if (!status) {
        this.$Toast(message || '量尺信息加载失败')
        return
      }
      if (this.standardTaskCode === 't_shangmenfuchi' && !data) {
        this.getOrderDetail(orderId)
      }
      if (orderId === this.orderId) {
        this.setOrderMeasure(data)
      }
      if (data?.spaces) {
        // 1161582修改：所有任务已有的空间，和新加的空间都支持删除
        /*
        let hideDeleteSpace = []
        if (this.standardTaskCode === 't_shangmenfuchi') {
          hideDeleteSpace = await this.getHideDeleteSpace()
        } */
        this.setSpaceData(data?.spaces || [], orderId)
      } else {
        this.$refs.AddSpaceRef.initData(this.spaceList)
      }
      // 签到信息
      this.$refs.SignInLocationRef.initData(data)
    },
    // 处理附件
    handleFile(files = []) {
      return files.reduce((cur, next) => {
        const { url, name, size, suffix, type, ossKey, businessId, businessType, sysPlatform, extend } = next
        cur.push({
          businessId,
          businessType,
          sysPlatform,
          path: url,
          url: url || ossKey,
          name,
          size,
          suffix,
          type,
          ossKey,
          extend
        })
        return cur
      }, [])
    },
    // 回填量尺沟通数据
    setOrderMeasure(data) {
      const measureData = data || {
        measureDtReservation: this.taskDetail?.planStartDt
      }
      this.params.voiceAttachments = null
      Object.keys(this.params).forEach((item) => {
        if (measureData[item]) {
          if (item === 'attachments') {
            measureData[item] = this.handleFile(measureData[item])
          }
          this.params[item] = measureData[item]
        }
      })
      this.params.businessId = this.orderId
      // this.$refs.CommunicateRef.initData(this.params)
      this.$refs.DemandInfoRef.initData(this.params)
      this.$refs.HouseTypeInfoRef.attachments = this.params.attachments
    },
    // 获取空间信息
    setSpaceData(data = [], orderId) {
      const spaceList = data.reduce((cur, next) => {
        cur.push({
          ...next,
          orderId: orderId,
          attachments: this.handleFile(next.attachments),
          voiceAttachments: this.handleFile(next.voiceAttachments),
          handDrawingAttachments: this.handleFile(next.handDrawingAttachments),
          scenePhotos: this.handleFile(next.scenePhotos),
          measureMarkPictures: this.handleFile(next.measureMarkPictures)
        })
        return cur
      }, [])
      this.spaceList.forEach((item) => {
        if (item.orderId === orderId) {
          item.spaceList = spaceList
          return
        }
      })
      this.$refs.AddSpaceRef.initData(this.spaceList)
    },
    handelParams(orderId) {
      // const taskProperty = this.$refs.TaskAttrRef.taskProperty
      // const communicate = this.$refs.CommunicateRef.params
      const demandInfo = this.$refs.DemandInfoRef.params
      const businessData = Object.assign({}, demandInfo)
      const spaceList = []
      const list = this.$refs.AddSpaceRef.spaceList.filter((item) => item.orderId === orderId)
      list.forEach((x) => {
        x.spaceList.forEach((y) => {
          spaceList.push({ ...y })
        })
      })
      businessData.spaces = spaceList
      businessData.businessId = orderId
      businessData.attachments = JSON.parse(JSON.stringify(this.$refs.HouseTypeInfoRef.attachments))
      const { gaugeCheck, timeSignIn, timeSignInPictures } = this.$deepClone(this.$refs.SignInLocationRef.params)
      businessData.gaugeCheck = gaugeCheck
      businessData.timeSignIn = timeSignIn
      businessData.timeSignInPictures = timeSignInPictures || []
      // const houseDevice = taskParams.businessData.houseDevice
      // ;(taskParams.businessData.houseDevice = Array.isArray(houseDevice) ? houseDevice.join(',') : ''),
      //   (taskParams.businessData.spaces = JSON.parse(JSON.stringify(spaceList)))
      return businessData
    },
    checkSpace(space) {
      if (!space.length) {
        this.$Toast('每个服务单都必须有至少1个空间数据')
        return false
      }
      const checkEmptyImage = space.every((item) => {
        return item.scenePhotos.length || item.measureMarkPictures.length
        // return item.attachments.length || item.handDrawingAttachments.length
      })
      if (!checkEmptyImage) {
        this.$Toast('每个空间都必须有至少1个图片数据')
        return false
      }

      const spaceNameList = space.map(({ spaceName, orderId }) => {
        return spaceName + orderId
      })
      const checkRepelyName = spaceNameList.length === new Set(spaceNameList).size
      if (!checkRepelyName) {
        this.$Toast('空间名称不允许重复')
        return false
      }

      return true
    },
    // 保存任务
    async instanceTaskSave() {
      if (!this.spaceList) {
        return
      }

      //const businessData = this.handelParams()
      const businessDataList = []
      // let result = true
      this.spaceList.forEach((item) => {
        const businessData = this.handelParams(item.orderId)
        // if (!this.checkSpace(businessData.spaces)) {
        //   result = false
        //   return
        // }
        businessDataList.push({ ...businessData })
      })
      // if (!result) {
      //   return
      // }

      await this.$refs.OrderTaskSelector.handleMultiTask({
        dealStatus: 'save',
        businessDataList,
        attachmentsPathList: [
          'attachments',
          'voiceAttachments',
          'spaces[].attachments',
          'spaces[].handDrawingAttachments',
          'spaces[].voiceAttachments',
          'spaces[].scenePhotos',
          'spaces[].measureMarkPictures'
        ],
        successTips: '任务保存成功'
      })
      await this.getOrderMeasureInfo(this.orderId)
    },
    // 批量提交任务
    async submitTask() {
      if (!this.spaceList) {
        return
      }

      //const businessData = this.handelParams()
      const businessDataList = []
      let result = true
      this.spaceList.forEach((item) => {
        const businessData = this.handelParams(item.orderId)
        if (!this.checkSpace(businessData.spaces)) {
          result = false
          return
        }
        businessDataList.push({ ...businessData })
      })
      if (!result) {
        return
      }

      this.$refs.OrderTaskSelector.handleMultiTask({
        dealStatus: 'submit',
        businessDataList,
        attachmentsPathList: [
          'attachments',
          'voiceAttachments',
          'spaces[].attachments',
          'spaces[].handDrawingAttachments',
          'spaces[].voiceAttachments',
          'spaces[].scenePhotos',
          'spaces[].measureMarkPictures'
        ],
        successTips: '任务提交成功',
        errorTips: '任务提交失败',
        callback: (status) => {
          if (!status) {
            return
          }
          uni.$emit('CONTRACT_LIST_REFRESH')
          setTimeout(() => {
            this.$back()
          }, 1500)
        }
      })
    },
    selectedMeasure(measure) {
      console.log(measure)
    },
    // 获取任务详情
    async getTaskDetail() {
      const { status, data, message } = await this.$http('todoTask/instanceTaskDetail', {
        taskId: this.taskId
      })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.taskDetail = data
      if (data.status !== 'todo' && !this.disabled) {
        this.$nextTick(() => {
          this.disabled = true
        })
      }
    },
    async getQrCodeQueryParams(query) {
      if (!query?.scene) {
        return
      }
      const sceneData = await getQrCodeContent(query.scene)
      if (isObject(sceneData)) {
        Object.entries(sceneData).forEach(([key, value]) => {
          query[key] = value
        })
      }
    },
    // 获取设计详情
    async getOrderDetail(orderId) {
      const { status, data, message } = await this.$http('standardProcess/getDesignSchemes', {
        orderId: orderId
      })
      if (!status) {
        this.$Toast(message || '方案加载失败')
        return
      }
      if (data && data.length) {
        const space = data?.[0]?.spaceAttachments || []
        const spaceAttachments = space.map((item) => {
          return {
            ...item,
            id: '',
            // attachments: item.pictureAttachments.map(({ id, ...attach }) => attach),
            attachments: [],
            remark: '',
            voiceAttachments: []
            //hideDelete: true
          }
        })
        this.setSpaceData(
          spaceAttachments,
          orderId,
          spaceAttachments.map(({ spaceName }) => spaceName)
        )
      } else {
        this.$refs.AddSpaceRef.initData(this.spaceList)
      }
    },
    // 获取不允许删除的空间名？
    /* async getHideDeleteSpace() {
      const { status, data, message } = await this.$http('standardProcess/getDesignSchemes', {
        orderId: this.orderId
      })
      if (!status) {
        this.$Toast(message || '方案加载失败')
        return
      }
      if (data && data.length) {
        const space = data?.[0]?.spaceAttachments || []
        return space.map(({ spaceName }) => spaceName)
      }
    }, */
    async getTaskInfo(orderId, nodeCode, taskCode) {
      const { status, data } = await this.$http('standardProcess/orderTaskDetail', { orderId, nodeCode, taskCode })
      if (!status || !data) {
        this.$Toast('获取任务详情失败')
        return
      }
      return data
    },
    async checkUserPermission(query) {
      await waitForUserInfo()
      this.taskId = query?.taskId
      await this.getTaskDetail()
      const assigneeIdList = (this.taskDetail?.assigneeList || []).map((x) => x.assigneeId)
      let message = ''
      let isPermission = true
      /* 商场内人员：责任人可查看办理，其他人只能查看 */
      // if (this.userInfo?.orgId !== this.taskDetail?.orgId) {
      //   message = '非商场人员，暂无查看权限'
      //   isPermission = false
      // }
      if (!assigneeIdList.includes(this.userInfo?.id) && query.operateType !== 'detail') {
        message = '您不是该任务的责任人或参与人，暂无操作权限'
        isPermission = false
      }
      if (!isPermission) {
        this.$Toast(message)
      }
      return isPermission
    },
    /* 选择服务单回显 */
    async changeOrder(data) {
      if (!data?.checkedItem) {
        return
      }
      if (!this.spaceList.length || !this.spaceList.find((item) => item.orderId === data.checkedItem?.orderId)) {
        this.spaceList.push({ ...data.checkedItem, taskId: data.checkedItem?.id, spaceList: [] })
        await this.getOrderMeasureInfo(data.checkedItem?.orderId)
      }
      if (!data?.checked) {
        this.spaceList = this.spaceList.length && this.spaceList.filter((item) => item.orderId !== data.checkedItem?.orderId)
        this.$refs.AddSpaceRef.initData(this.spaceList)
      }
    }
  },
  async onLoad(query) {
    await this.getQrCodeQueryParams(query)
    const isPermission = await this.checkUserPermission(query)
    if (!isPermission) {
      // 强制跳转首页
      setTimeout(() => {
        this.$jumpTo({ name: 'home', type: 'reLaunch' })
      }, 3000)
      return
    }
    this.taskId = query?.taskId
    this.orderId = query?.orderId
    this.standardTaskCode = query?.standardTaskCode
    this.standardNodeCode = query?.standardNodeCode
    this.serviceId = query?.serviceId
    this.disabled = query?.operateType === 'detail'
    this.brand = query?.brand
    this.category = query?.category
    this.title = query?.title
    this.$setPageTitle(query?.title)
    this.init()
    // 下一步任务确认
    uni.$on(taskAssignedFn, this.instanceTaskDeal)
    uni.$on('selectMeasure', this.selectedMeasure)

    this.autoSaveTimeId = setInterval(() => {
      if (this.disabled) {
        return
      }
      this.instanceTaskSave()
    }, 2 * 60 * 1000)
  },
  onUnload() {
    uni.$off(taskAssignedFn)
    uni.$off('selectMeasure')
    clearInterval(this.autoSaveTimeId)

    const takephotoMarkCallbackList = uni.getStorageSync('takephotoMarkCallbackList')
    takephotoMarkCallbackList &&
      takephotoMarkCallbackList.forEach((item) => {
        uni.$off(item.callbackName)
      })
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
