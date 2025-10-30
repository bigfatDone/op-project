<template>
  <view class="op-assign-designer">
    <sl-card title="服务单列表">
      <view class="cell-group" slot="content">
        <view
          class="cell op-flex-y-center op-flex-between"
          v-for="(item, index) in serviceOrderList"
          :key="index"
          @click="orderClick(item)"
        >
          <view class="label">{{ item.brandName }}{{ item.categoryName }}服务单</view>
          <view class="content">
            <u-icon v-if="item.checked" name="checkmark-circle-fill" color="#4378ff" size="28"></u-icon>
          </view>
        </view>
      </view>
    </sl-card>

    <sl-card title="分配设计师">
      <view class="cell-group" slot="content">
        <view class="cell op-flex-y-center op-flex-between">
          <view class="label op_required">选择设计师</view>
          <view class="content">
            <text class="value">{{ params.designer || '未选择' }}</text>
            <span class="select-btn" @tap="selectDesigner">选择</span>
          </view>
        </view>
        <view class="cell op-flex-y-center op-flex-between">
          <view class="label op_required">预约量尺时间</view>
          <view class="content">
            <text class="value">{{ params.bookMeasureDt ? formatDate(params.bookMeasureDt, 'yyyy-MM-dd HH:mm') : '未选择' }}</text>
            <span class="select-btn" @tap="selectDesignerTimeShow = true">选择</span>
          </view>
        </view>
      </view>
    </sl-card>
    <u-datetime-picker
      :show="selectDesignerTimeShow"
      v-model="params.bookMeasureDt"
      @cancel="selectDesignerTimeShow = false"
      @confirm="selectDesignerTimeShow = false"
      :minDate="startTime"
      :maxDate="endTime"
      mode="datetime"
    ></u-datetime-picker>
    <div class="op-m-t-lg op-p-lg bottom-btn-safe-padding-bottom" style="height: 88rpx"></div>
    <view class="btn-panel bottom-btn-safe-padding-bottom op-bg-fff op-flex op-p-lg">
      <div class="btn" @click="checkShopWorkflow">提交</div>
    </view>
  </view>
</template>
<script>
// import formattingTime from '@/plugins/lib/filters/formattingTime'
import { Confirm } from '@/utils/dialog'
import { showLoading, hideLoading } from '@/utils/loading'
import { formatDate } from '@/utils/tools'

export default {
  data() {
    return {
      isLoadEnd: 0,
      isSubmitNow: false,
      query: {},
      startTime: new Date(new Date().getFullYear() - 1, 0, 1, 0, 0, 0, 0).getTime(),
      endTime: new Date(new Date().getFullYear() + 2, 0, 0, 0, 0, 0, 0).getTime(),
      params: {
        bookMeasureDt: new Date().getTime(),
        orderIds: [], // 服务单ID
        designer: '', // 设计师名称
        designerId: '' // 设计师id
      },
      serviceOrderList: [], // 当前服务号下所有服务单列表
      selectDesignerTimeShow: false,
      customerCO: {}
    }
  },
  methods: {
    formatDate,
    // 获取服务号下服务单列表
    async getServiceNoList() {
      const { status, data } = await this.$http('customer/assignInfoByService', {
        customerId: this.query.customerId
      })
      if (status) {
        let list = data?.unAssignedOrders
        this.customerCO = data?.customerCO
        list = list.filter((x) => !x.designerId) || []
        !list.length && this.$Toast('当前服务号没有可分配的设计师')
        this.serviceOrderList = list.map((x) => ({ ...x, checked: true }))
      }
      this.isLoadEnd = 1
    },
    orderClick(item) {
      // console.log('orderClick', item)
      item.checked = !item.checked
    },
    // 跳转到人员选择页面
    selectDesigner() {
      const params = {
        // positionType: 'designer',
        callBack: 'CHOOSE_MEMBER_CALLBACK',
        title: '选择设计师',
        multiple: ''
      }
      this.$jumpTo({ name: 'choose-member', params })
    },
    // 检查门店流程
    async checkShopWorkflow() {
      if (!this.params.designerId) {
        return this.$Toast('请选择设计师')
      }
      showLoading()
      const { status, message } = await this.$http(
        'customer/checkShopWorkflow',
        {
          workflowOrderType: this.query.workflowOrderType || '',
          orderIds: this.serviceOrderList.filter((x) => x.checked).map((x) => x.id),
          isConfrimOppein: true,
          designerId: this.params.designerId
        },
        {
          hasToast: false
        }
      )
      if (status) {
        this.submit()
      } else {
        hideLoading()
        Confirm({
          title: '温馨提示',
          content: message,
          confirm: () => {
            showLoading()
            this.submit()
          }
        })
      }
    },

    // 保存
    async submit() {
      const regex = new RegExp("[`~!@#$^&*()=|{}':;',\\[\\].<>/?~！@#￥……&*（）——|{}【】‘；：”“'。，、？]")
      if (regex.test(this.customerCO.name)) {
        this.$Toast('客户姓名含有特殊字符，需修改正确后才能分配')
        return
      }

      if (this.isSubmitNow) {
        return
      }
      if (!this.params.designerId) {
        return this.$Toast('请选择设计师')
      }
      if (!this.params.bookMeasureDt) {
        return this.$Toast('请选择预约量尺时间')
      }
      this.isSubmitNow = true
      const orderIds = this.serviceOrderList.filter((x) => x.checked).map((x) => x.id)
      const params = this.$u.deepClone(this.params)
      params.orderIds = orderIds
      params.workflowOrderType = this.query.workflowOrderType || ''
      const { status, data, message } = await this.$http('customer/submitDesigner', params)
      if (status) {
        uni.$emit('refreshCustomer', { tabIndex: 0 }) // 刷新主包的客户列表
        uni.$emit('ASSIGN_DESIGNER_SUCCESS')
        // if (data?.imGroupOpenDialog && data?.imGroupId) {
        //   uni.showModal({
        //     title: '温馨提示',
        //     content: '已为您创建与客户的IM聊天群组，是否立即查看？',
        //     success: (res) => {
        //       if (res.confirm) {
        //         // 打开im小程序
        //         const token = getOauth2AccessToken()
        //         uni.navigateToMiniProgram({
        //           appId: OP_DESIGNHOME_MP_APPID,
        //           path: `pages/index/index?imType=group&imId=${data.imGroupId}&token=${token}`,
        //           extraData: { ...data, token },
        //           envVersion: env.envVersion,
        //           success(res) {
        //             console.log('success', res)
        //             if (res.errMsg === 'openMiniProgram:ok') {
        //               // 打开成功
        //             } else {
        //               // 打开失败
        //               this.$back()
        //             }
        //           },
        //           fail(res) {
        //             console.log('fail', res)
        //           }
        //         })
        //       }
        //       if (res.cancel) {
        //         this.$back()
        //       }
        //     }
        //   })
        // } else
        if (!data?.imGroupId && data?.imErrorMessage) {
          this.$Toast(data.imErrorMessage)
        } else {
          this.$Toast('设计师分配成功', () => {
            this.$back()
          })
        }
      } else {
        this.$Toast(message || '设计师分配失败')
      }
      this.isSubmitNow = false
      hideLoading()
    }
  },
  onLoad(query) {
    this.query = query
    this.getServiceNoList()

    // 监听选择导购回调
    uni.$on('CHOOSE_MEMBER_CALLBACK', (data) => {
      // console.log('CHOOSE_MEMBER_CALLBACK', data)
      this.params.designer = data[0].name
      this.params.designerId = data[0].id
    })
  },
  onUnLoad() {
    uni.$off('CHOOSE_MEMBER_CALLBACK')
  }
}
</script>
<style lang="scss" scoped>
.cell-group {
  .cell {
    position: relative;
    height: 100rpx;
    padding: 0 24rpx;
    font-size: 28rpx;
    & + .cell::after {
      content: '';
      display: block;
      position: absolute;
      left: 24rpx;
      right: 0;
      top: 0;
      height: 1px;
      background-color: #eee;
    }

    .select-btn {
      width: 60rpx;
      margin-left: 10rpx;
      font-size: 28rpx;
      color: #4378ff;
    }
  }
}
.btn-panel {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  .btn {
    height: 88rpx;
    line-height: 88rpx;
    border-radius: 44rpx;
    background: #4378ff;
    color: #fff;
    text-align: center;
    flex: 1;

    font-family: PingFangSC-SNaNrpxibold;
    font-weight: 600;
    font-size: 32rpx;
    &.disabled {
      opacity: 0.5;
    }
  }
}
</style>
