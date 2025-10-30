<template>
  <view class="pages-toto-task__cantract op-p-b-lg">
    <OrderTaskSelector
      ref="OrderTaskSelector"
      v-model="checkedServiceOrder"
      :serviceId="serviceId"
      :orderId="orderId"
      :standardTaskCode="standardTaskCode"
      @change="changeOrder"
    />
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
    <AddSpace
      v-show="showTaskType('上传效果图')"
      ref="AddSpaceRef"
      :dictionary="dictionary"
      :orderSimpleInfo="orderSimpleInfo"
      showDemandChangeRecord
      :showCameraBtn="false"
      :disabled="disabled"
      :maxCount="30"
    />
    <sl-collapse v-if="showTaskType('上传PPT')" title="上传讲解ppt" toggler required>
      <template #content>
        <view style="padding: 24rpx">
          <sl-upload
            v-model="params.pptAttachmentsDetermination"
            accept="all"
            :maxCount="3"
            :disabled="disabled"
            :listType="disabled ? 'text' : 'previewImage'"
            :showFileName="true"
          ></sl-upload>
          <view class="info">支持上传最多3个附件</view>
        </view>
      </template>
    </sl-collapse>
    <sl-collapse v-if="showTaskType('上传caxa文件')" title="上传caxa源文件" toggler required>
      <template #content>
        <view style="padding: 24rpx">
          <sl-upload
            v-model="params.caxaAttachmentsDetermination"
            accept="all"
            :maxCount="3"
            :disabled="disabled"
            :listType="disabled ? 'text' : 'previewImage'"
          ></sl-upload>
          <view class="info">支持上传最多3个hdf文件</view>
        </view>
      </template>
    </sl-collapse>
    <sl-collapse title="确稿图片是否发送给客户" toggler>
      <template #content>
        <sl-cell title="确认发送" titleColor="#787d85" titleSize="28rpx" titleWidth="400rpx" padding="24rpx" :border="false">
          <u-switch v-model="params.showToc" :disabled="disabled" />
        </sl-cell>
        <sl-cell
          v-if="params.showToc"
          title="展示效果图"
          titleColor="#787d85"
          titleSize="28rpx"
          titleWidth="400rpx"
          padding="24rpx"
          isBlock
        >
          <SpaceUpload
            v-model="params.pictureAttachments"
            ref="pictureAttachmentsRef"
            customUploadBtn="确稿效果图"
            @customUploadBtnClick="customUploadBtnClick()"
            :hasCaxa="false"
            :disabled="disabled"
            :showCameraBtn="false"
            :maxCount="3"
          ></SpaceUpload>
          <view class="info">请最多选择3张效果图，客户可在【欧派家居集团】小程序内查看</view>
        </sl-cell>
      </template>
    </sl-collapse>

    <sl-collapse title="720度全景" toggler :showRight="false">
      <template #right>
        <view
          v-if="disabled && params.panoramaUrlDetermination"
          style="font-size: 26rpx; color: #4378ff"
          @click="to720Page(params.panoramaUrlDetermination)"
        >
          预览
        </view>
        <view v-if="!disabled">
          <u-icon name="question-circle" color="#4378FF" size="30rpx" @click="tips720"></u-icon>
        </view>
      </template>
      <template #content>
        <view class="op-p-lg" v-if="!disabled">
          <u-input v-model="params.panoramaUrlDetermination" placeholder="请输入720度全景图跳转链接或扫描二维码" :disabled="disabled">
            <template slot="suffix">
              <u-icon name="scan" color="#909399" size="28" @click="panoramaUrlScanCode"></u-icon>
            </template>
          </u-input>
          <view style="font-size: 24rpx; color: #fa3534" v-if="valid720Url">仅支持caxa/酷家乐部分域名的720全景链接地址</view>
        </view>
        <view class="op-p-lg" v-else>
          <view
            style="font-size: 30rpx; color: #787d85"
            class="op-nowrap"
            @longpress="$copyText(params.panoramaUrlDetermination, '全景图链接')"
          >
            {{ params.panoramaUrlDetermination || '无' }}
          </view>
        </view>
      </template>
    </sl-collapse>

    <sl-collapse title="其他" toggler>
      <template #content>
        <!-- <sl-cell title="确稿图片是否发送给客户" titleColor="#787d85" titleSize="28rpx" titleWidth="400rpx" padding="24rpx" :border="false">
          <u-switch v-model="params.showToc" />
        </sl-cell> -->
        <view class="space-cell">
          <view class="title">备注:</view>
          <view class="content">
            <u-textarea v-model="params.remarkDetermination" placeholder="输入空间备注/客户要求" :disabled="disabled"></u-textarea>
          </view>
        </view>
        <sl-cell title="语音备注" titleColor="#787d85" titleSize="28rpx" titleWidth="140rpx" padding="24rpx" :border="false">
          <sl-recorder
            v-model="params.voiceAttachmentsDetermination"
            :multiple="true"
            text-color="#4378ff"
            :disabled="disabled"
          ></sl-recorder>
        </sl-cell>
      </template>
    </sl-collapse>
    <!-- <TaskAttr ref="TaskAttrRef" :taskId="taskId"></TaskAttr> -->
    <view class="pages-toto-task__foot op-flex-xy-center op-flex-between op-p-lg" v-if="!loading && !disabled">
      <view class="op-flex-1 op-m-r-20">
        <u-button type="primary" text="收款" size="small" @click="collectMoney"></u-button>
      </view>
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
import SpaceUpload from '@/pages-standard-process/task/components/spaceUpload/index.vue'
const taskAssignedFn = 'TO_DO_TASK_ASSIGNED_DESIGN_DRAWING'
import { Modal, Toast, ShowInfo } from '@/utils/dialog'
import { mapActions, mapGetters } from 'vuex'
import { getQrCodeContent, isObject, objectToQuery, asyncdDelay, waitForUserInfo, deepClone } from '@/utils/tools.js'
import OrderTaskSelector from '@/pages-standard-process/task/components/orderTaskSelector'
import env from '@/utils/env'
// import ServiceOrderInfo from '@/pages-todo-task/components/service-order-info.vue'
// import TaskAttr from '@/pages-standard-process/task/components/task-attr.vue'
import AddSpace from '@/pages-standard-process/task/planFirstDraft/components/addSpace'
// import ReturnRecord from '@/pages-standard-process/task/planFirstDraft/components/returnRecord'
// import OrderTaskSelector from '@/pages-standard-process/task/components/orderTaskSelector'
// import space from '@/pages-standard-process/task/planFirstDraft/static/space'
import AlterationBtn from '@/pages-standard-process/customer-detail/components/AlterationBtn.vue'

/* const spaceConfigMap = space.reduce((prev, current) => {
  return { ...prev, [current.spaceType]: current }
}, {}) */

export default {
  components: { SpaceUpload, AddSpace, OrderTaskSelector, AlterationBtn },
  data() {
    this.autoSaveTimeId = null
    return {
      loading: true,
      serviceId: '',
      serviceType: '',
      customerId: '',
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
        pptAttachmentsDetermination: [],
        caxaAttachmentsDetermination: [],
        voiceAttachmentsDetermination: [],
        remarkDetermination: '',
        showToc: false,
        pictureAttachments: [],
        panoramaUrlDetermination: ''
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
      const brandName = this.orderSimpleInfo?.brandName
      const categoryName = this.orderSimpleInfo?.categoryName
      customerInfo.brandCategoryName = `${brandName || ''}${categoryName || ''}`
      return customerInfo
    },
    valid720Url() {
      if (!this.params.panoramaUrlDetermination) {
        return false
      }
      const reg = new RegExp('^(http|https)://', 'i')
      if (this.params.panoramaUrlDetermination && !reg.test(this.params.panoramaUrlDetermination)) {
        return true
      }
      return !this.bizDomainList.some((x) => this.params.panoramaUrlDetermination.includes(x))
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon', 'getDomainInfo']),
    async init() {
      this.loading = true
      await this.getMtdsDics()
      await this.getOrderSimpleInfo()
      await this.getOrderDetail(this.orderId)
      // await this.getOrderMeasureInfo()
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
      if (data && data.length) {
        const params = Array.isArray(data) ? data[0] : data
        Object.keys(this.params).forEach((key) => {
          this.params[key] = params[key]
        })
        const currentTaskSpaces = params.spaceAttachments.filter((item) => {
          return (
            (item.standardNodeCode === this.standardNodeCode && item.standardTaskCode === this.standardTaskCode) ||
            item.pictureAttachmentsDetermination?.length
          )
        })
        const attachmentList = [currentTaskSpaces, this.params.pptAttachmentsDetermination, this.params.caxaAttachmentsDetermination]
        attachmentList.forEach((item, index) => {
          this.taskType[index].checked = item?.length > 0
        })
        this.taskTypeCheckedList = this.taskType.filter(({ checked }) => checked).map(({ name }) => name)
        this.setSpaceData(params.spaceAttachments || [], orderId)
      } else {
        this.$refs.AddSpaceRef.initData(this.spaceList)
      }
    },
    handelParams(orderId, taskId) {
      const taskParams = {
        id: taskId,
        businessId: orderId,
        businessData: Object.assign({}, this.params)
      }

      if (!this.showTaskType('上传PPT')) {
        taskParams.businessData.pptAttachmentsDetermination = []
      }

      if (!this.showTaskType('上传caxa文件')) {
        taskParams.businessData.caxaAttachmentsDetermination = []
      }

      const spaceAttachments = []
      const spaceList = this.showTaskType('上传效果图') ? this.$refs.AddSpaceRef.spaceList : []
      const list = spaceList.filter((item) => item.orderId === orderId)
      list.forEach((x) => {
        x.spaceList.forEach((y) => {
          const currentPictureAttachments = JSON.stringify(y.pictureAttachments.map(({ ossKey }) => ossKey))
          spaceAttachments.push({
            ...y,
            pictureAttachmentsDetermination: y.pictureAttachments.slice(),
            haveChange: y.initialPictureAttachments !== currentPictureAttachments
          })
        })
      })
      taskParams.businessData.spaceAttachments = this.showTaskType('上传效果图') ? JSON.parse(JSON.stringify(spaceAttachments)) : []
      taskParams.businessData.businessId = orderId
      return taskParams
    },
    checkSpace(space) {
      if (!space.length) {
        this.$Toast('每个服务单都必须有至少1个空间数据')
        return false
      }
      const checkEmptyImage = space.every((item) => {
        return item.pictureAttachmentsDetermination?.length
      })
      if (!checkEmptyImage) {
        this.$Toast('每个空间都必须有至少1个图片数据')
        return false
      }

      const checkImageMinCount = space.every((item) => {
        //const { min, tips } = spaceConfigMap[item.spaceType] || { tips: '上传图片至少2张：空间效果x1+产品正视效果x1', min: 2 }
        const min = 2
        const tips = '上传图片至少2张：空间效果x1+产品正视效果x1'
        if (item.pictureAttachmentsDetermination.length < min) {
          this.$Toast(`${item.spaceName}：${tips}`)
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

      const businessDataList = []
      this.spaceList.forEach((item) => {
        const { businessData } = this.handelParams(item.orderId, item.taskId)
        businessDataList.push({ ...businessData })
      })

      await this.$refs.OrderTaskSelector.handleMultiTask({
        dealStatus: 'save',
        businessDataList,
        attachmentsPathList: [
          // 'pptAttachmentsDetermination',
          // 'caxaAttachmentsDetermination',
          // 'spaceAttachments[].attachments',
          // 'spaceAttachments[].handDrawingAttachments',
          // 'spaceAttachments[].voiceAttachments',
          // 'spaceAttachments[].pictureAttachmentsDetermination'
        ],
        successTips: '任务保存成功',
        errorTips: '保存失败'
      })
      //await this.getOrderDetail()
    },
    // 提交任务
    async submitTask() {
      const taskTypeCheck = this.taskType.filter(({ checked }) => !!checked)
      if (!taskTypeCheck.length) {
        this.$Toast('任务类型至少选择一个！')
        return false
      }
      if (this.params.pictureAttachments.length > 3) {
        this.$Toast('最多展示三张效果图！')
        return false
      }
      if (this.showTaskType('上传PPT') && !this.params.pptAttachmentsDetermination?.length) {
        this.$Toast('请上传讲解ppt')
        return false
      }
      if (this.showTaskType('上传caxa文件') && !this.params.caxaAttachmentsDetermination?.length) {
        this.$Toast('请上传caxa源文件')
        return false
      }

      if (!this.spaceList) {
        return
      }

      const businessDataList = []
      let result = true
      this.spaceList.forEach((item) => {
        const { businessData } = this.handelParams(item.orderId, item.task)
        if (!this.checkSpace(businessData.spaceAttachments)) {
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
          // 'caxaAttachmentsDetermination',
          // 'pictureAttachments',
          // 'pptAttachmentsDetermination',
          // 'voiceAttachmentsDetermination',
          // 'spaceAttachments[].pictureAttachments',
          // 'spaceAttachments[].handDrawingAttachments',
          // 'spaceAttachments[].voiceAttachments',
          // 'spaceAttachments[].pictureAttachmentsDetermination'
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
    // 勾选、取消任务类型
    taskTypeItemChange(item) {
      if (this.disabled) {
        return
      }
      item.checked = !item.checked
      const name = item.name

      const spaces = this.$refs?.AddSpaceRef?.spaceList || []
      const XGT = name === '上传效果图' && spaces.length
      const PPT = name === '上传PPT' && this.params.pptAttachmentsDetermination?.length
      const CAXA = name === '上传caxa文件' && this.params.caxaAttachmentsDetermination?.length

      if ((XGT || PPT || CAXA) && !item.checked) {
        item.checked = true
        Modal({
          title: '温馨提示',
          content: '该类型已填写内容，取消勾选会清空数据，是否确认取消勾选？',
          cancelText: '取消',
          confirmText: '确认',
          confirm: async () => {
            XGT && this.toCheckSpacelist()
            PPT && (this.params.pptAttachmentsDetermination = [])
            CAXA && (this.params.caxaAttachmentsDetermination = [])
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
    // 任务类型最终勾选结果
    taskTypeChange({ checked, name }) {
      const valueIndex = this.taskTypeCheckedList.indexOf(name)
      if (valueIndex > -1) {
        !checked && this.taskTypeCheckedList.splice(valueIndex, 1)
      } else {
        checked && this.taskTypeCheckedList.push(name)
      }
    },
    // 判断是否展示对应任务类型
    showTaskType(taskType) {
      return this.taskTypeCheckedList.includes(taskType)
    },
    // 获取量尺信息
    async getOrderMeasureInfo(orderId) {
      const { status, data, message } = await this.$http('todoTask/getOrderMeasureInfo', {
        orderId: orderId,
        measureType: 't_chuchi'
      })
      if (!status) {
        this.$Toast(message || '量尺信息加载失败')
        return
      }
      this.setSpaceData(data?.spaces || [], orderId)
      console.log('getOrderMeasureInfo', data)
    },
    async setSpaceData(data = [], orderId) {
      const spaceList = data.reduce((cur, next) => {
        //const hideDelete = next.standardNodeCode !== this.standardNodeCode || next.standardTaskCode !== this.standardTaskCode
        const pictureAttachments = this.handleFile(next?.pictureAttachmentsDetermination?.map(({ id, ...attach }) => attach))
        cur.push({
          ...next,
          orderId: orderId,
          // id: '',
          pictureAttachments,
          initialPictureAttachments: JSON.stringify(pictureAttachments.map(({ ossKey }) => ossKey))
          //hideDelete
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
    collectMoney() {
      const params = {
        isNeedAuth: 'no',
        serviceId: this.serviceId,
        customerId: this.customerId,
        serviceType: this.serviceType,
        scope: this.serviceType,
        isIndex: 'yes',
        ifReturn: 'no'
      }
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(`${env.aiUrl}/finance/#/pages/finance/refund?${objectToQuery(params)}`),
          title: '款项管理',
          opCollectId: `sale-tool-page-h5-shoukuan`
        }
      })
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
    downImage(list) {
      return new Promise((resolve) => {
        const paths = []
        list.forEach((item) => {
          uni.downloadFile({
            url: item,
            success: (res) => {
              if (res.statusCode === 200) {
                paths.push(res.tempFilePath)
                if (paths.length === list.length) {
                  resolve(paths)
                }
              }
            }
          })
        })
      })
    },
    toCaxa() {
      this.$jumpTo({
        name: 'caxa-rendering'
      })
      uni.$on('getCaxaImage', async (data) => {
        const paths = await this.downImage(data.list)
        const uploadData = paths.map((item) => {
          return {
            thumb: item,
            type: 'image',
            url: item
          }
        })
        this.$refs.pictureAttachmentsRef.afterRead({ file: uploadData })
        uni.$off('getCaxaImage')
      })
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
        this.$refs.AddSpaceRef.initData(this.spaceList)
      }
      //console.log('changeOrder--this.spaceList==', data, this.spaceList)
    },
    // 获取确稿效果图
    customUploadBtnClick() {
      console.log('this.params.pictureAttachments=====', this.params.pictureAttachments)
      if (this.disabled) {
        return
      }
      const spaceAttachments = []
      let isSpaceAttachmentsLength = false
      const spaceList = this.showTaskType('上传效果图') ? this.$refs.AddSpaceRef.spaceList : []
      spaceList.forEach((x) => {
        x.spaceList.forEach((y) => {
          spaceAttachments.push({
            ...y,
            pictureAttachmentsDetermination: y.pictureAttachments.slice()
          })
          if (y.pictureAttachments.length) {
            isSpaceAttachmentsLength = true
          }
        })
      })
      if (!(this.showTaskType('上传效果图') && isSpaceAttachmentsLength)) {
        this.$Toast('请先上传确稿渲染图')
        return
      }
      uni.setStorageSync('spaceAttachmentsDefinitive', spaceAttachments)

      this.$jumpTo({
        name: 'plan-rendering',
        params: {
          orderId: this.orderId,
          standardTaskCode: this.standardTaskCode
        }
      })
      uni.$on('plan-rendering-select', ({ list }) => {
        console.log('plan-rendering-select', list)
        uni.showLoading({
          title: '加载中...',
          mask: true
        })
        list.forEach((item) => {
          this.params.pictureAttachments.push(item)
        })
        uni.$off('plan-rendering-select')
      })
    },
    measuringTakephoto(tempFilePath, imageList) {
      const number = Math.random()
      const callbackName = 'takephotoMarkCallback' + number
      this.takephotoMarkCallbackList.push({ callbackName: callbackName })
      uni.setStorageSync('takephotoMarkCallbackList', this.takephotoMarkCallbackList)

      this.$jumpTo({
        name: 'pages-measuring-takephoto',
        params: { fromPage: 'measuring-book', tempFilePath, isDrawDate: 1, callbackName: callbackName }
      })

      uni.$on(callbackName, (file) => {
        if (!file) {
          return
        }
        console.log(file.file, 'pages-measuring-takephoto')
        imageList.push(file.file)
        this.$forceUpdate()
        uni.$off(file.callbackName)
      })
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
            this.params.panoramaUrlDetermination = res.result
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
    this.serviceType = query?.serviceType
    this.customerId = query?.customerId
    this.disabled = query?.operateType === 'detail'
    this.operateType = query?.operateType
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
    uni.$off('spaceAttachmentsDefinitive')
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
.info {
  font-size: 24rpx;
  color: #999;
}
</style>
