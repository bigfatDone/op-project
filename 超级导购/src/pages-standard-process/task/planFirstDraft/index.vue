<template>
  <view class="pages-toto-task__cantract op-p-b-lg">
    <!-- <ServiceOrderInfo :orderId="orderId" :customerInfo="customerInfo"></ServiceOrderInfo> -->
    <OrderTaskSelector
      ref="OrderTaskSelector"
      v-model="checkedServiceOrder"
      :serviceId="serviceId"
      :orderId="orderId"
      :standardTaskCode="standardTaskCode"
      @change="changeOrder"
    />
    <view v-if="!hideReturnHistory">
      <ReturnRecord :orderId="orderId" :standardTaskCode="standardTaskCode" />
    </view>
    <sl-collapse title="任务类型" toggler>
      <template #content>
        <view class="op-p-lg op-flex-y-center op-flex-wrap">
          <view
            v-for="(item, index) in taskType"
            :key="index"
            class="op-flex-y-center"
            style="width: 50%"
            @click="taskTypeItemChange(item)"
          >
            <sl-choose-icon v-model="item.checked"></sl-choose-icon>
            <span class="op-color-666">{{ item.name }}</span>
          </view>
        </view>
      </template>
    </sl-collapse>
    <!-- <view class="content-section" :class="{ show: showTaskType('上传效果图') }">
      <AddSpace ref="AddSpaceRef" :dictionary="dictionary" :orderSimpleInfo="orderSimpleInfo" />
    </view> -->
    <AddSpace
      v-show="showTaskType('上传效果图')"
      ref="AddSpaceRef"
      :dictionary="dictionary"
      :orderSimpleInfo="orderSimpleInfo"
      :showCameraBtn="false"
      :disabled="disabled"
      :maxCount="30"
    />
    <sl-collapse v-if="showTaskType('上传PPT')" title="上传讲解ppt" toggler required>
      <template #content>
        <view style="padding: 24rpx">
          <sl-upload
            v-model="params.pptAttachments"
            accept="all"
            :maxCount="3"
            :disabled="disabled"
            :listType="disabled ? 'text' : 'previewImage'"
            :showFileName="true"
          ></sl-upload>
        </view>
      </template>
    </sl-collapse>
    <sl-collapse v-if="showTaskType('上传caxa文件')" title="上传caxa源文件" toggler required>
      <template #content>
        <view style="padding: 24rpx">
          <sl-upload
            v-model="params.caxaAttachments"
            accept="all"
            :maxCount="3"
            :disabled="disabled"
            :listType="disabled ? 'text' : 'previewImage'"
          ></sl-upload>
        </view>
      </template>
    </sl-collapse>

    <sl-collapse title="720度全景" toggler :showRight="false">
      <template #right>
        <view v-if="disabled && params.panoramaUrl" style="font-size: 26rpx; color: #4378ff" @click="to720Page(params.panoramaUrl)">
          预览
        </view>
        <view v-if="!disabled">
          <u-icon name="question-circle" color="#4378FF" size="30rpx" @click="tips720"></u-icon>
        </view>
      </template>
      <template #content>
        <view class="op-p-lg" v-if="!disabled">
          <u-input v-model="params.panoramaUrl" placeholder="请输入720度全景图跳转链接或扫描二维码" :disabled="disabled">
            <template slot="suffix">
              <u-icon name="scan" color="#909399" size="28" @click="panoramaUrlScanCode"></u-icon>
            </template>
          </u-input>
          <view style="font-size: 24rpx; color: #fa3534" v-if="valid720Url">仅支持caxa/酷家乐部分域名的720全景链接地址</view>
        </view>
        <view class="op-p-lg" v-else>
          <view style="font-size: 30rpx; color: #787d85" class="op-nowrap" @longpress="$copyText(params.panoramaUrl, '全景图链接')">
            {{ params.panoramaUrl || '无' }}
          </view>
        </view>
      </template>
    </sl-collapse>

    <sl-collapse title="备注" toggler>
      <template #content>
        <view class="space-cell">
          <view class="title">备注:</view>
          <view class="content">
            <u-textarea v-model="params.remark" placeholder="输入空间备注/客户要求" :disabled="disabled"></u-textarea>
          </view>
        </view>
        <sl-cell title="语音备注" titleColor="#787d85" titleSize="28rpx" titleWidth="140rpx" padding="24rpx" :border="false">
          <sl-recorder v-model="params.voiceAttachments" :multiple="true" text-color="#4378ff" :disabled="disabled"></sl-recorder>
        </sl-cell>
      </template>
    </sl-collapse>
    <!-- <TaskAttr ref="TaskAttrRef" :taskId="taskId"></TaskAttr> -->
    <view class="pages-toto-task__foot op-flex-xy-center op-flex-between op-p-lg" v-if="!loading && !disabled">
      <view class="op-flex-1 op-m-r-20">
        <u-button type="primary" text="保存任务" size="small" @click="instanceTaskSave"></u-button>
      </view>
      <view class="op-flex-1">
        <u-button type="primary" text="任务完成" size="small" @click="submitTask"></u-button>
      </view>
    </view>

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
const taskAssignedFn = 'TO_DO_TASK_ASSIGNED_DESIGN_DRAWING'
import { Modal, Toast, Alert, ShowInfo } from '@/utils/dialog'
import { mapGetters, mapActions } from 'vuex'
// import ServiceOrderInfo from '@/pages-todo-task/components/service-order-info.vue'
// import TaskAttr from '@/pages-standard-process/task/components/task-attr.vue'
import AddSpace from '@/pages-standard-process/task/planFirstDraft/components/addSpace'
import ReturnRecord from '@/pages-standard-process/task/planFirstDraft/components/returnRecord'
import OrderTaskSelector from '@/pages-standard-process/task/components/orderTaskSelector'
import { getQrCodeContent, isObject, asyncdDelay, waitForUserInfo, deepClone } from '@/utils/tools.js'
// import space from '@/pages-standard-process/task/planFirstDraft/static/space'
import AlterationBtn from '@/pages-standard-process/customer-detail/components/AlterationBtn.vue'

/* const spaceConfigMap = space.reduce((prev, current) => {
  return { ...prev, [current.spaceType]: current }
}, {}) */

export default {
  components: { AddSpace, ReturnRecord, OrderTaskSelector, AlterationBtn },
  data() {
    this.autoSaveTimeId = null
    return {
      loading: true,
      serviceId: '',
      // 任务ID
      taskId: null,
      // 服务单ID
      orderId: null,
      // 任务节点
      standardNodeCode: null,
      // 任务类型
      standardTaskCode: null,
      // 任务详情
      taskDetail: null,
      // 服务单详情
      orderSimpleInfo: null,
      params: {
        pptAttachments: [],
        caxaAttachments: [],
        voiceAttachments: [],
        remark: '',
        panoramaUrl: ''
      },
      timePickerShow: false,
      taskType: [
        {
          name: '上传效果图',
          checked: false
        },
        {
          name: '上传PPT',
          checked: false
        },
        {
          name: '上传caxa文件',
          checked: false
        }
      ],
      taskTypeCheckedList: [],
      dictionary: {
        spaceType: [], // 空间类型
        spaceTypeObj: [], // 空间类型对象
        houseEvice: [], // 家用大型设备
        houseSpaceDirection: [], // 房子朝向
        houseDecorationProgress: [], // 施工进度
        standardTaks: [] // 任务类型
      }, // 字典数据
      checkedServiceOrder: [],
      disabled: false,
      operateType: '',
      hideReturnHistory: null,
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
      },
      // 业务域名list
      bizDomainList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 客户信息
    customerInfo() {
      const customerInfo = this.orderSimpleInfo?.customerInfo || {}
      return customerInfo
    },
    valid720Url() {
      if (!this.params.panoramaUrl) {
        return false
      }
      const reg = new RegExp('^(http|https)://', 'i')
      if (this.params.panoramaUrl && !reg.test(this.params.panoramaUrl)) {
        return true
      }
      return !this.bizDomainList.some((x) => this.params.panoramaUrl.includes(x))
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon', 'getDomainInfo']),
    async init() {
      this.loading = true
      await this.getMtdsDics()
      await this.getOrderSimpleInfo()
      // if (this.operateType === 'create') {
      //   await this.getOrderMeasureInfo()
      // } else {
      //   await this.getOrderDetail()
      // }
      await this.getOrderDetail(this.orderId)
      this.loading = false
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
        if (!this.spaceList.length || !this.spaceList.find((item) => item.orderId === this.orderId)) {
          this.checkedOrder = deepClone(this.orderSimpleInfo)
          this.spaceList.push({ ...this.checkedOrder, orderId: this.orderId, taskId: this.taskId, spaceList: [] })
        }
      } catch (error) {
        console.error('获取服务单详情', error)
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
      if (data) {
        if (data.length === 0) {
          const measureSpaces = await this.getOrderMeasureInfo(orderId)
          if (measureSpaces && measureSpaces.length) {
            // this.taskType[0].checked = true
            // this.taskTypeCheckedList = this.taskType.filter(({ checked }) => checked).map(({ name }) => name)
            this.setSpaceData(
              measureSpaces,
              orderId,
              measureSpaces.map(({ spaceName }) => spaceName)
            )
          }
          return
        }
        const params = Array.isArray(data) ? data[0] : data
        Object.keys(this.params).forEach((key) => {
          this.params[key] = params[key]
        })
        // if (!params?.spaceAttachments?.length) {
        //   await this.getOrderMeasureInfo()
        // } else {
        //   this.setSpaceData(params.spaceAttachments || [])
        // }
        const spaceAttachments = (params.spaceAttachments || [])
          .filter(({ standardTaskCode }) => standardTaskCode === this.standardTaskCode)
          .map((item) => {
            return {
              ...item,
              pictureAttachments: item.pictureAttachments.map(({ id, ...attach }) => attach)
            }
          })
        const attachmentList = [spaceAttachments, this.params.pptAttachments, this.params.caxaAttachments]
        attachmentList.forEach((item, index) => {
          this.taskType[index].checked = item.length > 0
        })
        this.taskTypeCheckedList = this.taskType.filter(({ checked }) => checked).map(({ name }) => name)
        // 1161582修改：所有任务已有的空间，和新加的空间都支持删除
        // const hideDeleteSpace = await this.getHideDeleteSpace()
        this.setSpaceData(spaceAttachments, orderId)
      } else {
        await asyncdDelay(300)
        this.$refs.AddSpaceRef.initData(this.spaceList)
      }
    },
    handelParams(orderId) {
      const businessData = Object.assign({}, this.params)
      if (!this.showTaskType('上传PPT')) {
        businessData.pptAttachments = []
      }
      if (!this.showTaskType('上传caxa文件')) {
        businessData.caxaAttachments = []
      }
      // const spaceList = this.$refs.AddSpaceRef.spaceList.map(({ id, ...item }) => item)
      const spaceAttachments = []
      const spaceList = this.showTaskType('上传效果图') ? this.$refs.AddSpaceRef.spaceList : []
      const list = spaceList.filter((item) => item.orderId === orderId)
      list.forEach((x) => {
        x.spaceList.forEach((y) => {
          const currentPictureAttachments = JSON.stringify(y.pictureAttachments.map(({ ossKey }) => ossKey))
          spaceAttachments.push({ ...y, haveChange: y.initialPictureAttachments !== currentPictureAttachments })
        })
      })
      businessData.spaceAttachments = this.showTaskType('上传效果图') ? JSON.parse(JSON.stringify(spaceAttachments)) : []
      businessData.businessId = orderId

      return businessData
    },
    checkSpace(space) {
      if (!space.length) {
        this.$Toast('每个服务单都必须有至少1个空间数据')
        return false
      }
      const checkEmptyImage = space.every((item) => {
        return item.pictureAttachments.length
      })
      if (!checkEmptyImage) {
        this.$Toast('每个空间都必须上传附件')
        return false
      }

      const checkImageMinCount = space.every((item) => {
        // const { min, tips } = spaceConfigMap[item.spaceType] || { tips: '上传图片至少2张：空间效果x1+产品正视效果x1', min: 2 }
        const min = 2
        const tips = '上传图片至少2张：空间效果x1+产品正视效果x1'
        if (item.pictureAttachments.length < min) {
          this.$Toast(`${item.spaceName ? item.spaceName : ''}：${tips}`)
          return false
        }
        return true
      })
      if (!checkImageMinCount) {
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

      if (this.valid720Url) {
        Alert('【720度全景】仅支持caxa/酷家乐部分域名的720全景链接地址，请修改后再保存')
        return
      }

      //const businessData = this.handelParams()
      const businessDataList = []
      this.spaceList.forEach((item) => {
        const businessData = this.handelParams(item.orderId)
        businessDataList.push({ ...businessData })
      })

      await this.$refs.OrderTaskSelector.handleMultiTask({
        dealStatus: 'save',
        businessDataList,
        attachmentsPathList: [
          // 'caxaAttachments',
          // 'pptAttachments',
          // 'voiceAttachments',
          // 'spaceAttachments[].pictureAttachments',
          // 'spaceAttachments[].handDrawingAttachments',
          // 'spaceAttachments[].voiceAttachments'
        ],
        successTips: '任务保存成功',
        errorTips: '保存失败'
      })
      await this.getOrderDetail(this.orderId)
    },
    // 提交任务
    async submitTask() {
      const taskTypeCheck = this.taskType.filter(({ checked }) => !!checked)
      if (!taskTypeCheck.length) {
        this.$Toast('任务类型至少选择一个！')
        return false
      }

      if (!this.spaceList) {
        return
      }

      if (this.valid720Url) {
        Alert('【720度全景】仅支持caxa/酷家乐部分域名的720全景链接地址，请修改后再保存')
        return
      }

      //const businessData = this.handelParams()
      const businessDataList = []
      let result = true
      this.spaceList.forEach((item) => {
        const businessData = this.handelParams(item.orderId)
        if (this.showTaskType('上传效果图') && !this.checkSpace(businessData.spaceAttachments)) {
          result = false
          return
        }
        if (this.showTaskType('上传PPT') && !businessData.pptAttachments.length) {
          this.$Toast('请上传讲解ppt')
          result = false
          return
        }
        if (this.showTaskType('上传caxa文件') && !businessData.caxaAttachments.length) {
          this.$Toast('请上传caxa源文件')
          result = false
          return
        }
        businessDataList.push({ ...businessData })
      })
      if (!result) {
        return
      }

      await this.$refs.OrderTaskSelector.handleMultiTask({
        dealStatus: 'submit',
        businessDataList,
        attachmentsPathList: [
          // 'caxaAttachments',
          // 'pptAttachments',
          // 'voiceAttachments',
          // 'spaceAttachments[].pictureAttachments',
          // 'spaceAttachments[].handDrawingAttachments',
          // 'spaceAttachments[].voiceAttachments'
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
    taskTypeItemChange(item) {
      if (this.disabled) {
        return
      }
      item.checked = !item.checked
      const name = item.name

      const spaces = this.$refs?.AddSpaceRef?.spaceList || []
      const XGT = name === '上传效果图' && spaces.length
      const PPT = name === '上传PPT' && this.params.pptAttachments.length
      const CAXA = name === '上传caxa文件' && this.params.caxaAttachments.length

      if ((XGT || PPT || CAXA) && !item.checked) {
        item.checked = true
        Modal({
          title: '温馨提示',
          content: '该类型已填写内容，取消勾选会清空数据，是否确认取消勾选？',
          cancelText: '取消',
          confirmText: '确认',
          confirm: async () => {
            XGT && this.toCheckSpacelist()
            PPT && (this.params.pptAttachments = [])
            CAXA && (this.params.caxaAttachments = [])
            item.checked = false
            this.taskTypeChange(item)
          },
          cancel: () => {}
        })
        return
      }
      this.taskTypeChange(item)
    },
    async toCheckSpacelist() {
      this.spaceList.map((item) => {
        item.spaceList = []
        return {
          ...item
        }
      })
      this.$refs.AddSpaceRef.initData(this.spaceList)
      return true
    },
    taskTypeChange({ checked, name }) {
      const valueIndex = this.taskTypeCheckedList.indexOf(name)
      if (valueIndex > -1) {
        !checked && this.taskTypeCheckedList.splice(valueIndex, 1)
      } else {
        checked && this.taskTypeCheckedList.push(name)
      }
    },
    showTaskType(taskType) {
      return this.taskTypeCheckedList.includes(taskType)
    },
    // 获取量尺信息
    async getOrderMeasureInfo(orderId) {
      const { status, data, message } = await this.$http('todoTask/getOrderMeasureInfo', {
        orderId,
        measureType: 't_chuchi'
      })
      if (!status) {
        this.$Toast(message || '量尺信息加载失败')
        return
      }
      const spaces = data?.spaces?.map((item) => {
        return {
          ...item,
          id: '',
          orderId: orderId,
          handDrawingAttachments: [],
          //pictureAttachments: item.attachments.map(({ id, ...attach }) => attach),
          pictureAttachments: [],
          remark: item.remark,
          spaceName: item.spaceName,
          spaceType: item.spaceType,
          voiceAttachments: [],
          attachments: item.attachments
          //hideDelete: true
        }
      })
      // this.setSpaceData(spaces || [])
      return spaces || []
    },
    /* async getHideDeleteSpace() {
      const { status, data, message } = await this.$http('todoTask/getOrderMeasureInfo', {
        orderId: this.orderId,
        measureType: 't_chuchi'
      })
      if (!status) {
        this.$Toast(message || '量尺信息加载失败')
        return
      }
      const spaces = data?.spaces?.map(({ spaceName }) => spaceName)
      return spaces || []
    }, */
    async setSpaceData(data = [], orderId) {
      const spaceList = data.reduce((cur, next) => {
        const pictureAttachments = this.handleFile(next.pictureAttachments)
        cur.push({
          ...next,
          orderId: orderId,
          pictureAttachments,
          initialPictureAttachments: JSON.stringify(pictureAttachments.map(({ ossKey }) => ossKey))
        })
        return cur
      }, [])

      this.spaceList.forEach((item) => {
        if (item.orderId === orderId) {
          item.spaceList = spaceList
          return
        }
      })
      await asyncdDelay(300)
      this.$refs.AddSpaceRef.initData(this.spaceList)
    },
    // 处理附件
    handleFile(files = []) {
      return files.reduce((cur, next) => {
        const { url, name, size, suffix, type, ossKey, businessId, businessType, sysPlatform } = next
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
          ossKey
        })
        return cur
      }, [])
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
    },
    async checkUserPermission(query) {
      await waitForUserInfo()
      this.taskId = query?.taskId
      await this.getTaskDetail()
      const assigneeIdList = this.taskDetail?.assigneeList.map((x) => x.assigneeId)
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
        await this.getOrderDetail(data.checkedItem?.orderId)
      }
      if (!data?.checked) {
        this.spaceList = this.spaceList.length && this.spaceList.filter((item) => item.orderId !== data.checkedItem?.orderId)
      }
      this.$refs.AddSpaceRef.initData(this.spaceList)
    },
    /* 获取导购工具业务域名 */
    async getDomainList() {
      if (this.bizDomainList.length) {
        return
      }
      const domainInfo = await this.getDomainInfo()
      this.bizDomainList = domainInfo?.bizDomain || []
    },
    tips720() {
      const str = `https://720.jiajutech.com\n
        https://720op.jiajutech.com\n
        https://esun3dai.com\n
        https://pano292.p.kujiale.com\n
        https://space.esun3dcloud.com\n
        https://uat-720.jiajutech.com\n
        https://www.1pano.com`
      ShowInfo('720域名支持', str)
    },
    // 扫码获取720url
    panoramaUrlScanCode() {
      uni.scanCode({
        scanType: ['qrCode'],
        success: (res) => {
          if (res && res.scanType === 'QR_CODE') {
            this.params.panoramaUrl = res.result
          } else {
            Toast('扫码类型不正确')
          }
        },
        fail: (err) => {
          console.error('扫码失败', err)
          if (!err) {
            Toast('扫码失败')
          } else if (err.errMsg === 'scanCode:fail') {
            Toast('扫码识别失败')
          } else if (err.errMsg === 'scanCode:fail cancel') {
            Toast('扫码取消')
          }
        }
      })
    },
    // 跳转到720全景图
    to720Page(url720) {
      if (!url720) {
        Toast('当前案例没有720全景图～')
        return
      }
      let _url720 = url720 + (url720.includes('?') ? '&' : '?') + 'from=oppein'
      if (_url720.includes('jiajutech.com')) {
        _url720 = _url720 + '&hideDesigner=1'
      }
      this.$jumpTo({
        name: 'case-h5-720',
        params: {
          page: `${encodeURIComponent(_url720)}`,
          showHeader: 'yes',
          title: '全景图',
          opCollectId: 'sale-tool-page-h5-720quanjingtu'
        }
      })
      return
    }
  },
  async onLoad(query) {
    await this.getDomainList()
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
    this.standardNodeCode = query?.standardNodeCode
    this.standardTaskCode = query?.standardTaskCode
    this.serviceId = query?.serviceId
    this.disabled = query?.operateType === 'detail'
    this.operateType = query?.operateType
    this.hideReturnHistory = query?.hideReturnHistory
    this.brand = query?.brand
    this.category = query?.category
    this.title = query?.title
    this.$setPageTitle(query?.title)
    this.init()
    // 下一步任务确认
    uni.$on(taskAssignedFn, this.instanceTaskDeal)

    this.autoSaveTimeId = setInterval(() => {
      if (this.disabled) {
        return
      }
      this.instanceTaskSave()
    }, 2 * 60 * 1000)
  },
  onUnload() {
    uni.$off(taskAssignedFn)
    clearInterval(this.autoSaveTimeId)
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
.space-cell {
  .title {
    padding: 24rpx;
    font-size: 28rpx;
    font-weight: 400;
    color: #787d85;
  }
  .content {
    padding: 12rpx 24rpx;
  }
}

.content-section {
  height: 0;
  overflow: hidden;

  &.show {
    height: auto;
  }
}
</style>
