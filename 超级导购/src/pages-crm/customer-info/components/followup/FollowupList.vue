<template>
  <view>
    <sl-scroll-page
      ref="slScrollPageRef"
      :loading="loading"
      :list="dataList"
      :total="total"
      @reachBottom="reachBottom"
      :topHeight="500"
      emptyText="暂无动态"
      nomore-text=" "
    >
      <template #content>
        <view class="progress-wrapper">
          <view v-for="(item, index) in dataList" :key="index" class="progress-item" @click="showDetail(item)">
            <view class="status-line" :class="{ 'hide-line': index === dataList.length - 1 }"></view>
            <view class="circle"></view>
            <view class="info">
              <view class="title-time">
                <text class="title" :class="[`type_${item.followupMethod}`]">{{ item.followupMethodName }}</text>
                <text class="time">{{ item.followupDt | formatDate }}</text>
              </view>
              <view class="subtitle">{{ item.desc }}</view>
            </view>
          </view>
          <view class="btn-wrapper">
            <button class="add-progress-btn" @click="addProgress">添加跟进</button>
          </view>
        </view>
      </template>
    </sl-scroll-page>
  </view>
</template>
<script>
import { categoryAsObject, modelHouseTypeAsObject } from './constant'
import { Toast } from '@/utils/dialog'

export default {
  name: 'FollowupList',
  filters: {
    formatDate: function (value) {
      if (!value) {
        return ''
      }
      return uni.$u.timeFormat(value, 'yyyy-mm-dd')
    }
  },
  props: {
    serviceId: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      dataList: [],
      popupVisible: false,
      isLoading: false,
      loading: '',
      pageInfo: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0
    }
  },
  mounted() {
    // this.fetchDynamicFollowUpData()
  },
  methods: {
    async fetchDynamicFollowUpData() {
      if (!this.serviceId) {
        return Toast('数据异常，请稍后再试试～')
      }
      this.isLoading = true
      this.loading = 'loading'
      const { status, data } = await this.$http('customer/updatesFollowupSelectPage', {
        serviceId: this.serviceId,
        ...this.pageInfo
      }).finally(() => {
        this.isLoading = false
        this.loading = ''
      })
      if (status) {
        this.total = data.total
        const _records =
          data.records.map((_) => {
            _['desc'] = this.setDesc(_)
            return _
          }) || []
        if (data.current === 1) {
          this.dataList = _records
        } else {
          this.dataList.push(..._records)
        }
        // 列表更新后，滚动到顶部
        this.$nextTick(() => {
          this.$refs.slScrollPageRef.scrollToTop()
        })
      }
    },
    getCategoryName(item) {
      return (
        (item.category &&
          typeof item.category === 'string' &&
          item.category
            .split(',')
            .map((key) => categoryAsObject[key])
            .join('、')) ||
        '暂无'
      )
    },
    setDesc(item) {
      if (item.followupMethod === 1) {
        return `${item.completed ? '布局沟通，' : ''}${this.getCategoryName(item)}品类，预算:${item.amount || '0.00'}元`
      } else if (item.followupMethod === 2) {
        return '销售陪量，完成空间测量'
      } else if (item.followupMethod === 3) {
        return `参观${modelHouseTypeAsObject[`key_${item.modelHouseType}`]}`
      } else if (item.followupMethod === 4) {
        return '已添加客户微信'
      } else if (item.followupMethod === 5) {
        return `${item.completed ? '方案预演' : ''}${item.abSolution ? '，AB方案' : ''}${
          !item.completed && !item.abSolution ? '方案确认' : ''
        }`
      } else if (item.followupMethod === 6) {
        return '复尺'
      } else if (item.followupMethod === 7) {
        return `${this.getCategoryName(item)}品类，收款:${item.amount || '0.00'}元`
      } else if (item.followupMethod === 8) {
        return `${this.getCategoryName(item)}品类，退定:${item.amount || '0.00'}元`
      } else if (item.followupMethod === 9) {
        return '安装完工'
      } else if (item.followupMethod === 10) {
        return '入户家访'
      } else {
        return ''
      }
    },
    showDetail(item) {
      uni.$emit('FOLLOW_UP_FORM_POPUP', item)
    },
    addProgress() {
      // 先注销已有的事件监听
      uni.$off('REFRESH_FOLLOWUP_DATA')
      // 打开弹窗
      uni.$emit('FOLLOW_UP_FORM_POPUP')
      // 刷新动态跟进数据
      uni.$on('REFRESH_FOLLOWUP_DATA', () => {
        this.fetchDynamicFollowUpData()
      })
    },
    reachBottom() {
      if (!this.isLoading && this.total > this.dataList.length) {
        this.pageInfo.pageNo++
        this.fetchDynamicFollowUpData()
      }
    }
  }
}
</script>
<style lang="scss" scoped>
$progressTypes: (
  // 展厅参观
  type_1: #059669,
  // 上门量尺
  type_2: #72ba53,
  // 样板房参观
  type_3: #ca8a04,
  // 加微信
  type_4: #16a34a,
  // 方案确认
  type_5: #ea580c,
  // 复尺
  type_6: #9333ea,
  // 收款
  type_7: #2563eb,
  // 退定
  type_8: #dc2626,
  // 安装完工
  type_9: rgba(255, 119, 28, 0.25),
  // 入户家访
  type_10: rgb(24, 144, 255)
);

.progress-wrapper {
  @each $type, $color in $progressTypes {
    .#{$type} {
      color: $color;
      background-color: rgba($color, 0.1); // 背景色设置为颜色的10%透明度
    }
  }
}

.progress-wrapper {
  padding: 20rpx;
}
.progress-item {
  display: flex;
  position: relative;
  margin-bottom: 30rpx;
  border: 1rpx solid #e4e4e4;
  background-color: #ffffff;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
  padding: 24rpx 24rpx 24rpx 0;
}
.status-line {
  position: absolute;
  left: 18rpx;
  top: 50rpx;
  width: 2rpx;
  height: calc(100% - 50rpx);
  background-color: #e4e4e4;
  z-index: -1;
}
.hide-line {
  display: none;
}
.circle {
  width: 28rpx;
  height: 28rpx;
  background-color: #3b82f6;
  border-radius: 50%;
  margin-right: 20rpx;
  position: relative;
  margin-top: 6rpx;
  margin-left: -10rpx;
  &:before {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 28rpx;
    height: 28rpx;
    background-color: transparent;
    border: 14rpx solid #ffffff;
    border-radius: 50%;
    z-index: 1;
  }
  &:after {
    content: '';
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 40rpx;
    height: 40rpx;
    background-color: transparent;
    border: 4rpx solid #3b82f6;
    border-radius: 50%;
    z-index: 2;
  }
}
.info {
  flex: 1;
}
.title-time {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14rpx;
}
.title {
  font-size: 24rpx;
  font-weight: normal;
  padding: 8rpx 24rpx;
  border-radius: 6rpx;
}
.time {
  font-size: 24rpx;
  color: #9ca3af;
}
.subtitle {
  font-size: 24rpx;
  color: #333333;
  margin-top: 4rpx;
}
.btn-wrapper {
  display: flex;
  width: 100%;
  .add-progress-btn {
    width: 30%;
    padding: 6rpx 20rpx;
    background-color: #007aff;
    color: #ffffff;
    text-align: center;
    border-radius: 10rpx;
    font-size: 28rpx;
    margin-top: 20rpx;
    margin-left: auto;
    margin-right: 0;
  }
}
</style>
