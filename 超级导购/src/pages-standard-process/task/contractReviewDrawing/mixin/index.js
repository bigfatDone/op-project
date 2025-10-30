import { formatDate, isImage } from '@/utils/tools'
import { Alert } from '@/utils/dialog'
export default {
  data() {
    return {
      timer: null,
      taskName: '',
      operateType: '', // 操作类型
      serviceId: '',
      // 服务单ID
      orderId: null,
      // 任务ID
      taskId: null,
      checkedServiceOrder: [],
      standardNodeCode: '',
      standardTaskCode: '',
      isContractOrderPage: false, // 合同下单页面
      isContractReviewDrawingPage: false, // 合同审图页面
      isContractReviewPricePage: false, // 合同审价页面
      isHandleNow: false, //按钮触发
      haveOtherAttachments: false, //是否包含非图片附件
      isImgUploading: false // 附件是否上传完成
    }
  },
  methods: {
    isImage: isImage,
    formatDate: formatDate,
    handelParams(no) {
      const find = this.checkedServiceOrder.find((item) => item.no === no)
      const taskParams = {
        // id: this.taskId,
        // businessId: this.orderId,
        id: find?.id,
        businessId: find?.orderId,
        businessData: {}
      }
      if (this.isContractOrderPage || this.isContractReviewPricePage) {
        taskParams.businessData.attachments = this.detail.attachments || []
        taskParams.businessData.propose = this.detail.remark || ''
      }
      if (this.isContractReviewDrawingPage) {
        const spaceList = []
        this.spaceAllList
          .filter((item) => item.no === no)
          .map((e) => {
            spaceList.push({
              id: e.id,
              remarkContractAudit: e.remarkContractAudit || '',
              contractConfirmAttachments: e.contractConfirmAttachments || []
            })
          })
        taskParams.businessData.spaceList = JSON.parse(JSON.stringify(spaceList))
      }
      if (this.isContractReviewDrawingPage || this.isContractReviewPricePage) {
        if (this.audit !== '') {
          taskParams.businessData.confirmResult = this.audit === 1
        } else {
          taskParams.businessData.confirmResult = null
        }
      }
      return taskParams
    },
    // 批量提交任务
    async instanceTaskMultipleDeal(type) {
      this.isHandleNow = true
      const taskIds = this.checkedServiceOrder.map(({ id }) => id)
      console.log(this.checkedServiceOrder)
      uni.showLoading({ title: `正在${type === 'save' ? '保存' : '提交'}...`, mask: true })
      const nextTaskMap = await this.getWorkflowBatchTaskNextTask(taskIds)
      const dealTaskList = []
      for (let i = 0; i < this.checkedServiceOrder.length; i++) {
        const { id, orderId, disabled, no } = this.checkedServiceOrder[i]
        const { businessData } = this.handelParams(no)
        const handledBusinessData = businessData
        // 不是当前任务的，复制附件
        // if (!disabled && attachmentsPathList.length > 0) {
        //   for (let i = 0; i < attachmentsPathList.length; i++) {
        //     const path = attachmentsPathList[i]
        //     handledBusinessData = await handleOneData(handledBusinessData, path)
        //   }
        // }
        // console.log('checkedTaskList', checkedList[i])
        // console.log('nextTaskMap[id]', nextTaskMap[id])
        if (!nextTaskMap[id] || !nextTaskMap[id][0]) {
          uni.hideLoading()
          this.$Toast('找不到下一步任务，无法处理')
          return false
        }
        if (nextTaskMap[id][0].principals.length === 0) {
          uni.hideLoading()
          Alert('当前流程模板配置有问题，下一个节点任务负责人不存在，请前往MTDS后台【任务管理】重新选择责任人。')
          return false
        }
        dealTaskList.push({
          id: id,
          businessId: orderId,
          businessData: handledBusinessData,
          nextTask: nextTaskMap[id]
        })
      }
      const params = {
        currentInstanceTaskId: this.taskId,
        dealTaskList
      }
      params.dealStatus = type
      const { status, message } = await this.$http('todoTask/instanceTaskMultiDeal', params)
      this.isHandleNow = false
      uni.hideLoading()
      if (!status) {
        this.$Toast(message || `任务${type === 'save' ? '保存' : '提交'}失败`)
        return
      }
      this.$Toast(`任务${type === 'save' ? '保存' : '提交'}成功`)
      uni.$emit('CONTRACT_LIST_REFRESH')

      if (type !== 'save') {
        setTimeout(() => {
          this.$back()
        }, 1000)
      }
    },
    // 查找下一个任务(批量)
    async getWorkflowBatchTaskNextTask(taskIds) {
      if (!taskIds?.length) {
        return
      }
      const { status, data } = await this.$http('todoTask/workflowBatchTaskNextTask', { taskIds: taskIds.join(',') })
      if (!status) {
        return
      }
      return data.reduce((prev, { instanceTaskId, workflowTaskList }) => {
        const nextTask = workflowTaskList.map(({ id, principals, participants }) => {
          return {
            id,
            principals: principals.map(({ assigneeId }) => assigneeId),
            participants: participants.map(({ assigneeId }) => assigneeId)
          }
        })
        return { ...prev, [instanceTaskId]: nextTask }
      }, {})
    },
    async dealReturnFun(obj, last = false) {
      try {
        this.isHandleNow = true
        const { status, message } = await this.$http('todoTask/dealReturnTaskUrl', obj, { loading: '正在回退任务...' })
        this.isHandleNow = false

        if (!status) {
          this.$Toast(message || '任务回退失败')
          return
        }
        this.$Toast('任务回退成功')
        uni.$emit('CONTRACT_LIST_REFRESH')
        if (last) {
          setTimeout(() => {
            this.$back()
          }, 1000)
        }
      } catch (error) {
        console.error('任务回退', error)
      }
    },
    // 提交任务回退
    dealReturnTask() {
      this.checkedServiceOrder.map((item) => {
        this.getWorkflowTaskList(item.workflowId)
      })
    },
    // 获取回退节点责任人
    async prevTasks() {
      const { status, data } = await this.$http('todoTask/prevTasks', { taskId: this.taskId })
      if (!status) {
        return
      }
      if (!data?.length) {
        return
      }
      const prevTask = data[data.length - 1]
      return prevTask
    },
    // 查询流程节点任务列表
    async getWorkflowTaskList(workflowId) {
      if (!workflowId) {
        return
      }
      const { status, data, message } = await this.$http(
        'todoTask/selectWorkflowTaskListById',
        { id: workflowId },
        { loading: '正在加载数据...' }
      )
      if (!status) {
        this.$Toast(message || '数据加载失败')
        return
      }
      if (data) {
        const find = data.find((e) => e.standardTaskCode === 't_hetongxiadan')
        const prevTask = await this.prevTasks()
        const dealRemark = this.isContractReviewPricePage ? this.detail.remark : ''

        this.checkedServiceOrder.forEach((item, index) => {
          if (item.workflowId === workflowId) {
            let rollbackDealRemark = dealRemark

            if (this.isContractReviewDrawingPage) {
              const spaceAllList = this.spaceAllList
                .filter(({ orderId }) => orderId === item.orderId)
                .map(({ spaceName, remarkContractAudit, contractConfirmAttachments }) => ({
                  spaceName,
                  remarkContractAudit
                  // contractConfirmAttachments
                }))
              rollbackDealRemark = JSON.stringify(spaceAllList)
            }

            item.rollbackObj = {
              id: item.id, // 任务ID
              // assigneeId: item.assigneeId || (prevTask?.workflowTask[0]?.principal ?? ''), // 责任人ID（使用 nullish 合并运算符）
              assigneeId: prevTask?.workflowTask[0]?.principal, // 责任人ID（使用 nullish 合并运算符）
              orderId: item.orderId, // 服务单ID
              workflowTaskId: find.workflowTaskId, // 回退任务ID
              workflowNodeId: find.workflowNodeId, // 回退节点ID
              dealRemark: rollbackDealRemark // 回退备注
            }

            this.dealReturnFun(item.rollbackObj, index === this.checkedServiceOrder.length - 1)
          }
        })
      }
    },
    // 按钮操作
    async handleSubmit(type) {
      // eslint-disable-next-line default-case
      if (this.isImgUploading) {
        this.$Toast('图片还在上传中，请稍后操作')
        return
      }
      switch (type) {
        case 'save':
          this.instanceTaskMultipleDeal('save')
          break
        case 'update':
          if (!this.isContractOrderPage) {
            if (this.audit === '') {
              this.$Toast('请选择审核意见')
              return
            }
          }
          this.instanceTaskMultipleDeal('submit')
          break
        case 'rollback':
          if (this.checkedServiceOrder?.length > 1) {
            this.$Toast('任务不支持批量回退')
            return
          }
          // 回退之前需要保存
          await this.instanceTaskMultipleDeal('save')
          this.dealReturnTask()
          break
      }
    },
    // 获取任务详情
    async getTaskDetail() {
      if (!this.isContractReviewDrawingPage) {
        return
      }
      const { status, data, message } = await this.$http('todoTask/instanceTaskDetail', {
        taskId: this.taskId
      })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }

      // 消息跳转后端无法判断办理状态,此处根据办理状态重新判断操作类型
      if (this.operateType !== 'detail' && data?.status !== 'todo') {
        this.operateType = 'detail'
      }
      return data
    },
    // 获取设计详情
    async getOrderDetail() {
      if (!this.orderId) {
        return
      }
      try {
        const { status, data, message } = await this.$http('todoTask/orderConfirmDetail', {
          orderId: this.orderId,
          confirmType: this.standardTaskCode,
          standardNodeCode: this.standardNodeCode
        })
        if (!status) {
          this.$Toast(message || '信息加载失败')
          return
        }

        if (data) {
          if (this.isContractOrderPage || this.isContractReviewPricePage) {
            this.detail.remark = data?.propose || ''
            this.detail.attachments = data?.attachments.filter((item) => this.isImage(item.ossKey)) || []
          }
          if (data?.attachments && data?.attachments.length) {
            let result = data?.attachments.find((item) => !this.isImage(item.ossKey))
            this.haveOtherAttachments = result ? true : false
          }
          if (this.isContractReviewDrawingPage || this.isContractReviewPricePage) {
            if (data?.confirmResult !== null) {
              this.audit = data?.confirmResult ? 1 : 0
              this.taskReasonable = data?.confirmResult
            }
          }
        }
        // 定时器每2s自动保存
        if (this.operateType !== 'detail') {
          this.timer = setInterval(() => {
            this.handleSubmit('save')
          }, 1000 * 60 * 2)
        }
      } catch (error) {
        console.error('获取方案确认', error)
      }
    },
    //获取空间信息
    async getSpaceList(orderId, no) {
      if (!orderId) {
        return
      }
      try {
        uni.showLoading({ title: '正在加载数据！' })
        const { status, data, message } = await this.$http('todoTask/orderConfirmDetail', {
          orderId: orderId,
          confirmType: this.standardTaskCode,
          standardNodeCode: this.standardNodeCode
        })

        uni.hideLoading()
        if (!status) {
          this.$Toast(message || '信息加载失败')
          return
        }
        if (data && data.spaceList) {
          this.spaceList.forEach((e) => {
            if (e.orderId === orderId && e.no === no) {
              e.list = data.spaceList || []
            }
          })

          this.spaceAllList = this.transformSpaceList(this.spaceList)
        }
      } catch (error) {
        console.error('获取方案确认', error)
      }
    },
    transformSpaceList(spaceList) {
      let orderIdList = []
      if (!this.checkedServiceOrder.length) {
        orderIdList.push(this.orderId)
      } else {
        orderIdList = this.checkedServiceOrder.map((e) => e.orderId)
      }

      return spaceList
        .filter((item) => orderIdList.includes(item.orderId))
        .flatMap((item) =>
          item.list
            .filter((subItem) => subItem.id !== undefined && subItem.id !== null)
            .map((subItem) => ({
              orderId: item.orderId,
              no: item.no,
              ...subItem
            }))
        )
    }
  },
  onLoad(query) {
    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1]
    this.isContractOrderPage = currentPage.route === 'pages-standard-process/task/contractOrder/index'
    this.isContractReviewDrawingPage = currentPage.route === 'pages-standard-process/task/contractReviewDrawing/index'
    this.isContractReviewPricePage = currentPage.route === 'pages-standard-process/task/contractReviewPrice/index'

    this.operateType = query?.operateType || ''
    this.orderId = query?.orderId || ''
    this.orderNo = query?.orderNo || ''
    this.serviceId = query?.serviceId || ''
    this.taskId = query?.taskId || ''
    this.standardNodeCode = query?.standardNodeCode || ''
    this.standardTaskCode = query?.standardTaskCode || ''
    this.taskName = query?.title || ''
    this.brand = query?.brand
    this.category = query?.category

    this.getTaskDetail()
    // 获取回退历史
    if (this.isContractOrderPage) {
      this.getHistoryData()
    }
    // 获取当前任务空间信息
    if (this.operateType === 'detail') {
      this.spaceList = [{ orderId: this.orderId, no: this.orderNo, list: [] }]
      this.getSpaceList(this.orderId, this.orderNo)
    }
    // 获取设计详情
    this.getOrderDetail()
  },
  onUnload() {
    clearInterval(this.timer)
  },
  onHide() {
    clearInterval(this.timer)
  }
}
