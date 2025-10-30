<template>
  <!-- 项目信息 -->
  <scroll-view scroll-y class="op-height-100 op-p-y-sm">
    <u-loadmore v-if="loading" status="loading" loading-text="努力加载中" bgColor="transparent" />
    <view v-else class="card-panel op-p-x-lg op-p-y-sm">
      <div class="content-panel">
        <template v-for="(cell, index) in cellList">
          <view v-if="cell.type === 'file'" :key="index" class="cell">
            <view class="op-m-r-lg op-nowrap">{{ cell.label }}</view>
            <view class="content">
              <sl-upload
                v-model="projectInfo[cell.key]"
                accept="all"
                :width="294 / 4"
                :height="294 / 4"
                :deletable="false"
                isPrivate
                :disabled="true"
                listType="text"
              ></sl-upload>
            </view>
          </view>
          <view v-else :key="index" class="cell op-flex-between op-flex-y-center">
            <view class="op-m-r-lg op-nowrap">{{ cell.label }}</view>
            <view class="content op-flex-1">
              <view>{{ formatEmpty(projectInfo[cell.key]) }}{{ formatEmpty(cell.unit) }}</view>
            </view>
          </view>
        </template>
      </div>
    </view>
  </scroll-view>
</template>
<script>
import { isUndefined, isNull } from '@/utils/tools'

export default {
  data() {
    return {
      projectInfo: {},
      loading: false,
      cellList: [
        { label: '装企项目号', key: 'businessId' },
        { label: '项目名称', key: 'name' },
        { label: '项目状态', key: 'statusDesc' },
        { label: '优材下单金额', key: 'youcaiOrderAmounts', unit: '元' },
        { label: '项目文件', key: 'attachments', type: 'file' }
      ]
    }
  },
  methods: {
    formatEmpty(value) {
      return isUndefined(value) || isNull(value) ? '' : value
    },
    async init({ projectId }) {
      this.loading = true
      const { status, data } = await this.$http('decoration/getProjectInfo', {
        projectId
      })
      this.loading = false
      if (!status) {
        return
      }
      this.projectInfo = data
    }
  }
}
</script>
<style lang="scss" scoped>
.card-panel {
  position: relative;

  & + .card-panel::before {
    content: '';
    display: block;
    position: absolute;
    left: 24rpx;
    right: 0;
    top: 0;
    height: 1rpx;
    background-color: #edeff5;
  }
  .cell {
    padding: 7rpx 0;
    font-size: 26rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
    line-height: 44rpx;
    .content {
      word-break: break-all;
      text-align: right;
    }
  }
}
</style>
