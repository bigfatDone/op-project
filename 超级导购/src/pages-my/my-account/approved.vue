<template>
  <div class="approved">
    <u-navbar
      title="账号申请"
      leftIcon=" "
      :fixed="true"
      :placeholder="true"
      bgColor="transparent"
      :titleStyle="{ color: '#fff' }"
    ></u-navbar>
    <div class="approved-bg-left"></div>
    <div class="approved-bg-right"></div>
    <div class="approved-bg-bottom"></div>
    <div v-if="detail">
      <div class="title">商场信息</div>
      <div class="panel">
        <div class="cell">
          <div class="label">商场组织编码</div>
          <div class="value">{{ detail.orgNo }}</div>
        </div>
        <div class="cell">
          <div class="label">商场名称</div>
          <div class="value">{{ detail.orgName }}</div>
        </div>
      </div>
      <div class="title">账号信息</div>
      <div class="panel">
        <div class="cell">
          <div class="label">账号昵称</div>
          <div class="value">{{ detail.name }}</div>
        </div>
        <div class="cell">
          <div class="label">账号</div>
          <div class="value">{{ detail.account }}</div>
        </div>
        <div class="cell">
          <div class="label">所属架构</div>
          <div class="value">{{ detail.departmentName }}</div>
        </div>
        <div class="cell">
          <div class="label">岗位类型</div>
          <div class="value">{{ detail.positionTypeName }}</div>
        </div>
      </div>
      <div class="title">审核信息</div>
      <div class="panel">
        <div class="cell">
          <div class="label">审核结果</div>
          <div class="value">{{ detail.statusName }}</div>
        </div>
        <div class="cell">
          <div class="label">审核时间</div>
          <div class="value">
            {{ detail.updateDate ? $u.timeFormat(detail.updateDate, 'yyyy-mm-dd hh:MM') : '未记录' }}
          </div>
        </div>
        <div class="cell">
          <div class="label">审核意见</div>
          <div class="value">{{ detail.approvalRemarks }}</div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  data() {
    return {
      approvalId: '',
      detail: null
    }
  },
  methods: {
    async getDetail() {
      const { status, data } = await this.$http('user/getAccountApprovalDetail', {
        approvalId: this.approvalId
      })
      if (status) {
        this.detail = data
      }
    }
  },
  async onLoad(query) {
    this.approvalId = query.approvalId
    this.getDetail()
  }
}
</script>
<style>
page {
  background-color: #4378ff;
  height: 100%;
}
</style>
<style lang="scss" scoped>
.approved {
  overflow: hidden;
  position: relative;
  height: 100%;
  &-bg-left,
  &-bg-right {
    width: 720rpx;
    height: 720rpx;
    position: absolute;
    background: linear-gradient(to bottom, #fff 0%, transparent 100%);
    opacity: 0.4;
    border-radius: 100%;
  }
  &-bg-left {
    top: -420rpx;
    left: -420rpx;
  }
  &-bg-right {
    top: -360rpx;
    right: -360rpx;
  }
  &-bg-bottom {
    width: 720rpx;
    height: 1000rpx;
    position: absolute;
    background: linear-gradient(to top, #ffffffaa 0%, transparent 100%);
    opacity: 0.4;
    border-radius: 100%;
    bottom: -300rpx;
    right: -360rpx;
  }

  .title {
    color: #fff;
    margin-left: 72rpx;
    font-size: 28rpx;
  }
  .panel {
    background-color: #fff;
    padding: 24rpx 48rpx;
    margin: 24rpx;
    border-radius: 24rpx;
    .cell {
      color: #333;
      font-size: 24rpx;
      line-height: 2em;
      display: flex;
      justify-content: space-between;
      align-items: center;
      & + .cell {
        margin-top: 12rpx;
      }
    }
  }
}
</style>
