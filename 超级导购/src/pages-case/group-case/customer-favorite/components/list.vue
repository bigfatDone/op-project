<template>
  <div class="op-bg-fff op-m-b-lg">
    <u-checkbox-group placement="column" v-model="checkedData">
      <div v-for="(item, index) in mergeList" :key="index" class="op-p-lg op-flex-y-center u-border-bottom">
        <div v-if="!disabled" class="op-m-r-base op-m-l-10" @click="toggleItem(item)">
          <view style="width: 50rpx; margin: 0">
            <!-- <view>{{ checkedData.includes(item.date) }}</view> -->
            <view class="customer-favorite-item-checkbox op-flex-xy-center" :class="{ active: checkedData.includes(item.date) }">
              <u-icon v-if="checkedData.includes(item.date)" name="checkbox-mark" color="#FFFFFF"></u-icon>
            </view>
          </view>
        </div>
        <div style="display: flex; flex-direction: row" @click="caseDetail(item)">
          <div class="op-m-r-base">
            <sl-image width="160rpx" height="120rpx" :lazyLoad="false" :radius="5" :src="item.image"></sl-image>
          </div>
          <div class="op-flex-1 op-color-333 op-font-base op-p-r-10">
            <view class="case_title">{{ item.title }}</view>
            <view class="op-m-t-20 case_date">{{ item.date ? $u.timeFormat(item.date, 'yyyy-mm-dd hh:MM:ss') : '' }}</view>
          </div>
        </div>
      </div>
    </u-checkbox-group>
  </div>
</template>
<script>
export default {
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    value: {
      type: Array,
      default: () => []
    },
    options: {
      type: Object,
      default: () => ({})
    },
    list: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      shareType: {
        case: '集团案例',
        localcase: '本地案例',
        material: '素材库'
      },
      currentCheckedList: [], // 选中的数据
      mergeList: [],
      checkedData: []
    }
  },
  watch: {
    list: {
      immediate: true,
      handler(v) {
        this.mergeList = this.list.map((x) => ({
          ...x,
          checked: this.checkedData.includes(x.date)
        }))
      }
    },
    value(v) {
      this.checkedData = v.map((x) => x.date)
    }
  },
  // mounted() {
  //   this.checkedData = this.value.map((x) => x.date)
  // },
  methods: {
    caseDetail(item) {
      switch (item.shareType) {
        case 'case':
          this.$jumpTo({
            name: 'case-info',
            params: { ...this.options, caseId: item.id || item.caseId, businessType: item.businessType, biType: 'group-case' }
          })
          break
        default:
      }
    },
    toggleItem(item) {
      const index = this.checkedData.findIndex((date) => item.date === date)
      if (this.checkedData.includes(item.date)) {
        this.checkedData.splice(index, 1)
        this.currentCheckedList = this.value.filter((x) => this.checkedData.includes(x.date))
      } else {
        this.checkedData.push(item.date)
        this.currentCheckedList = this.value
        this.currentCheckedList.push(item)
      }

      this.$emit('input', this.currentCheckedList)
    }
  }
}
</script>
<style lang="scss" scoped>
.customer-favorite-item-checkbox {
  width: 36rpx;
  height: 36rpx;
  background-color: transparent;
  border: 1px solid #c8c9cc;
  border-radius: 50%;
  &.active {
    background-color: #4367ff;
    border-color: #4367ff;
  }
}
.case_title {
  font-size: 30rpx;
  color: #333333;
  font-weight: 400;
  white-space: normal;
  word-break: break-all;
}
.case_date {
  color: #666666;
  font-size: 24rpx;
  font-weight: 400;
}
.detail_btn {
  color: #1677ff;
}
</style>
