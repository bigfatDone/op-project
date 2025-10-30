<template>
  <view class="main op-p-lg">
    <scroll-view scroll-y class="scroll-view">
      <view class="card op-m-b-lg">
        <sl-cell title="历史申请记录" :border="false" titleSize="30rpx" titleWeight="600" padding="28rpx">
          <view class="op-flex op-flex-end" @click="jumpToHistory()">
            <text class="op-color-333 op-m-r-10 viewBtn">查看</text>
            <u-icon name="arrow-right" size="24rpx" color="#444444"></u-icon>
          </view>
        </sl-cell>
      </view>
      <view class="card op-m-b-lg">
        <sl-cell
          title="客户基本信息"
          :border="false"
          titleWidth="220rpx"
          titleSize="34rpx"
          titleWeight="600"
          padding="36rpx 24rpx 24rpx 24rpx"
        ></sl-cell>
        <sl-cell title="服务号" :border="true" titleSize="30rpx" borderIndent="0 24rpx">
          <view class="size1 op-flex op-flex-end">
            <text class="op-color-333">
              {{ serviceNoInfo.serviceNo || '-' }}
            </text>
          </view>
        </sl-cell>
        <sl-cell title="客户姓名" :border="true" titleSize="30rpx" borderIndent="0 24rpx">
          <view class="size1 op-flex op-flex-end">
            <text class="op-color-333">
              {{ serviceNoInfo.name || '-' }}
            </text>
          </view>
        </sl-cell>
        <sl-cell title="客户电话" :border="true" titleSize="30rpx" borderIndent="0 24rpx">
          <view class="size1 op-flex op-flex-end">
            <text class="op-color-333">
              {{ serviceNoInfo.tel || '-' }}
            </text>
          </view>
        </sl-cell>
        <sl-cell title="品牌品类" titleSize="30rpx" :border="false" padding="24rpx">
          <view class="size1 op-flex op-flex-end">
            <text class="op-color-333">
              {{ brandCategory || '-' }}
            </text>
          </view>
        </sl-cell>
      </view>
      <view class="card op-m-b-lg">
        <sl-cell title="关联国补登记" :border="false" titleSize="30rpx" titleWeight="600">
          <view class="op-flex op-flex-end" @click="jumpToRelation()">
            <u-button
              text="添加"
              color="#4378FF"
              :customStyle="{
                width: '132rpx',
                height: '64rpx',
                fontSize: '30rpx',
                borderRadius: '32rpx'
              }"
            ></u-button>
          </view>
        </sl-cell>
        <div class="relation-panel" :class="registerList.length ? 'op-p-b-lg' : ''">
          <div
            class="relation-item op-m-x-lg"
            :class="index < registerList.length - 1 ? 'op-m-b-lg' : ''"
            v-for="(item, index) in registerList"
            :key="index"
          >
            <sl-cell title="流水号" :border="true" titleSize="28rpx" borderIndent="0 30rpx" padding="24rpx 30rpx" contentBgColor="#FAFBFF">
              <view class="size2 op-flex op-flex-end">
                <text class="op-color-333">{{ item.no || '-' }}</text>
              </view>
            </sl-cell>
            <sl-cell title="服务号" :border="true" titleSize="28rpx" borderIndent="0 30rpx" padding="24rpx 30rpx" contentBgColor="#FAFBFF">
              <view class="size2 op-flex op-flex-end">
                <text class="op-color-333">{{ item.serviceNo || '' }}</text>
              </view>
            </sl-cell>
            <sl-cell title="客户" :border="true" titleSize="28rpx" borderIndent="0 30rpx" padding="24rpx 30rpx" contentBgColor="#FAFBFF">
              <view class="size2 op-flex op-flex-end">
                <text class="op-color-333">{{ item.customerName || '-' }}</text>
              </view>
            </sl-cell>
            <sl-cell title="手机号" :border="true" titleSize="28rpx" borderIndent="0 30rpx" padding="24rpx 30rpx" contentBgColor="#FAFBFF">
              <view class="size2 op-flex op-flex-end">
                <text class="op-color-333">{{ item.customerTel || '-' }}</text>
              </view>
            </sl-cell>
            <sl-cell
              title="金额合计"
              :border="true"
              titleSize="28rpx"
              borderIndent="0 30rpxx"
              padding="24rpx 30rpx"
              contentBgColor="#FAFBFF"
            >
              <view class="size2 op-flex op-flex-end">
                <text style="color: #ff853f">¥ {{ item.totalAmount || '-' }}</text>
              </view>
            </sl-cell>
            <sl-cell
              title="登记状态"
              :border="true"
              titleSize="28rpx"
              borderIndent="0 30rpx"
              padding="24rpx 30rpx"
              contentBgColor="#FAFBFF"
            >
              <view class="size2 op-flex op-flex-end">
                <text class="op-color-333">{{ getDictNameByValue('ROOT_MTDS_subsidy_order_status', item.status) }}</text>
              </view>
            </sl-cell>
            <sl-cell
              title="合同状态"
              :border="true"
              titleSize="28rpx"
              borderIndent="0 30rpx"
              padding="24rpx 30rpx"
              contentBgColor="#FAFBFF"
            >
              <view class="size2 op-flex op-flex-end">
                <text class="op-color-333">{{ getDictNameByValue('ROOT_MTDS_econtract_sign_status', item.econtractSignStatus) }}</text>
              </view>
            </sl-cell>
            <sl-cell
              title="国补活动"
              :border="true"
              titleSize="28rpx"
              borderIndent="0 30rpx"
              padding="24rpx 30rpx"
              contentBgColor="#FAFBFF"
            >
              <view class="size2 op-flex op-flex-end">
                <text class="op-color-333">{{ item.activityName || '-' }}</text>
              </view>
            </sl-cell>
            <view class="op-flex op-flex-center op-p-y-lg trash" @click="deleteOperation(index)">
              <u-icon name="trash" size="40rpx" color="#4378FF"></u-icon>
              删除
            </view>
          </div>
        </div>
      </view>
      <view v-if="registerList.length > 1" class="op-p-l-lg">
        <u--text text="注：关联多条国补记录提交以后，会生成多条审核记录。" color="red" size="14"></u--text>
      </view>
    </scroll-view>
    <div class="footer-wrap op-p-y-lg">
      <u-button
        text="确认提交"
        :customStyle="{
          height: '88rpx',
          fontSize: '32rpx',
          borderRadius: '44rpx',
          color: '#ffffff',
          margin: '0 24rpx 24rpx',
          fontWeight: 600,
          backgroundColor: '#4378ff'
        }"
        @click="submit"
      ></u-button>
    </div>
  </view>
</template>

<script>
import { mapActions, mapGetters } from 'vuex'
import { Confirm, Toast } from '@/utils/dialog'

export default {
  data() {
    return {
      // 是否正在加载
      loading: false,
      serviceId: '',
      serviceNoInfo: null,
      brandCategory: '',
      params: {
        serviceId: ''
      },
      registerList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'getDictNameByValue'])
  },

  methods: {
    ...mapActions(['selectDictMapByCon']),
    async getServiceInfo() {
      if (!this.serviceId) {
        Toast('获取客户信息异常')
        return Toast('获取服务号信息异常')
      }
      const { status, data, message } = await this.$http('customer/selectCustomerService', {
        telEncrypt: false,
        serviceId: this.serviceId
      })
      if (!status) {
        return Toast(message || '获取客户信息异常')
      }
      this.serviceNoInfo = data || null
    },
    // 获取服务单列表
    async getServiceOrderList() {
      if (!this.serviceId) {
        return
      }
      const { status, data, message } = await this.$http('customer/serviceOrderList', {
        serviceId: this.serviceId,
        searchType: 'orderService'
      })
      if (!status) {
        return Toast(message || '获取信息异常')
      }
      this.brandCategory = data
        .map(({ brandName, categoryName }) => `${brandName}${categoryName}`)
        .filter(Boolean)
        .join('/')
    },

    async jumpToHistory() {
      this.$jumpTo({
        name: 'historyApplyRecords',
        params: { customerId: this.customerId }
      })
    },

    async jumpToRelation() {
      this.$jumpTo({
        name: 'chooseNational',
        params: {
          customerId: this.customerId,
          isMultiple: 'yes',
          checkedIds: this.registerList.map(({ id }) => id).join(','),
          activityId: this.registerList.length ? this.registerList[0].activityId : ''
        }
      })
    },

    deleteOperation(index) {
      Confirm({
        content: `是否删除该国补登记记录？`,
        showCancel: true,
        confirm: () => {
          this.registerList.splice(index, 1)
        },
        cancel: () => {
          return
        }
      })
    },
    async submit() {
      if (!this.registerList.length) {
        return Toast('请添加国补登记')
      }
      const { status, message } = await this.$http(
        'stateSubsidy/subsidyApplySave',
        {
          customerId: this.customerId,
          subsidyOrderIdList: this.registerList.map(({ id }) => id).filter(Boolean)
        },
        { hasToast: false }
      )
      if (status) {
        this.$Toast('申请提交成功，请耐心等待审核')
        setTimeout(() => {
          uni.navigateBack()
        }, 800)
      } else {
        Toast(message || '申请提交失败')
      }
    },

    async initStart() {
      await this.getServiceInfo()
      await this.getServiceOrderList()
    }
  },

  async onLoad(query) {
    // 批量获取字典
    await this.selectDictMapByCon({
      /**
       * ROOT_MTDS_subsidy_order_status: MTDS字典-国补-登记状态
       * ROOT_MTDS_econtract_sign_status: MTDS字典-电子合同-签约进度
       */
      dictTypeList: ['ROOT_MTDS_subsidy_order_status', 'ROOT_MTDS_econtract_sign_status']
    })
    this.serviceId = query.serviceId
    this.customerId = query?.customerId || ''
    this.params.serviceId = this.serviceId
    uni.showLoading()
    this.initStart()
      .then(() => {
        uni.hideLoading()
      })
      .catch(() => {
        uni.hideLoading()
      })

    // 监听选择导购回调
    uni.$on('CHOOSE-NATIONAL-CALLBACK', (data) => {
      console.log('CHOOSE-NATIONAL-CALLBACK', data)
      this.registerList = data
    })
  },
  onUnLoad() {
    uni.$off('CHOOSE-NATIONAL-CALLBACK')
  }
}
</script>

<style scoped lang="scss">
.main {
  background: #f5f5f5;
  height: 100vh;
  box-sizing: border-box;
  .scroll-view {
    height: calc(100vh - 200rpx);
  }
}
.card {
  border-radius: 16rpx;
  background: #ffffff;
}
.title {
  font-size: 15px;
  font-weight: 400;
  color: #333;
}
.footer-wrap {
  background-color: #ffffff;
  width: 100%;
  position: fixed;
  bottom: 0;
  left: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 20;
}
.size1,
.size2 {
  font-family: PingFangSC-Regular;
  font-weight: 400;
  color: #333333;
}
.size1 {
  font-size: 30rpx;
}
.size2 {
  font-size: 28rpx;
}
.relation-panel {
  .relation-item {
    border-radius: 16rpx;
    background: #fafbff;
    border: 1rpx solid #d4d4d4;
    .trash {
      cursor: pointer;
      color: #4378ff;
      font-size: 30rpx;
      margin: 0 auto;
    }
  }
}
.viewBtn {
  font-weight: 400;
  font-size: 30rpx;
}
</style>
