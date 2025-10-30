<template>
  <view class="pages-crm__commercial-measuring">
    <view class="steps">
      <view class="steps-item" v-for="(item, index) in stepsList" :key="index">
        <view class="steps-item-icon" :class="index <= stepsCurrent ? 'active' : ''">
          <sl-icon :name="item.icon" size="20" :color="index <= stepsCurrent ? '#fff' : '#888DB7'"></sl-icon>
        </view>
        <view class="steps-item-title" :style="{ color: index <= stepsCurrent ? '#6086E7' : '#9296B3' }">{{ item.title }}</view>
        <view class="steps-item-line-left" :class="index <= stepsCurrent ? 'line-active' : ''" v-if="index > 0"></view>
        <view class="steps-item-line-right" :class="index < stepsCurrent ? 'line-active' : ''" v-if="index < 3"></view>
      </view>
    </view>
    <view class="op-p-lg">
      <NodeSignIn ref="NodeSignIn" v-if="stepsCurrent === 0" @biClick="biClick" @handle="handleNode"></NodeSignIn>
      <NodeCommunication
        ref="NodeCommunication"
        :serviceId="params.serviceId"
        v-else-if="stepsCurrent === 1"
        @biClick="biClick"
        @order="handleOrder"
        @handle="handleNode"
      ></NodeCommunication>
      <NodeSpace ref="NodeSpace" v-else-if="stepsCurrent === 2" @biClick="biClick" @handle="handleNode"></NodeSpace>
      <NodeAppointment ref="NodeAppointment" v-else-if="stepsCurrent === 3" @biClick="biClick" @handle="handleNode"></NodeAppointment>
    </view>
  </view>
</template>

<script>
import NodeSignIn from './components/node-sign-in'
import NodeCommunication from './components/node-communication'
import NodeAppointment from './components/node-appointment'
import NodeSpace from './components/node-space'
import { btnCollector } from '@/utils/tools'
export default {
  components: { NodeSignIn, NodeCommunication, NodeAppointment, NodeSpace },
  data() {
    return {
      stepsCurrent: 0,
      stepsList: [
        {
          title: '量尺签到',
          icon: 'liangchiqiandao',
          component: 'NodeSignIn',
          node: 'measure_sign'
        },
        {
          title: '量尺沟通',
          icon: 'liangchigoutong',
          component: 'NodeCommunication',
          node: 'measure_communication'
        },
        {
          title: '量尺登记',
          icon: 'liangchidengji',
          component: 'NodeSpace',
          node: 'measure_registration'
        },
        {
          title: '预约进店',
          icon: 'yuyuejindian',
          component: 'NodeAppointment',
          node: 'measure_arrive'
        }
      ],
      serviceId: '',
      params: {
        id: '',
        serviceId: '',
        orderIdList: [],
        node: 'measure_sign', //measure_sign:量尺签到measure_communication:量尺沟通measure_registration:量尺登记measure_arrive:预约进店
        content: '',
        submit: false
      },
      nodeContent: {
        measure_sign: {},
        measure_communication: {},
        measure_registration: {},
        measure_arrive: {}
      },
      taskIds: [],
      onUnloadSave: true
    }
  },
  methods: {
    biClick(type) {
      btnCollector(`sale-tool-page-chugui-dianshang-${type}`)
    },
    handleOrder(e) {
      this.params.orderIdList = e
    },
    async handleNode(node, type, content) {
      uni.showLoading({ title: '正在保存...', mask: true })
      if (type === 'submit') {
        this.params.submit = true
        const res = await this.saveNode(node, content)
        if (res) {
          this.$Toast('提交成功')
          this.onUnloadSave = false
          this.$jumpTo({
            type: 'redirectTo',
            name: 'commercial-todo-task',
            params: { taskIds: this.taskIds.join(',') }
          })
        }
      }
      if (type === 'next') {
        const res = await this.saveNode(node, content)
        if (res) {
          this.stepsCurrent++
          this.loadComponent()
        }
      }
      if (type === 'save') {
        await this.saveNode(node, content)
        this.$Toast('保存成功')
      }
      if (type === 'prev') {
        const res = await this.saveNode(node, content)
        if (res) {
          this.stepsCurrent--
          this.loadComponent()
        }
      }
      setTimeout(() => {
        uni.hideLoading()
      }, 2000)
    },
    loadComponent() {
      const component = this.stepsList[this.stepsCurrent]['component']
      this.$nextTick(() => {
        this.$refs[component].initData(this.nodeContent)
      })
    },
    async saveNode(node, content) {
      this.params.node = node
      if (this.nodeContent[node]) {
        this.params.id = this.nodeContent[node]['id']
      } else {
        this.params.id = ''
      }
      this.nodeContent[node]['content'] = content
      this.params.content = JSON.stringify(content)
      return new Promise(async (resolve) => {
        const params = JSON.parse(JSON.stringify(this.params))
        const { status, data, message } = await this.$http('customer/saveMeasure', params)
        if (!status) {
          this.$Toast(message || '数据获取失败')
          // 只有到了第4步的保存和提交才有可能返回带已提交的信息，后端说不好搞，直接匹配文字
          if (message.indexOf('已提交') > -1) {
            setTimeout(() => {
              this.$jumpTo({
                name: 'commercial-todo-task',
                params: { from: 'measure', taskIds: this.taskIds.join(',') }
              })
            }, 1500)
          }
          resolve(false)
          return
        }
        if (data) {
          this.nodeContent[node]['id'] = data
          resolve(true)
        }
      })
    },
    async getDraft() {
      uni.showLoading({ title: '努力加载中...', mask: true })
      const params = {
        serviceId: this.params.serviceId
      }
      const { status, data, message } = await this.$http('customer/getMeasureDraft', params)
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      // 根据measureList的长度定位到哪个节点
      if (data.measureList && data.measureList.length) {
        const sort = {
          measure_sign: 1,
          measure_communication: 2,
          measure_registration: 3,
          measure_arrive: 4
        }
        const draft = data.measureList
          .map((item) => {
            item.sort = sort[item.node]
            return item
          })
          .sort((a, b) => {
            return a.sort - b.sort
          })
        if (data.measureList.length === 1) {
          this.stepsCurrent = 1
        } else {
          this.stepsCurrent = data.measureList.length - 1
        }
        draft.forEach((item) => {
          this.nodeContent[item.node] = { content: JSON.parse(item.content), id: item.id }
        })
        this.loadComponent()
      }
      uni.hideLoading()
    },
    async getOrderMeasureRelationList() {
      const { status, data, message } = await this.$http('customer/getOrderMeasureRelationList', { serviceId: this.params.serviceId })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      const taskIds = []
      this.params.orderIdList = (data || [])
        .filter((item) => {
          return item.selected
        })
        .map((item) => {
          taskIds.push(item.instanceTaskId)
          return item.orderId
        })
      this.taskIds = taskIds
    }
  },
  async onLoad(query) {
    this.params.serviceId = query?.serviceId
    uni.$on('getTaskIds', (ids) => {
      this.taskIds = ids
    })
    if (query?.handle) {
      // 覆盖 数据回填到各个组件，节点定位到第一个
      if (query.handle === 'cover') {
        const measureDraftList = uni.getStorageSync('measureDraftList')
        measureDraftList.forEach((item) => {
          this.nodeContent[item.node] = {
            content: JSON.parse(item.content),
            id: ''
          }
        })
        this.loadComponent()
      } else if (query.handle === 'reset') {
        // 重新编辑 数据清空 节点定位到第一个 不需要拿草稿数据，暂时留着以后可能会修改用
      }
    } else {
      // 获取草稿
      await this.getDraft()
    }
    // 因为节点3，4没有选择服务单的操作，所以初始化的时候需要获取节点2已选的服务单提取出id保存任务的时候和写入缓存留给给提交任务的时候用
    this.stepsCurrent > 1 && (await this.getOrderMeasureRelationList())
  },
  onUnload() {
    if (this.onUnloadSave && this.stepsCurrent > 0) {
      const component = this.stepsList[this.stepsCurrent]['component']
      this.$refs[component].footHandle('save', false)
    }
  }
}
</script>

<style lang="scss" scoped>
.pages-crm__commercial-measuring {
  .steps {
    padding: 20rpx 48rpx;
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: space-around;
    .steps-item {
      overflow: auto;
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      position: relative;
      .steps-item-icon {
        display: inline-block;
        padding: 8px;
        background: #fff;
        border: 4rpx solid #e5ecff;
        border-radius: 100%;
        position: relative;
        z-index: 2;
      }
      .active {
        background: #6e97ff;
        border: 4rpx solid #6e97ff;
      }
      .steps-item-title {
        margin-top: 5px;
        font-size: 30rpx;
        font-weight: 400;
      }
      .steps-item-line-left {
        position: absolute;
        left: 0;
        top: 21px;
        z-index: 1;
        margin-top: -5px;
        height: 5px;
        width: 50%;
        background: #e5ecff;
      }
      .steps-item-line-right {
        position: absolute;
        left: 50%;
        top: 21px;
        z-index: 1;
        margin-top: -5px;
        height: 5px;
        width: 50%;
        background: #e5ecff;
      }
      .line-active {
        background: #6e97ff;
      }
    }
  }
}
</style>
