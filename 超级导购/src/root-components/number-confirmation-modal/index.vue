<template>
  <view>
    <!--  Start -->
    <u-modal :show="showModel" title="客户号码确认" @confirm="handleConfirm" showCancelButton @cancel="close()">
      <view class="op-p-b-20">
        <view class="op-p-y-20 op-flex-1 op-flex-column op-flex-x-center">
          <radio-group @change="openTabChange">
            <view class="op-flex op-flex-center op-flex-column" style="padding: 5rpx 180rpx">
              <view style="padding: 10rpx 5rpx">
                <radio :value="0" :checked="showRadioModule === 0" color="#F58E18" style="transform: scale(0.9)">客户真实号码</radio>
              </view>
              <view style="padding: 10rpx 5rpx">
                <radio :value="1" :checked="showRadioModule === 1" color="#F58E18" style="transform: scale(0.9)">暂不校验</radio>
              </view>
            </view>
          </radio-group>
        </view>
        <view v-if="showRadioModule === 0" class="op-flex op-flex-column" style="padding: 32rpx; margin-bottom: 10rpx; font-size: 28rpx">
          <text style="color: #fa3534">温馨提示：</text>
          <text>一旦选择此选项，系统将推送合同金额、交期等信息给客户确认后才能下单，请确保此客户号码为与欧派直签合同的真实客户</text>
        </view>
        <view v-if="showRadioModule === 1" class="" style="padding: 22rpx; margin-bottom: 10rpx; font-size: 28rpx">
          <view>
            <text style="font-weight: 600">不校验原因:</text>
          </view>
          <view>
            <u-radio-group placement="column" @change="openReasonChange">
              <view v-for="(item, index) in noneConfirmReasonList" :key="index" class="op-bg-fff op-flex-items-center op-p-y-base">
                <u-radio :label="item.label" :value="item.value" :name="item.value" activeColor="#3D7FFF"></u-radio>
              </view>
            </u-radio-group>
          </view>
        </view>
      </view>
    </u-modal>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'

export default {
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
    },
    contractConfirmStatus: {
      type: String,
      default: ''
    },
    needConfirmAndIsConfirm: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      showModel: false,
      dataList: [],
      showRadioModule: 0,
      noInvaildreason: '', //不校验原因
      noneConfirmReasonList: [] //不校验原因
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
      const dictTypeList = ['ROOT_MTDS_contract_tel_none_confirm_reason']
      const resData = await this.selectDictMapByCon({
        dictTypeList,
        restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
      })
      this.noneConfirmReasonList = resData['ROOT_MTDS_contract_tel_none_confirm_reason']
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
      this.$emit('close')
    },
    show(query) {
      this.getMtdsDics()
      this.showRadioModule = query?.checkedTab ? query.checkedTab : 0
      this.showModel = true
      this.$emit('show')
    },
    // 选择确认
    async handleConfirm() {
      if (this.showRadioModule === 1 && !this.noInvaildreason) {
        this.$Toast(`请选择不校验原因`)
        return
      }
      const params = {
        showRadioModule: this.showRadioModule,
        noInvaildreason: this.noInvaildreason
      }
      this.$emit('confirm', params)
      this.close()
    },

    // 取消
    handleCancel() {
      this.close()
    },
    openTabChange(value) {
      this.showRadioModule = parseInt(value.detail.value)
    },
    openReasonChange(value) {
      this.noInvaildreason = value
    }
  }
}
</script>

<style lang="scss" scoped></style>
