<template>
  <sl-collapse v-if="checkboxList.length > 1" title="批量办理服务单" toggler>
    <template #content>
      <view style="padding: 24rpx">
        <u-checkbox-group>
          <view class="checkbox-list">
            <view v-for="item in checkboxList" :key="item.orderId" class="checkbox-item">
              <u-checkbox
                :checked="item.checked"
                :name="item.orderId"
                :disabled="item.disabled"
                :label="`${item.brandName}-${item.categoryName}`"
                @change="checkboxChange($event, item)"
              />
            </view>
          </view>
        </u-checkbox-group>
      </view>
    </template>
  </sl-collapse>
</template>

<script>
/**
 * 批量办理任务，提供以下能力
 * 1. 获取任务列表.
 * 2. 如果只有一个可执行任务，默认不显示当前卡片.
 * 3. 锁定当前进入的任务默认勾选并且不能取消.
 * 4. 提供触发勾选状态改变的事件：change.
 * 5. 提供批量完成任务时复制附件的能力.
 * 6. 提供批量完成任务的通用的执行方法，传入一份数据及附件字段列表.
 * 7. 批量查询所有勾选的任务的下个节点及任务人.
 * 8. 提供处理状态 todo:处理中 complete:完成 return:退回 save:保存 submit:提交.
 */
import { uploadMultipleImage } from '@/libs/alioss/uploadFilePublic'
import { deepClone, handlePathV2 } from '@/utils/tools'
import { showLoading, hideLoading } from '@/utils/loading'
import { Alert } from '@/utils/dialog'

// 复制线上图片得先下载下来
const downImage = (list) => {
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
}
/**
 * copyAttachmentsList
 * 提供批量完成任务时复制附件的能力
 * 从线上的OSSKEY复制一份到线上
 */
const copyAttachmentsList = async (attachmentsList) => {
  const download = await downImage(attachmentsList)
  const { successList, failList } = await uploadMultipleImage({
    fileList: download.map((x) => ({ thumb: x, type: 'image', url: x })),
    sysPlatform: 'MTDS',
    businessType: 'sale-tool-frontend/copyFiles'
  })
  if (failList.length > 0) {
    uni.$u.toast(`复制附件失败${failList.length}个`)
  }
  return successList
}

/**
 * 处理对象路径中所有附件复制的方法
 * @param {Object} data - 传入任务对应的业务数据（1份）
 * @param {Array<String>} path - 传入业务数据中的附件字段路径,多层用.分隔,数组使用[]标记
 */
const handleOneData = async (data, path) => {
  if (!data || !path) {
    return data
  }
  // 附件列表一定会在某个key中，不会出现在数组直接包裹所以，先以[]分割操作，再递归处理
  const temp = path.split('[]')
  if (temp.length > 1) {
    const outerPath = temp.shift()
    // console.log('outerPath:', outerPath)
    const innerPath = temp.join('[]')
    // console.log('innerPath:', innerPath)
    // 获取数组所在位置
    outerPath.split('.').reduce(async (prev, cur, i, list) => {
      if (cur === '') {
        return prev
      } else if (i === list.length - 1) {
        // console.log('handleOneData array', prev[cur])
        for (let index = 0; index < prev[cur].length; index++) {
          prev[cur][index] = await handleOneData(prev[cur][index], innerPath)
        }
        // prev[cur] = prev[cur].map(async (x) => await handleOneData(x, innerPath))
      }
      return prev[cur]
    }, data)
  } else {
    data = handleObjData(data, path)
  }
  return data
}
// 最终对象处理方法，此处无校验，需要自行校验
const handleObjData = async (data, path) => {
  // console.log('handleObjData start', data, path)
  // 获取附件列表
  const attrList = path.split('.').reduce((prev, cur) => (cur ? prev[cur] : prev), data)
  if (!attrList || !attrList.length) {
    return data
  }
  // console.log('handleObjData attrList', attrList)
  // 复制一份附件列表
  const attrListCopy = await copyAttachmentsList(
    attrList.map((x) =>
      handlePathV2({
        process: false,
        path: x.ossKey
      })
    )
  )
  // console.log('handleObjData attrListCopy', attrListCopy)
  // 重新赋值
  path.split('.').reduce((prev, cur, i, list) => {
    if (cur === '') {
      return prev
    } else if (i === list.length - 1) {
      prev[cur] = attrListCopy
    } else {
      return prev[cur]
    }
  }, data)
  return data
}

export default {
  props: {
    value: {
      type: Array,
      default: () => []
    },
    serviceId: {
      type: String,
      default: ''
    },
    orderId: {
      type: String,
      default: ''
    },
    standardTaskCode: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      checkboxList: []
    }
  },
  watch: {
    serviceId() {
      this.getTaskList()
    }
  },
  mounted() {
    this.getTaskList()
  },
  methods: {
    async getTaskList() {
      if (!this.serviceId) {
        return
      }

      const { status, data } = await this.$http('todoTask/getTaskList', {
        standardTaskCode: this.standardTaskCode,
        serviceId: this.serviceId,
        type: 'serviceTask',
        pageSize: 50
      })

      if (status) {
        this.checkboxList = data.records
          .filter(({ assigneeId }) => assigneeId.includes(this.$store.getters?.userInfo.id))
          .map((item, index) => {
            return {
              ...item,
              checked: item.orderId === this.orderId,
              disabled: item.orderId === this.orderId,
              sort: item.orderId === this.orderId ? 0 : index + 1
            }
          })
        this.checkboxList = Object.keys(this.checkboxList)
          .map((key) => ({ ...this.checkboxList[key], key }))
          .sort((a, b) => a.sort - b.sort)

        this.$emit(
          'input',
          this.checkboxList.filter(({ checked }) => checked)
        )
        const checkedList = this.checkboxList.filter(({ checked }) => checked)
        this.$emit('change', {
          checkboxList: this.checkboxList,
          checkedList,
          checkedItem: checkedList[0],
          checked: true
        })
        this.$emit('getCheckboxList', this.checkboxList)
      }
    },
    checkboxChange(checked, item) {
      this.$set(item, 'checked', checked)
      this.$emit(
        'input',
        this.checkboxList.filter(({ checked }) => checked)
      )
      this.$emit('change', {
        checkboxList: this.checkboxList,
        checkedList: this.checkboxList.filter(({ checked }) => checked),
        checkedItem: item,
        checked
      })
    },
    /**
     * 批量查询所有勾选的任务的下个节点及任务人
     * @param {Array<String>} taskIds
     */
    async getWorkflowBatchTaskNextTask(taskIds) {
      const { status, data } = await this.$http('todoTask/workflowBatchTaskNextTask', { taskIds: taskIds.join(',') })
      if (!status) {
        return {}
      }
      return data.reduce((prev, { instanceTaskId, workflowTaskList }) => {
        const nextTask = workflowTaskList.map(({ id, principals, participants }) => ({
          id,
          principals: principals.map(({ assigneeId }) => assigneeId),
          participants: participants.map(({ assigneeId }) => assigneeId)
        }))
        return { ...prev, [instanceTaskId]: nextTask }
      }, {})
    },
    /**
     * 批量处理完成、保存、回退任务的方法
     * @param {String} dealStatus 处理状态 todo:处理中 complete:完成 return:退回 save:保存 submit:提交
     * @param {Object} businessData - 传入任务对应的业务数据（1份）
     * @param {Array<String>} attachmentsPathList - 传入业务数据中的附件字段列表,多层用.分隔,数组使用[]标记
     * @param {String} successTips - 处理成功提示
     * @param {String} errorTips - 处理失败提示
     * @param {Function} callback - 处理成功后回调
     */
    async handleMultiTask({
      dealStatus,
      businessData = {},
      businessDataList = [],
      attachmentsPathList = [],
      successTips = '',
      errorTips = '',
      callback,
      showSuccessTips = true
    }) {
      showLoading()
      const checkedList = this.checkboxList.filter(({ checked }) => checked)
      const taskIds = checkedList.map(({ id }) => id)
      const nextTaskMap = await this.getWorkflowBatchTaskNextTask(taskIds)
      const currentInstanceTaskId = this.checkboxList.find(({ disabled }) => disabled)?.id
      const dealTaskList = []
      for (let i = 0; i < checkedList.length; i++) {
        const { id, orderId, disabled } = checkedList[i]
        let handledBusinessData = deepClone(businessData)
        if (businessDataList && businessDataList.length) {
          const businessList = businessDataList
            .filter((item) => item.businessId === orderId)
            .map((e) => {
              return { ...e }
            })
          handledBusinessData = deepClone(businessList[0])
        }

        // 不是当前任务的，复制附件
        if (!disabled && attachmentsPathList && attachmentsPathList.length > 0) {
          for (let i = 0; i < attachmentsPathList.length; i++) {
            const path = attachmentsPathList[i]
            handledBusinessData = await handleOneData(handledBusinessData, path)
          }
        }
        /* const firstSpaces = handledBusinessData?.spaces?.length && handledBusinessData?.spaces.filter((x) => x.orderId === orderId)
        handledBusinessData.spaces = firstSpaces || []
        const spaceAttachments =
          handledBusinessData?.spaceAttachments?.length && handledBusinessData?.spaceAttachments.filter((x) => x.orderId === orderId)
        handledBusinessData.spaceAttachments = spaceAttachments || []
 */

        // console.log('checkedTaskList', checkedList[i])
        // console.log('nextTaskMap[id]', nextTaskMap[id])
        if (!nextTaskMap[id] || !nextTaskMap[id][0]) {
          hideLoading()
          this.$Toast('找不到下一步任务，无法处理')
          return false
        }
        if (nextTaskMap[id][0].principals.length === 0) {
          hideLoading()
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
        dealStatus: dealStatus || 'save',
        currentInstanceTaskId,
        dealTaskList
      }
      const { status, message } = await this.$http('todoTask/instanceTaskMultiDeal', params)
      hideLoading()
      if (status) {
        if (showSuccessTips) {
          this.$Toast(successTips || '操作成功')
        }
      } else {
        this.$Toast(message || '操作失败')
      }
      if (callback && typeof callback === 'function') {
        callback(status)
      }
      return status
    }
  }
}
</script>

<style lang="scss" scoped>
.checkbox-list {
  display: flex;
  flex-wrap: wrap;

  .checkbox-item {
    margin-right: 12rpx;
  }
}
</style>
