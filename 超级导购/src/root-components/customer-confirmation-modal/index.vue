<template>
  <view>
    <!--  Start -->
    <u-modal
      :show="showModel"
      title="温馨提示"
      showCancelButton
      :confirmText="contractSignCount === 3 ? '修改标签' : '转发给客户确认'"
      :cancelText="contractSignCount === 3 ? '修改号码' : '取消'"
      @cancel="handleClose(contractSignCount === 3 ? 'updateNumber' : 'cancel')"
      @confirm="handleConfirm(contractSignCount === 3 ? 'updateLabel' : 'forward')"
    >
      <view class="op-p-b-20">
        <view v-if="contractSignCount === 0">
          <view class="op-flex op-flex-column" style="padding: 40rpx; font-size: 28rpx">
            <text style="color: #fa3534">注意：客户确认后，合同签订仍不会自动完成，仍需手动提交</text>
          </view>
        </view>
        <view v-if="contractSignCount === 1 || contractSignCount === 2">
          <view class="op-flex op-flex-column" style="padding: 40rpx; font-size: 28rpx">
            <text style="color: #fa3534">该客户已发起合同确认/已签订同品牌品类合同共{{ contractSignCount }}次，请选择重复签订合同标签</text>
          </view>
          <view>
            <radio-group @change="repeatLabelChange" v-model="contractSignRepeatReason">
              <view class="op-flex-center" style="padding: 10rpx 40rpx; display: flex; flex-wrap: wrap">
                <view style="padding: 10rpx 5rpx; width: 220rpx" v-for="(item, index) in signRepeatReasonList" :key="index">
                  <radio :value="item.value" color="#F58E18" style="transform: scale(0.9)">
                    {{ item.label }}
                  </radio>
                </view>
              </view>
            </radio-group>
          </view>
          <view class="op-flex op-flex-row" style="padding: 20rpx 40rpx" v-if="contractSignRepeatReason === 'other'">
            <text>备注：</text>
            <view style="flex: 1">
              <u-textarea v-model="contractSignRepeatRemark" height="100" style="overflow-y: scroll" />
            </view>
          </view>
        </view>
        <view v-if="contractSignCount === 3">
          <view class="op-flex op-flex-column" style="padding: 40rpx; font-size: 28rpx">
            <text style="color: #fa3534">
              该客户已签订同品牌品类合同超过3次，若该号码不属于客户真实号码，请点击修改客户电话后再发起合同确认
            </text>
          </view>
        </view>
      </view>
    </u-modal>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'

export default {
  name: 'CustomerConfirmationModal',
  props: {
    orderSimpleInfo: {
      type: Object,
      default: () => {
        return {}
      }
    },
    relationBusinessList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      showModel: false,
      dataList: [],
      showRadioModule: 3,
      repeatLabel: '', //重复签订合同标签
      contractSignRepeatRemark: '', //备注
      contractSignRepeatReason: '', //合同签订标签
      signRepeatReasonList: [], //合同签订标签
      contractSignCount: 0 //合同签订次数
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  watch: {
    relationBusinessList: {
      immediate: true,
      handler() {
        this.dataList = this.$deepClone(this.relationBusinessList)
      }
    }
  },
  created() {
    this.dataList = this.$deepClone(this.relationBusinessList)
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    async getMtdsDics() {
      const dictTypeList = ['ROOT_MTDS_contract_sign_repeat_reason']
      const resData = await this.selectDictMapByCon({
        dictTypeList,
        restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
      })
      this.signRepeatReasonList = resData['ROOT_MTDS_contract_sign_repeat_reason']
    },
    onRefresh() {
      this.getDataList()
    },
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    close() {
      this.showModel = false
    },
    show(data) {
      this.contractSignCount = data?.contractSignCount
      this.showModel = true
      this.getMtdsDics()
      this.$emit('show')
    },
    // 选择确认
    async handleConfirm(value) {
      if ([1, 2].includes(this.contractSignCount)) {
        if (!this.contractSignRepeatReason) {
          this.$Toast(`请选择签订合同标签！`)
          return
        }
        if (this.contractSignRepeatReason && this.contractSignRepeatReason === 'other' && !this.contractSignRepeatRemark) {
          this.$Toast(`请输入备注`)
          return
        }
      }
      const params = {
        contractSignRepeatReason: this.contractSignRepeatReason,
        contractSignRepeatRemark: this.contractSignRepeatRemark,
        btnType: value
      }
      this.close()
      this.$emit('confirm', params)
    },

    // 取消
    handleClose(value) {
      this.close()
      this.$emit('close', value)
    },

    /* 重复签订合同标签选择 */
    repeatLabelChange(value) {
      this.contractSignRepeatReason = value.detail.value
    }
  }
}
</script>

<style lang="scss" scoped></style>
