<template>
  <div class="card">
    <div class="header">
      <div class="avatar">
        <u-avatar size="80" v-if="showAvatar"></u-avatar>
      </div>
      <div class="right">
        <div class="basic-info">
          <div>
            <span class="name">王小二</span>
            <span class="phone">18776211156</span>
          </div>
          <div class="status green">已成交</div>
        </div>
        <div class="address">地址：广东省揭阳市榕城区水岸新城</div>
      </div>
    </div>
    <div class="cell">
      <div>归属导购：陈思诚</div>
      <div>报备时间：2021-08-08 21:05:56</div>
    </div>
    <div class="cell">
      <div>推荐官：周小明</div>
      <div>成交时间：2021-09-08 21:05:44</div>
    </div>
    <div class="remark">备注：这是一段文案，若客户报备时填写了数据，则展示；空数 据时隐藏该字段</div>
  </div>
</template>

<script>
export default {
  name: 'NewCustomerCard',
  props: {
    showAvatar: {
      type: Boolean,
      default: false
    }
  }
}
</script>

<style scoped lang="scss">
.card {
  background: #ffffff;
  border-radius: 16rpx;
  margin: 0 30rpx 20rpx 30rpx;
  padding: 0 24rpx;
  padding-bottom: 37rpx;
  .header {
    padding-top: 45rpx;
    display: flex;
    .right {
      flex: 1;
    }
    .avatar {
      margin-right: 20rpx;
    }
    .basic-info {
      display: flex;
      justify-content: space-between;
    }
  }
  .name {
    font-size: 32rpx;
    margin-right: 25rpx;
    font-weight: bold;
  }
  .phone {
    color: #2ec171;
    font-size: 28rpx;
    font-weight: bold;
  }
  .status {
    font-size: 28rpx;
    font-weight: bold;
  }
  .green {
    color: #59ca89;
  }
  .orange {
    color: #fd6106;
  }
  .address {
    color: #6b6b6b;
    font-size: 25rpx;
    margin-top: 10rpx;
    margin-bottom: 30rpx;
  }
  .cell {
    background: #f9f9f9;
    display: flex;
    justify-content: space-between;
    padding: 17rpx 16rpx 17rpx 27rpx;
    margin-bottom: 6rpx;
    > div {
      font-size: 23rpx;
      color: #6b6b6b;
    }
  }
  .remark {
    font-size: 23rpx;
    color: #b6a48d;
    margin-top: 22rpx;
  }
}
</style>
