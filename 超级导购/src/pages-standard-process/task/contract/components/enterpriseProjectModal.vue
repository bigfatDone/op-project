<template>
  <view>
    <!-- 装企报备 Start -->
    <u-modal :show="showModel" title="提示" @confirm="handleConfirm" showCancelButton @cancel="close()">
      <view class="op-p-b-20">
        <view style="padding: 15rpx; margin-bottom: 10rpx">
          <u-alert
            type="warning"
            fontSize="22rpx"
            description="说明：当前服务单属于欧派营销第一事业部/欧派营销第二事业部/欧派营销第三事业部/欧铂尼木门事业线，且服务号渠道来源为企业合作，必须关联该事业线的装企报备项目才可办理合同签订"
          ></u-alert>
        </view>
        <sl-cell title="关联项目(装企报备)" titleWidth="300" bgColor="#F5F5F5" :border="false">
          <text class="form-value op-m-r-20" v-text="enterpriseProjectName || '未选择'"></text>
          <text class="select-btn" style="color: #2979ff" @tap="selectEnterpriseProject">选择</text>
          <u-icon name="arrow-right" color="#888888" size="28rpx" style="margin-left: 10rpx"></u-icon>
        </sl-cell>
      </view>
    </u-modal>

    <!-- 这里的处理逻辑比较绕 组件一为选择装企报备项目 组件一选择的项目公司名称作为筛选条件展示组件二
    我有跟产品聊过 把第一个选择的交互改成搜索选择公司名称 但没采纳 so... -->
    <EnterpriseProjectTable type="search" ref="enterpriseProjectTableSearchRef" @confirm="onCheckedConfirm"></EnterpriseProjectTable>
    <EnterpriseProjectTable type="select" ref="enterpriseProjectTableSelectRef" @confirm="onSelectConfirm"></EnterpriseProjectTable>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'

import EnterpriseProjectTable from './enterpriseProjectTable.vue'

export default {
  name: 'EnterpriseProjectModal',
  components: { EnterpriseProjectTable },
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
      dataList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 已选择的项目名称
    enterpriseProjectName() {
      const projectList = (this.dataList || []).reduce((prev, next) => {
        prev.push(next.businessName)
        return prev
      }, [])
      return [...new Set(projectList)].join(',')
    }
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
    show() {
      this.showModel = true
      this.$emit('show')
    },
    // 取消
    handleCancel() {
      this.close()
      // this.$emit('cancel')
    },
    // 选择装企项目确定 数据更新到服务单
    async handleConfirm() {
      try {
        if (!this.dataList.length) {
          this.$Toast('请选择关联项目(装企报备)')
          return
        }
        const { status, message } = await this.$http('todoTask/addServiceRelation', {
          serviceId: this.orderSimpleInfo.serviceId,
          businessType: 'report_project_decreate',
          relationBusinessList: this.dataList.map((item) => {
            return {
              businessId: item.businessId,
              businessName: item.businessName,
              extendField: item.extendField || ''
            }
          })
        })
        if (!status) {
          this.$Toast(message || '关联项目(装企报备)出错')
          return
        }
        this.close()
        this.$emit('confirm')
      } catch (error) {
        console.error('关联项目(装企报备)出错', error)
      }
    },
    // 选择装企报备关联项目
    selectEnterpriseProject() {
      this.$refs.enterpriseProjectTableSearchRef && this.$refs.enterpriseProjectTableSearchRef.show()
    },
    // 选择装企项目进行筛选的回调
    onCheckedConfirm(val) {
      this.$refs.enterpriseProjectTableSelectRef &&
        this.$refs.enterpriseProjectTableSelectRef.show({
          decorateCompanyName: val
        })
    },
    // 选择装企项目确认的回调
    onSelectConfirm(val) {
      this.$refs.enterpriseProjectTableSearchRef && this.$refs.enterpriseProjectTableSearchRef.close()
      this.dataList = val
    }
  }
}
</script>

<style lang="scss" scoped></style>
