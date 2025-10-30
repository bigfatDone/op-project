<script>
import env from '@/utils/env'
import { mapActions, mapGetters } from 'vuex'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'

const MENU_LIST = [
  {
    id: 1,
    title: '客户确认样式配置',
    pageName: 'broker-customer-config-style',
    imgUrl: `${env.ossUrl}/MTDS/broker/images/business-config/confirm.jpg`,
    permission: 'permission-broker-business-config_confirm'
  },
  {
    id: 1,
    title: '报备表单自定义',
    pageName: 'report-defined-config',
    imgUrl: `${env.ossUrl}/MTDS/broker/images/business-config/reporting.jpg`,
    permission: 'permission-broker-business-config_reporting'
  },
  {
    id: 1,
    title: '渠道宣传图配置',
    pageName: 'broker-business-config-agent',
    imgUrl: `${env.ossUrl}/MTDS/broker/images/business-config/agent.jpg`,
    permission: 'permission-broker-business-config_agent'
  },
  {
    id: 3,
    title: '本地介绍',
    pageName: 'broker-business-config-local-introduce',
    imgUrl: `${env.ossUrl}/MTDS/broker/images/business-config/local-introduce.png`,
    permission: 'permission-broker-business-config_local-introduce'
  },
  {
    title: '佣金触发节点关联MTDS任务',
    pageName: '',
    type: 'commission-node',
    imgUrl: `${env.ossUrl}/MTDS/broker/images/business-config/commission-node.jpg`,
    permission: 'permission-broker-business-config_commission-node'
  },
  {
    id: 5,
    title: '禁止重复报备',
    // desc: '若详细地址一样视为重复报备',
    pageName: '',
    type: 'allow-repeat-report',
    imgUrl: `${env.ossUrl}/MTDS/broker/images/business-config/allow-repeat-report.jpg`,
    permission: 'permission-broker-business-config_allow-repeat-report'
  },
  {
    title: '合作中介等级规则配置',
    pageName: 'level-rules-config',
    imgUrl: `${env.ossUrl}/MTDS/broker/images/business-config/level.jpg`,
    permission: 'permission-broker-business-config_level'
  },
  {
    title: '快速预算单价配置',
    pageName: 'quick-budget-config',
    imgUrl: `${env.ossUrl}/MTDS/broker/images/business-config/quick-budget.jpg`,
    permission: 'permission-broker-business-config_quick-budget'
  }
]
export default {
  name: 'BusinessConfigList',
  data() {
    return {
      items: [],
      defaultImage: DEFAULT_NO_DATA_IMAGE,
      mtdsSwitchData: null,
      mtdsSwitch: '0',
      allowRepeatReportSwitchData: null,
      allowRepeatReportSwitch: '0',
      // 子项勾选：禁止重复报备 -> 【手机号】【地址】
      repeatSub: {
        phone: false,
        address: false
      },
      // 用于强制重新渲染复选框组件
      checkboxKey: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'userMenuPermission']),
    // 展开子项面板
    repeatExpanded() {
      return this.allowRepeatReportSwitch === '1'
    },
    // 复选框受控数组
    repeatCheckedArr: {
      get() {
        const rs = []
        if (this.repeatSub.phone) {
          rs.push('phone')
        }
        if (this.repeatSub.address) {
          rs.push('address')
        }
        return rs
      },
      set(val) {
        this.repeatSub.phone = val.includes('phone')
        this.repeatSub.address = val.includes('address')
      }
    }
  },
  watch: {
    // 主开关联动子项
    allowRepeatReportSwitch(val, oldVal) {
      // 只有在用户手动切换开关时才执行联动逻辑，初始化时不执行
      if (oldVal !== undefined) {
        if (val === '1') {
          // 开启默认全选（需求2）
          this.repeatSub.phone = true
          this.repeatSub.address = true
        } else {
          // 关闭清空（需求2-1）
          this.repeatSub.phone = false
          this.repeatSub.address = false
        }
      }
    },
    // 子项都取消 -> 联动关闭主开关（需求2-2）
    repeatSub: {
      deep: true,
      handler(n) {
        if (this.allowRepeatReportSwitch === '1' && !n.phone && !n.address) {
          this.allowRepeatReportSwitch = '0'
        }
      }
    }
  },
  mounted() {
    this.initStart()
    this.$refs.modalRef.init({
      title: '温馨提示',
      confirmText: '确认修改'
    })
  },
  methods: {
    ...mapActions(['checkUserMenuToPost']),
    async initStart() {
      await this.checkUserMenuToPost({
        permission: [
          'permission-broker-business-config_confirm',
          'permission-broker-business-config_reporting',
          'permission-broker-business-config_agent',
          'permission-broker-business-config_local-introduce',
          'permission-broker-business-config_commission-node',
          'permission-broker-business-config_allow-repeat-report',
          'permission-broker-business-config_level',
          'permission-broker-business-config_quick-budget'
        ]
      }) // 其他需要权限限制类似继续添加
      this.initMenuList()
      this.getSwitchList()
      // this.getSwitchData()
    },
    initMenuList() {
      this.items = MENU_LIST.reduce((acc, item) => {
        if (!item.permission) {
          acc.push(item)
        } else if (this.userMenuPermission[item.permission]) {
          acc.push(item)
        }
        return acc
      }, [])
    },
    navigateToPage(name) {
      if (!name) {
        return
      }
      let params = {}
      if (name === 'broker-business-config-agent') {
        params = {
          isPreview: false
        }
      }
      this.$jumpTo({ name, params })
    },
    async getSwitchList() {
      const { status, data, message } = await this.$http('broker/getAllSwitchList', {
        status: 1
      })
      if (!status) {
        this.$Toast(message)
        return
      }
      data?.forEach((item) => {
        if (item.paramCode === 'commission_switch') {
          this.mtdsSwitchData = item
          this.mtdsSwitch = item.paramValue
        }
        if (item.paramCode === 'repeat_report') {
          this.allowRepeatReportSwitchData = item
          this.allowRepeatReportSwitch = item.paramValue

          const phoneParam = item.paramDetail.find((item) => item.paramCode === 'phone')
          const addressParam = item.paramDetail.find((item) => item.paramCode === 'address')

          this.$nextTick(() => {
            const finalCorrectArr = []
            if (phoneParam?.paramValue === '1') {
              finalCorrectArr.push('phone')
            }
            if (addressParam?.paramValue === '1') {
              finalCorrectArr.push('address')
            }
            this.repeatCheckedArr = finalCorrectArr
            this.checkboxKey += 1 // 更新key强制重新渲染组件
            this.$forceUpdate()
          })
        }
      })
    },
    //不在使用该方法，改成通用getSwitchList
    // async getSwitchData() {
    //   const { status, data, message } = await this.$http('broker/getCommissionSwitch', {
    //     type: 'commission_switch',
    //     orgId: this.userInfo?.orgId
    //   })
    //   if (!status) {
    //     this.$Toast(message)
    //     return
    //   }
    //   this.mtdsSwitchData = data
    //   this.mtdsSwitch = data.paramValue
    // },
    commissionSwitchChange(item) {
      this.$refs.modalRef.init({
        show: true,
        confirm: () => this.handleModalConfirm('commission_switch'),
        cancel: this.handleModalCancel
      })
    },
    switchAllowRepeatReportChange(item) {
      this.handleModalConfirm('repeat_report')
    },
    handleRepeatCheckedArrChange() {
      this.$nextTick(() => {
        this.handleModalConfirm('repeat_report')
      })
    },
    async handleModalConfirm(type) {
      let params = {}
      if (type === 'commission_switch') {
        params = {
          id: this.mtdsSwitchData.id,
          tenantId: this.mtdsSwitchData.tenantId,
          type: this.mtdsSwitchData.type,
          status: this.mtdsSwitchData.status,
          paramCode: this.mtdsSwitchData.paramCode,
          paramValue: this.mtdsSwitch
        }
      }
      if (type === 'repeat_report') {
        params = {
          id: this.allowRepeatReportSwitchData?.id,
          tenantId: this.allowRepeatReportSwitchData?.tenantId,
          type: this.allowRepeatReportSwitchData?.type,
          status: this.allowRepeatReportSwitchData?.status,
          paramCode: this.allowRepeatReportSwitchData?.paramCode,
          paramValue: this.allowRepeatReportSwitch,

          // 子项配置一并保存
          paramDetail: [
            {
              type: 'repeat_report',
              status: 1,
              paramCode: 'address',
              paramValue: this.repeatCheckedArr.includes('address') ? '1' : '0'
            },
            {
              type: 'repeat_report',
              status: 0,
              paramCode: 'phone',
              paramValue: this.repeatCheckedArr.includes('phone') ? '1' : '0'
            }
          ]
        }
      }
      const { status, message } = await this.$http('broker/saveCommissionSwitch', params)
      if (!status) {
        this.$Toast(message)
        this.handleModalCancel()
        return
      }
      this.$Toast('修改成功！')
      // this.getSwitchData()
      this.getSwitchList()
    },
    handleModalCancel() {
      this.mtdsSwitch = this.mtdsSwitch === '1' ? '0' : '1'
    }
  }
}
</script>

<template>
  <view class="list">
    <!-- <view class="list-item" v-for="(item, index) in items" :key="index" @click="navigateToPage(item.pageName)">
      <image class="image" mode="aspectFill" :src="item.imgUrl || defaultImage" />
      <view class="title">
        {{ item.title }}
      </view>
    </view> -->
    <view v-for="(item, index) in items" :key="index">
      <view
        class="menu-content-item op-flex-row op-flex-between op-p-lg op-m-b-lg"
        @click="navigateToPage(item.pageName)"
        :class="item.type === 'allow-repeat-report' && repeatExpanded ? 'allow-repeat-report' : ''"
      >
        <view class="op-flex-row">
          <view class="menu-img op-flex op-flex-xy-center">
            <img class="img" :src="item.imgUrl || defaultImage" />
          </view>
          <view class="memu-title op-p-l-lg op-p-t-10">
            <view class="memu-title-text">{{ item.title }}</view>
            <view class="memu-title-text-desc" v-if="item.desc">
              {{ item.desc }}
            </view>
          </view>
        </view>
        <view class="memu-arrow op-flex-xy-center">
          <u-icon v-if="item.pageName" name="arrow-right" color="#CECECE" size="24rpx"></u-icon>
          <u-switch
            v-else-if="item.type === 'allow-repeat-report'"
            v-model="allowRepeatReportSwitch"
            activeValue="1"
            inactiveValue="0"
            @change="switchAllowRepeatReportChange(item)"
            size="24"
            inactiveColor="#eee"
          ></u-switch>
          <u-switch
            v-if="item.type === 'commission-node'"
            v-model="mtdsSwitch"
            activeValue="1"
            inactiveValue="0"
            @change="commissionSwitchChange(item)"
            size="24"
            inactiveColor="#eee"
          ></u-switch>
        </view>
      </view>
      <!-- 禁止重复报备：子项配置 -->
      <view v-if="item.type === 'allow-repeat-report' && repeatExpanded" class="repeat-sub-config">
        <u-checkbox-group v-model="repeatCheckedArr" placement="column" @change="handleRepeatCheckedArrChange" :key="checkboxKey">
          <view class="repeat-sub-item">
            <u-checkbox name="phone" label="手机号"></u-checkbox>
            <view class="op-font-24 op-color-999">若报备客户手机号一致视为重复报备，开启后重复报备不可提交</view>
          </view>
          <view class="repeat-sub-item">
            <u-checkbox name="address" label="地址"></u-checkbox>
            <view class="op-font-24 op-color-999">若报备详细地址一致视为重复报备，开启后重复报备不可提交</view>
          </view>
        </u-checkbox-group>
      </view>
    </view>
    <sl-modal ref="modalRef" @confirm="handleModalConfirm('commission_switch')" @cancle="handleModalCancel">
      <view slot="content">
        <view class="op-m-b-lg">当前修改开关为：【{{ mtdsSwitch === '1' ? '开' : '关' }}】</view>
        <view class="op-m-b-lg op-font-28" :class="{ 'text-bold': mtdsSwitch === '1' }">
          调整开关【开】后 ，商场中介之后报备客户则按照校验MTDS任务的方式执行佣金任务触发；
        </view>
        <view class="op-m-b-lg op-font-28" :class="{ 'text-bold': mtdsSwitch === '0' }">
          调整开关【关】后，商场中介之后报备客户不按照MTDS任务的方式执行佣金任务触发，需手动完成佣金任务；
        </view>
        <view class="op-m-t-60 op-font-24 op-text-center">
          当前开关在报备一刻记录在报备客户数据上，
          <br />
          后续修改对已经报备客户的触发方式不影响。
        </view>
      </view>
    </sl-modal>
  </view>
</template>

<style scoped lang="scss">
.list {
  padding: 24rpx;
}
.list {
  &-item {
    width: calc(100% / 2 - 14rpx);
    height: 412rpx;
    display: flex;
    flex-direction: column;
    border-radius: 16rpx;
    background-color: #ffffff;
    overflow: hidden;
    image {
      width: 340rpx;
      height: 319rpx;
    }
    .title {
      height: 93rpx;
      line-height: 93rpx;
      padding: 0 12rpx;
      font-weight: 500;
      font-size: 32rpx;
      color: #333333;
      background-color: #ffffff;
    }
  }
  .menu-content-item {
    background: #ffffff;
    border-radius: 8rpx;
    .menu-img {
      width: 100rpx;
      height: 100rpx;
      border-radius: 8rpx;
      position: relative;
      .img {
        width: 100rpx;
        height: 100rpx;
        border-radius: 8rpx;
      }
    }
    .memu-title-text {
      font-weight: 600;
      font-size: 28rpx;
      color: #333333;
    }
    .memu-title-text-desc {
      font-size: 24rpx;
      color: #999999;
      margin-top: 10rpx;
    }
  }
}

// 禁止重复报备子项配置样式
.repeat-sub-config {
  background: #f8f9fa;
  border-radius: 8rpx;
  padding: 24rpx;

  .repeat-sub-item {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8rpx;
    margin-bottom: 24rpx;

    &:last-child {
      margin-bottom: 0;
    }
  }
}

.text-bold {
  font-weight: bold;
}
.allow-repeat-report {
  margin-bottom: 0px !important;
}
</style>
