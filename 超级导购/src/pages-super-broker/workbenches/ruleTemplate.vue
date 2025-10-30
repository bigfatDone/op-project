<template>
  <view class="rule-template op-height-100vh op-flex-column">
    <rule-template-switch-type v-model="currentTemplateType" @change="onTemplateChange" v-if="!hasSelectRule" />
    <u-tabs
      :list="tabList"
      keyName="label"
      :current="currentTab"
      @change="onTabChange"
      :scrollable="false"
      :inactiveStyle="{ fontSize: '27rpx', fontWeight: 500, color: '#333333' }"
      :activeStyle="{ fontSize: '28rpx', fontWeight: 500, color: '#4378FF' }"
      lineColor="#4378FF"
      itemStyle="height: 80rpx;"
    ></u-tabs>
    <!-- 搜索 -->
    <view class="search-box">
      <sl-search
        @onSearch="getDataList(1)"
        @onClear="getDataList(1)"
        placeholder="请输入模板名称"
        v-model="params.name"
        clearabled
        bgColor="#fff"
        padding="16rpx 24rpx 16rpx"
      ></sl-search>
    </view>
    <view class="page-content op-flex-1">
      <scroll-view class="scroll-content op-flex-1 safe-padding-bottom" scroll-y @scrolltolower="reachBottom">
        <template v-if="dataList.length">
          <view
            class="template-list-item"
            :class="{ 'op-flex': hasSelectRule, 'op-flex-y-center': hasSelectRule }"
            v-for="(item, index) in dataList"
            :key="index"
            @click="handleSelect(item)"
          >
            <!-- 选择模式，显示选择框 -->
            <view class="rule-checkbox op-flex-xy-center op-m-r-lg" :class="{ active: selectData.id === item.id }" v-if="hasSelectRule">
              <u-icon v-if="selectData.id === item.id" name="checkbox-mark" color="#FFFFFF"></u-icon>
            </view>
            <view class="template-data op-flex-1">
              <view class="template-name op-nowrap">{{ item.name || item.templateName }}</view>
              <view class="op-flex op-flex-between op-p-t-20">
                <view class="template-text op-nowrap">创建人：{{ item.creator }}</view>
                <view class="template-text">创建时间：{{ formatDate(item.createTime, 'yyyy-MM-dd HH:mm') || '暂无' }}</view>
              </view>
              <view class="op-flex op-flex-between" style="margin-top: 12rpx">
                <view class="template-text op-nowrap">更新人：{{ item.updater }}</view>
                <view class="template-text">更新时间：{{ formatDate(item.updateTime, 'yyyy-MM-dd HH:mm') || '暂无' }}</view>
              </view>
            </view>
            <!-- 选择模式，隐藏按钮 -->
            <view class="op-flex-xy-center op-flex-between op-m-t-30" v-if="!hasSelectRule">
              <view class="template-button" @click.stop="handleInfo(item, 'detail')">查看详情</view>
              <view class="template-button" @click.stop="handleInfo(item, 'edit')">编辑佣金规则</view>
              <view class="template-button delete" @click.stop="handleDelete(item)">删除</view>
            </view>
          </view>
        </template>

        <view class="op-p-y-lg">
          <u-loadmore
            v-if="loadingStatus === 'loading' || (loadingStatus !== 'loading' && dataList.length)"
            :status="loadingStatus"
            loading-text="努力加载中"
            loadmore-text="轻轻上拉"
            nomore-text="我是有底线的"
            bgColor="transparent"
          />
          <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
        </view>
      </scroll-view>
    </view>
    <view class="op-p-lg">
      <view class="create-template-btn" @click="handleSelectConfirm()" v-if="hasSelectRule">确认</view>
      <view class="create-template-btn" @click="handleInfo(null, 'create')" v-else>创建佣金模板</view>
    </view>
  </view>
</template>

<script>
import { formatDate, asyncdDelay } from '@/utils/tools'
import { Confirm } from '@/utils/dialog'
import { channelModeList } from '../static'
import RuleTemplateSwitchType from '@/pages-super-broker/components/RuleTemplateSwitchType.vue'

export default {
  components: { RuleTemplateSwitchType },
  data() {
    return {
      // 是否正在加载
      loading: false,
      // 加载状态 loading loadmore nomore
      loadingStatus: 'loading',
      // 是否选择
      hasSelectRule: false,
      // 选择的数据
      selectData: {},
      dataList: [],
      total: 0,
      params: {
        name: '',
        pageNo: 1,
        pageSize: 10,
        orderDescs: [{ col: 'update_time', desc: true }],
        share: false
      },
      currentTab: 0,
      tabList: channelModeList,
      currentTemplateType: 0
    }
  },
  methods: {
    formatDate,
    onTabChange({ index }) {
      this.currentTab = index
      this.getDataList(1)
    },
    async getDataList(pageNo = 1) {
      if (this.loading) {
        return
      }
      pageNo === 1 && (this.dataList = [])
      this.params.pageNo = pageNo
      this.params.channelMode = channelModeList[this.currentTab].value
      const params = { ...this.params }
      this.loading = true
      this.loadingStatus = 'loading'
      if (this.currentTemplateType === 1) {
        params.templateName = this.params.name
        delete params.name
      }
      const { status, data, message } = await this.$http(
        `broker/${this.currentTemplateType === 0 ? 'getCommissionTempPage' : 'commissionAssociationTempPage'}`,
        params
      )
      this.loading = false
      if (!status) {
        this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
        this.$Toast(message || '合作列表获取失败')
        return
      }
      const list = data?.records || []
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data?.total || 0
      this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // 下拉刷新
    pullDownRefresh() {
      this.resetParams()
      this.getDataList()
    },
    resetParams() {
      this.params.pageNo = 1
      this.total = 0
      this.dataList = []
    },
    // 创建、编辑、详情
    handleInfo(item, type = 'detail') {
      const titleMap = {
        create: '创建佣金模板',
        detail: '佣金规则详情',
        edit: '编辑佣金规则'
      }
      this.$jumpTo({
        name: this.currentTemplateType === 0 ? 'broker-rule-template-info' : 'broker-enterprise-rule-template-info',
        params: {
          currentTemplateType: this.currentTemplateType || '',
          templateId: item?.id || '',
          type,
          title: titleMap[type],
          channelMode: type === 'create' ? channelModeList[this.currentTab].value : ''
        }
      })
    },
    async handleDelete(item) {
      Confirm({
        title: '温馨提示',
        content: `是否确认删除【${item.name || item.templateName}】？请谨慎操作。`,
        confirm: async () => {
          const api = this.currentTemplateType === 0 ? 'broker/deleteCommissionTemp' : 'broker/commissionAssociationTempDelete'
          const { status, message } = await this.$http(api, {
            id: item.id
          })
          if (!status) {
            this.$Toast(message || '操作失败')
            return
          }
          this.$Toast('删除成功！')
          await asyncdDelay(500)
          this.getDataList()
        }
      })
    },

    // 取消合作
    async handleCancelCooperation(params) {
      const { status, message } = await this.$http('broker/cancelCooperation', params)
      if (!status) {
        this.$Toast(message || '操作失败')
        return
      }
      this.$Toast('取消成功！')
      await asyncdDelay(500)
      this.getDataList()
    },
    // 选择佣金模板
    async handleSelect(item) {
      if (!this.hasSelectRule) {
        return
      }
      const { status, data, message } = await this.$http('broker/getCommissionTempInfo', {
        id: item.id
      })
      if (!status) {
        return this.$Toast(message || '模板详情获取异常')
      }
      const _detailList = data?.detailList || []
      if (!_detailList.length) {
        return this.$Toast('模板规则数据异常')
      }

      const list = _detailList.sort((a, b) => a.sort - b.sort)
      const settlementList = list?.map((item) => {
        return {
          id: item.id,
          settleNodeName: item.settleNodeName,
          settleNode: item.settleNode,
          settleType: item.settleType,
          settleTypeName: item.settleTypeName,
          settleValue: item.settleValue,
          sort: item.sort,
          giftAttachmentList: item.giftAttachmentList || [],
          isStage: item.isStage,
          stageConfigList: item.stageConfigList || [],
          description: item.description || ''
        }
      })
      this.selectData = {
        ...item,
        detailList: settlementList
      }
    },
    // 确认选择佣金模板
    handleSelectConfirm() {
      uni.$emit('selectRule', this.selectData)
      this.$back()
    },
    // 切换模版所属类型
    onTemplateChange(value) {
      this.currentTemplateType = value
      this.getDataList()
    }
  },
  async onLoad(query) {
    this.hasSelectRule = query?.hasSelectRule || false
    if (query?.channelMode) {
      this.currentTab = channelModeList.findIndex((item) => item.value === Number(query.channelMode))
    }
    this.loading = false
    this.resetParams()
    await this.getDataList()
    uni.$on('refreshCommissionTempList', () => {
      this.getDataList()
    })
  },
  onUnload() {
    uni.$off('refreshCommissionTempList')
  }
}
</script>

<style lang="scss" scoped>
.rule-template {
  .page-content {
    height: 0;
  }
  .scroll-content {
    height: 100%;
    padding-left: 24rpx;
    padding-right: 24rpx;
    box-sizing: border-box;
    color: #666;
    background: #f1f3f5;
    .template-list-item {
      border-radius: 16rpx;
      background: #ffffff;
      overflow: hidden;
      position: relative;
      padding: 24rpx;
      margin-top: 24rpx;
      &:first-child {
        margin-top: 0;
      }
      .template-data {
        .template-name {
          width: 80%;
          height: 50rpx;
          line-height: 50rpx;
          font-weight: 600;
          font-size: 36rpx;
          color: #333333;
        }
        .template-text {
          font-weight: 400;
          font-size: 24rpx;
          color: #666666;
        }
      }
      .template-button {
        font-size: 26rpx;
        font-weight: 400;
        width: calc(100% / 3 - 16rpx);
        height: 64rpx;
        color: #4367ff;
        text-align: center;
        line-height: 64rpx;
        border: 1rpx solid #e5f0fd;
        background-color: #f6faff;
        border-radius: 32rpx;
        &.delete {
          color: #96a7b5;
        }
      }
    }
  }
  .create-template-btn {
    width: 100%;
    height: 80rpx;
    line-height: 80rpx;
    border-radius: 80rpx;
    background: #4367ff;
    color: #fff;
    font-size: 28rpx;
    font-weight: 400;
    text-align: center;
  }
  .rule-checkbox {
    width: 36rpx;
    height: 36rpx;
    background-color: transparent;
    border: 1px solid #c8c9cc;
    border-radius: 100%;
    &.active {
      background-color: #4367ff;
      border-color: #4367ff;
    }
  }
}
</style>
