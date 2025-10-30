<template>
  <view class="op_col_12 record_box" v-if="imgNoCdn">
    <view class="op_col_12 op_flex record_title">
      <view class="op_flex1 title">{{ title }}</view>
      <view class="op_flex right_button" @tap="setIsShow" v-if="buttonIsShow && recordList.length > 2">
        <u-icon :name="listIsShow ? 'arrow-up' : 'arrow-down'" color="#93A4D0" size="40rpx"></u-icon>
      </view>
    </view>
    <ul class="op_col_12 record_ul">
      <li
        class="record_li"
        :class="{ op_col_12: item.columnOptionValue.fillText, op_col_6: !item.columnOptionValue.fillText }"
        v-for="(item, index) in recordListShow"
        :key="index"
      >
        <view class="op_col_12 op_flex">
          <view
            class="op-flex square op-flex-xy-center"
            :class="{ square_active: item.checked, square_normal: !item.checked }"
            @tap="recordClick(index)"
          >
            <view class="square_icon op-flex-xy-center">
              <u-icon name="checkmark" color="#ffffff" size="10"></u-icon>
            </view>
          </view>
          <view
            class="record_text"
            :class="{ op_flex: item.columnOptionValue.fillText, op_flex1: !item.columnOptionValue.fillText }"
            @tap="recordClick(index)"
          >
            {{ item.name }}
          </view>
          <view class="op_flex1 record_input" v-if="item.columnOptionValue.fillText">
            <input
              type="text"
              class="op_flex1"
              :maxlength="100"
              placeholder="请输入描述"
              v-model="item.columnSelectValue"
              @input="inputChange(index)"
            />
          </view>
        </view>
      </li>
    </ul>
  </view>
</template>

<script>
import CommonMixin from '@/pages-measuring/static/mixins/CommonMixin'
export default {
  mixins: [CommonMixin],
  props: {
    title: {
      type: String,
      default: '信息记录'
    },
    // 字段组件（0-单选；1-多选）
    selectColumnType: {
      type: String,
      default: ''
    },
    list: {
      type: Array,
      default() {
        return []
      }
    },
    listKey: {
      type: Number,
      default: 0
    },
    isNewVersion: {
      type: Boolean,
      default: false
    },
    listIsShow: {
      type: Boolean,
      default: false
    },
    buttonIsShow: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      recordList: []
    }
  },
  computed: {
    recordListShow() {
      const len = this.listIsShow || !this.buttonIsShow ? this.recordList.length : 2
      return this.recordList.slice(0, len)
    }
  },
  watch: {
    list: {
      immediate: true,
      deep: true,
      handler() {
        this.recordList = this.list
        this.$forceUpdate()
      }
    }
  },
  mounted() {},
  methods: {
    setIsShow() {
      this.$emit('setIsShow', {
        listKey: this.listKey,
        listIsShow: this.listIsShow,
        isNewVersion: this.isNewVersion
      })
    },
    setListData(list) {
      this.recordList = list
      this.$forceUpdate()
    },
    inputChange(key) {
      this.setColumnSelected(key, 'special', !!this.recordList[key].columnSelectValue)
    },
    // 单选
    async radioChange(key, type = 'normal', specialData = false) {
      this.recordList.forEach((item, index) => {
        item.checked = key === index ? (type === 'normal' ? !item.checked : specialData) : false
        if (type === 'normal' && !item.checked && item?.columnSelectValue) {
          this.$set(item, 'columnSelectValue', '')
        }
      })
    },
    // 多选
    async checkboxChange(key, type = 'normal', specialData = false) {
      this.recordList[key].checked = type === 'normal' ? !this.recordList[key].checked : specialData
    },
    async setColumnSelected(key, type = 'normal', specialData = false) {
      if (this.selectColumnType === '0') {
        await this.radioChange(key, type, specialData)
      } else {
        await this.checkboxChange(key, type, specialData)
      }
      this.$forceUpdate()
      this.$nextTick(async () => {
        // console.log('this.recordList = ', this.recordList)
        this.$emit('setLeftTabChildrenData', {
          listKey: this.listKey,
          recordList: this.recordList,
          isNewVersion: this.isNewVersion
        })
      })
    },
    async recordClick(key, operateType = 'check') {
      // console.log(
      //   'this.recordList[*].columnSelectValue = ',
      //   this.recordList.filter((x) => x.columnSelectValue)
      // )
      await this.buttonClickCollect('sale-tool-select')
      if (this.recordList[key].checked && this.recordList[key].columnSelectValue && operateType === 'check') {
        return uni.showModal({
          title: '温馨提示',
          content: '检测到您有输入文字描述，取消选择会清除文字哦。请确认操作。',
          cancelText: '清除文字',
          confirmText: '保留选择',
          complete: (e) => {
            if (e.cancel) {
              this.recordClick(key, 'clean')
            }
          }
        })
      }
      if (this.recordList[key].checked && this.recordList[key].columnSelectValue && operateType === 'clean') {
        this.recordList[key].columnSelectValue = ''
      }
      this.setColumnSelected(key)
    }
  }
}
</script>
<style lang="scss">
@import '../static/op_flex.scss';

.record_box {
  padding: 0 24rpx;
  .record_title {
    margin-bottom: 20rpx;
    .title {
      font-size: 26rpx;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #333333;
    }
    .right_button {
      padding: 0 0 0 20rpx;
    }
  }
  .record_ul {
    .record_li {
      margin-bottom: 24rpx;
      padding: 2rpx 0;
      .square {
        width: 28rpx;
        height: 28rpx;
        border-radius: 5rpx;
        color: #ffffff;
      }
      .square_icon {
        width: 24rpx;
        height: 24rpx;
      }
      .square_active {
        background: #4378ff;
        // border: 1rpx solid #4378ff;
      }
      .square_normal {
        background: #ffffff;

        .square_icon {
          border: 1rpx solid #979797;
        }
      }
      .record_text {
        font-size: 24rpx;
        font-family: PingFangSC-Regular, PingFang SC;
        font-weight: 400;
        color: #333333;
        padding-left: 10rpx;
        line-height: 28rpx;
      }
      .record_input {
        border-bottom: 1rpx solid #979797;
        margin-left: 10rpx;
        padding-bottom: 10rpx;
        input {
          font-size: 26rpx;
          height: 32rpx;
          min-height: 32rpx;
          line-height: 32rpx;
          font-family: PingFangSC-Regular, PingFang SC;
          font-weight: 400;
          color: #333333;
        }
      }
    }
  }
}
</style>
