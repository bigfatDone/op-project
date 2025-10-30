<template>
  <div class="main">
    <div class="page-top">
      <u-navbar
        title="新增任务目标"
        :placeholder="true"
        :fixed="false"
        :autoBack="true"
        bgColor="transparent"
        leftIconColor="#ffffff"
        titleStyle="color: #fff"
      ></u-navbar>
    </div>
    <div class="page-content">
      <div class="card mission-info">
        <div class="cell">
          <span>任务名称</span>
          <div class="cell-content">
            <u-input
              v-model="form.name"
              type="text"
              input-align="right"
              placeholder="请输入任务名称"
              maxlength="9"
              class="input"
              border="none"
              fontSize="28rpx"
            ></u-input>
          </div>
        </div>
        <div class="cell">
          <span>起止时间</span>
          <div class="cell-content">
            <u-input
              v-model="form.startTime"
              type="text"
              input-align="right"
              placeholder="请选择开始时间"
              readonly
              border="none"
              fontSize="28rpx"
              @click.native="showPicker('startTime')"
            ></u-input>
            <span style="padding: 0 10rpx">至</span>
            <u-input
              v-model="form.endTime"
              type="text"
              placeholder="请选择结束时间"
              readonly
              border="none"
              fontSize="28rpx"
              @click.native="showPicker('endTime')"
            ></u-input>
            <u-icon name="arrow-right" color="#6A6A6A"></u-icon>
          </div>
        </div>
        <div class="cell">
          <span>任务类型</span>
          <div class="cell-content">
            <u-input
              v-model="taskTypeName"
              type="text"
              input-align="right"
              placeholder="请选择任务类型"
              class="input"
              readonly
              border="none"
              fontSize="28rpx"
              @click.native="showTaskType = true"
            ></u-input>
            <u-icon name="arrow-right" color="#6A6A6A"></u-icon>
          </div>
        </div>
      </div>
      <u-datetime-picker
        ref="datetimePicker"
        mode="date"
        :value="form[currentTimeField] || now"
        :show="showTimePicker"
        @confirm="chooseTime"
        :closeOnClickOverlay="true"
        @close="showTimePicker = false"
        @cancel="showTimePicker = false"
        :formatter="datetimePickerFormatter"
      ></u-datetime-picker>

      <u-picker
        :show="showTaskType"
        :columns="taskTypeList"
        keyName="label"
        @confirm="changeTaskType"
        :closeOnClickOverlay="true"
        @close="showTaskType = false"
        @cancel="showTaskType = false"
      ></u-picker>
      <PersonalMission v-if="isPersonal" :isAdd="!query.id" :isUnderway="isUnderway" ref="personalMission"></PersonalMission>
      <OrgMission v-else-if="isOrg" :isAdd="!query.id" :isUnderway="isUnderway" ref="orgMission"></OrgMission>
      <div class="footer-button">
        <div v-if="query.id" class="button del-btn" @click="del">删除</div>
        <div class="button save-btn" :class="{ 'full-btn': !query.id }" @click="save">保存</div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { asyncdDelay } from '@/utils/tools'
import { getDate, datetimePickerFormatter } from '@/pages-activity/static/tools'
import { Confirm } from '@/utils/dialog'
import PersonalMission from './components/PersonalMission'
import OrgMission from './components/OrgMission'
const TASK_TYPE_LIST = [
  { value: 'PERSONAL', label: '个人考核' },
  { value: 'ORG', label: '商场考核' }
]
export default {
  name: 'AddKpi',
  components: {
    PersonalMission,
    OrgMission
  },
  data() {
    return {
      now: new Date().getTime(),
      form: {
        name: '',
        startTime: '',
        endTime: '',
        taskType: '',
        status: ''
      },
      pickerParams: {
        year: true,
        month: true,
        day: true
      },
      currentTimeField: 'startTime',
      showTimePicker: false,
      showTaskType: false,
      query: {},
      saveDisabled: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo']),
    isLocalType() {
      if (!this.activityInfo) {
        return false
      }
      return [4, 5].includes(this.activityInfo.type)
    },
    taskTypeList() {
      return this.isLocalType ? [[TASK_TYPE_LIST[0]]] : [TASK_TYPE_LIST]
    },
    taskTypeName() {
      const res = TASK_TYPE_LIST.find((item) => item.value === this.form.taskType)
      return res ? res.label : ''
    },
    isPersonal() {
      return this.form.taskType === 'PERSONAL'
    },
    isOrg() {
      return this.form.taskType === 'ORG'
    },
    isUnderway() {
      return this.form.status === '进行中'
    }
  },
  methods: {
    datetimePickerFormatter,
    showPicker(field) {
      this.currentTimeField = field
      this.$nextTick(function () {
        this.$refs.datetimePicker.init()
        this.showTimePicker = true
      })
    },
    chooseTime(e) {
      this.form[this.currentTimeField] = uni.$u.timeFormat(new Date(e.value), 'yyyy-mm-dd')
      this.showTimePicker = false
    },
    changeTaskType({ value }) {
      this.form.taskType = value[0].value
      this.showTaskType = false
    },
    formatTime(time, addStr = '00:00:00') {
      if (!time) {
        return time
      }
      if (time.length > 10) {
        return time
      }
      return time.length > 10 ? time : `${time} ${addStr}`
    },
    verifyData({ kpiTask, kpiTaskTargetList }) {
      if (!kpiTask.name) {
        return '请输入任务名称'
      }
      if (!kpiTask.startTime) {
        return '请选择任务开始时间'
      }
      if (getDate(kpiTask.startTime).getTime() < getDate(this.activityInfo.startTime).getTime()) {
        return '任务开始时间不能小于活动开始时间'
      }
      if (!kpiTask.endTime) {
        return '请选择任务结束时间'
      }
      if (getDate(kpiTask.endTime).getTime() > getDate(this.activityInfo.endTime).getTime()) {
        return '任务结束时间不能大于活动结束时间'
      }
      if (getDate(kpiTask.startTime).getTime() > getDate(kpiTask.endTime).getTime()) {
        return '任务结束时间不能小于任务开始时间'
      }
      if (!kpiTask.taskType) {
        return '请选择任务类型'
      }
      let emptyText = ''
      kpiTaskTargetList.find((item, index) => {
        if (!item.targetType) {
          emptyText = `请选择指标${index + 1}`
          return true
        }
        if (this.isPersonal && !item.targetNumber) {
          emptyText = `请填写指标${index + 1}目标值`
          return true
        }
      })
      if (emptyText) {
        return emptyText
      }
      return ''
    },
    async save() {
      if (this.saveDisabled) {
        return
      }
      const task = this.$deepClone(this.form)
      task.startTime = this.formatTime(task.startTime)
      task.endTime = this.formatTime(task.endTime, '23:59:59')
      const targetList = this.isPersonal ? this.$refs.personalMission.getData() : this.$refs.orgMission.getData()
      const params = {
        activityId: this.activityInfo.id,
        userAccountId: this.activityUser.userActivityAccount.id,
        kpiTask: task,
        kpiTaskTargetList: targetList
      }
      console.log(params, 'params')
      const verifyRes = this.verifyData(params)
      if (verifyRes) {
        return this.$Toast(verifyRes)
      }
      const saveApi = task.id ? 'updateKpiTask' : 'addKpiTask'
      this.saveDisabled = true
      const { status, message } = await this.$http('activity/kpi/' + saveApi, params)
      if (!status) {
        message && this.$Toast(message)
        return
      }

      this.$Toast('保存成功！')
      await asyncdDelay(1000)
      uni.navigateBack()
      this.saveDisabled = false
    },
    del() {
      Confirm({
        content: '是否确定删除？',
        confirm: async () => {
          const { status, message } = await this.$http('activity/kpi/deleteKpiTask', {
            kpiTaskId: this.form.id
          })
          if (!status) {
            message && this.$Toast(message)
            return
          }

          this.$Toast('删除成功！')
          await asyncdDelay(1000)
          uni.navigateBack()
        }
      })
    },
    async getDetail() {
      const { status, data, message } = await this.$http('activity/kpi/getKpiConfigById', {
        kpiTaskId: this.query.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.form = Object.assign(this.form, data.task)
      this.$nextTick(() => {
        if (this.isPersonal) {
          this.$refs.personalMission.init(data.targetList)
        } else {
          this.$refs.orgMission.init(data.targetList)
        }
      })
    }
  },
  onLoad(query) {
    this.query = query
    if (query.id) {
      this.getDetail()
    } else {
      this.form.taskType = 'PERSONAL'
    }
  }
}
</script>

<style scoped lang="scss">
.main {
  padding-top: 134rpx;
  min-height: 100vh;
  overflow: hidden;
  background: #f2f3f5;
  .card {
    margin-left: 30rpx;
    margin-right: 30rpx;
    background: #ffffff;
    border-radius: 24rpx;
    padding: 0 30rpx;
    margin-bottom: 24rpx;
  }
  .page-top {
    position: absolute;
    top: 0;
    padding: 0 30rpx;
    width: 100%;
    height: 368rpx;
    background: #ea3e43;
  }

  .mission-info {
    padding-top: 18rpx;
    .cell {
      padding: 20rpx 0;
      border-bottom: 1px solid #d4d4d4;
      display: flex;
      justify-content: space-between;
      align-items: center;
      > span:first-child {
        color: #333333;
        font-weight: bold;
        font-size: 30rpx;
      }
      .cell-content {
        margin-left: 20rpx;
        flex: 1;
        display: flex;
        align-items: center;
        .input {
          flex: 1;
        }
      }
      > div {
        color: #6a6a6a;
      }
    }
    .cell:last-child {
      border-bottom: 0;
    }
  }
  .page-content {
    position: relative;
    margin-top: 70rpx;
  }
}
/deep/.u-input--border {
  border: 0 !important;
}
.footer-button {
  margin: 40rpx 34rpx;
  display: flex;
  justify-content: space-between;
  text-align: center;
  color: #ffffff;
  font-size: 34rpx;
  .button {
    width: 332rpx;
    line-height: 94rpx;
    height: 94rpx;
    border-radius: 16rpx;
  }
  .del-btn {
    background: #ea3e43;
  }
  .save-btn {
    background: #f49712;
  }
  .full-btn {
    flex: 1;
  }
}
</style>
