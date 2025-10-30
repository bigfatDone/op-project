<template>
  <view>
    <sl-collapse title="历史记录" :toggler="false" v-if="cardList.length">
      <template #content>
        <view class="op-p-10 card" v-for="card in cardList" :key="card.id">
          <sl-cell
            v-for="cell in cellList"
            :key="cell.key"
            padding="10rpx 20rpx"
            :title="cell.label"
            :isBlock="cell.textType === 'textarea'"
            :border="false"
          >
            <view class="op-flex op-flex-end" v-if="cell.textType === 'time'">
              {{ formatDate(card.createDt, 'yyyy-MM-dd HH:mm:ss') }}
            </view>
            <view v-else-if="cell.textType === 'textarea'">
              <template v-if="card.moduleList && card.moduleList.length">
                <view class="textarea op-p-20">
                  <view
                    v-for="(module, index) in card.moduleList"
                    :key="index"
                    class="op-p-b-20"
                    :class="{ 'textarea-border': index !== card.moduleList.length - 1 }"
                  >
                    <view>空间{{ index + 1 }}：{{ module.spaceName }}</view>
                    <view>{{ module.remarkContractAudit || '无' }}</view>
                  </view>
                </view>
              </template>
              <template v-else>
                <u-textarea v-model="card.dealRemark" disabled></u-textarea>
              </template>
            </view>
            <view class="op-flex op-flex-end" v-else>{{ card[cell.key] || '' }}</view>
          </sl-cell>
        </view>
      </template>
    </sl-collapse>
  </view>
</template>
<script>
import { formatDate } from '@/utils/tools'
import { isJSON } from '@/utils/tools.js'

export default {
  props: {
    standardTaskCode: {
      type: String,
      default: ''
    },
    orderId: {
      type: String,
      default: ''
    },
    lastOne: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      cellList: [
        { label: '状态', key: 'statusText' },
        { label: '操作人', key: 'assigneeName' },
        { label: '操作时间', key: 'createDt', textType: 'time' },
        { label: '备注', key: 'dealRemark', textType: 'textarea' }
      ],
      cardList: []
    }
  },
  watch: {
    orderId: {
      handler(v) {
        if (!v) {
          return
        }
        this.getHistoryData()
      },
      immediate: true
    },
    standardTaskCode: {
      handler(v) {
        if (!v) {
          return
        }
        this.getHistoryData()
      },
      immediate: true
    }
  },
  methods: {
    // 获取列表数据
    async getHistoryData() {
      if (this.orderId === '' || this.standardTaskCode === '') {
        return
      }
      const params = {
        type: 'orderTask',
        pageNo: 1,
        pageSize: 100,
        orderId: this.orderId,
        standardTaskCode: this.standardTaskCode,
        lastOne: this.lastOne
      }
      const { status, data, message } = await this.$http('todoTask/getTaskList', params, {
        loading: '请求数据中'
      })
      if (!status) {
        uni.showToast({ title: message || '数据获取失败', icon: 'none' })
        return
      }
      if (data.records?.length) {
        data.records.forEach((item) => {
          if (isJSON(item.dealRemark)) {
            item.moduleList = item.dealRemark ? JSON.parse(item.dealRemark) : []
          }
        })
      }
      this.cardList = data.records
    },
    formatDate: formatDate
  }
}
</script>
<style>
page {
  background-color: #f1f3f5;
}
</style>
<style lang="scss" scoped>
.border {
  width: 10rpx;
  height: 36rpx;
  background: #6892fd;
}
.card {
  border-bottom: 1rpx solid #eee;
}
.textarea {
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 10rpx;
  color: #606266;
  height: 140rpx;
  .textarea-border {
    border-bottom: 1rpx solid #eee;
  }
}
</style>
