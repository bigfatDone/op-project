<template>
  <sl-collapse v-if="returnRecord.length" title="回退记录" toggler>
    <template #content>
      <view v-for="item in returnRecord" :key="item.id" class="return-record">
        <view v-for="module in item.moduleList" :key="module.moduleCode" class="module-list">
          <view class="module">
            <view class="module-title">{{ module.module }}：</view>
            <view class="module-space">{{ module.spaceNameArray.join('、') }}</view>
          </view>
          <view class="module-remark">{{ module.remark }}</view>
          <view>
            <sl-recorder v-model="module.voiceAttachments" :multiple="true" text-color="#4378ff" disabled />
          </view>
        </view>
        <!-- <view class="space-string" v-html="item.dealRemark"></view> -->
        <sl-cell title="操作人" :content="item.lastUpdator" />
        <sl-cell title="操作时间" :content="item.operateTime" />
      </view>
    </template>
  </sl-collapse>
</template>

<script>
import { formatDate } from '@/utils/tools'
export default {
  props: {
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
      returnRecord: []
    }
  },
  watch: {
    orderId() {
      this.getInspectInfo()
    }
  },
  mounted() {
    this.getInspectInfo()
  },
  methods: {
    async getTaskList() {
      if (!this.orderId) {
        return
      }
      const { status, data } = await this.$http('todoTask/getTaskList', {
        // standardTaskCode: this.standardTaskCode,
        orderId: this.orderId,
        type: 'orderTask',
        status: 'return',
        lastOne: true,
        standardTaskCode: 't_fanganjiancha',
        pageSize: 50
      })

      if (status) {
        this.returnRecord = data.records.map((item) => {
          // const moduleList = item.dealRemark ? JSON.parse(item.dealRemark) : []
          return {
            ...item,
            // moduleList: moduleList.filter(({ spaceNameArray }) => spaceNameArray && spaceNameArray.length),
            operateTime: formatDate(item.actCompleteDt, 'yyyy-MM-dd HH:mm:ss')
          }
        })
      }
    },
    async getInspectInfo() {
      if (!this.orderId) {
        return
      }
      const { status, data } = await this.$http('todoTask/orderConfirmDetail', {
        orderId: this.orderId,
        confirmType: 't_fanganjiancha',
        standardNodeCode: 'n_fangansheji'
      })

      if (status && data) {
        if (data?.propose === '不合理') {
          const returnRecord = [data]
          this.returnRecord = returnRecord.map((item) => {
            // const moduleList = item.dealRemark ? JSON.parse(item.dealRemark) : []
            return {
              ...item,
              moduleList: item.confirmSpaceList.filter(({ spaceNameArray }) => spaceNameArray && spaceNameArray.length),
              operateTime: formatDate(item.lastUpdateDt, 'yyyy-MM-dd HH:mm:ss')
            }
          })
        }
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.return-record {
  font-size: 26rpx;
  color: #333;

  .module-list {
    margin: 0 24rpx;
    padding: 24rpx 0;
    border-bottom: 1rpx solid #eee;
  }

  .module {
    display: flex;
    margin-bottom: 24rpx;
  }
}

.space-string {
  padding: 0 24rpx;
  line-height: 2;
}
</style>
