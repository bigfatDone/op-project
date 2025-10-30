<template>
  <view class="production-famous-produciton">
    <div class="item" v-for="(item, index) in list" :key="index">
      <div class="content">
        <div class="attr">
          <div class="label">产品名称</div>
          <div class="value">{{ item.name }}</div>
        </div>
        <div class="attr">
          <div class="label">原价</div>
          <div class="value">{{ item.originalprice }}</div>
        </div>
        <div class="attr">
          <div class="label">现价</div>
          <div class="value">{{ item.currentPrice }}</div>
        </div>
      </div>
      <div class="actions" v-if="isEdit">
        <div class="btn" @click="deleteListItem(index)">
          <u-icon name="trash" size="40rpx" color="#616161"></u-icon>
        </div>
      </div>
    </div>
    <CustomDialog ref="CustomDialog" title="温馨提示" :showCancelButton="true"></CustomDialog>
  </view>
</template>

<script>
import CustomDialog from '../custom-dialog'
export default {
  components: {
    CustomDialog
  },
  props: {
    isEdit: {
      type: Boolean,
      default: false
    },
    value: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      list: []
    }
  },
  created() {
    console.log('名品：', this.value)
    try {
      this.list = JSON.parse(this.value.content)
    } catch (e) {
      console.log('初始化名品失败', e)
    }
  },
  methods: {
    deleteListItem(index) {
      this.$refs.CustomDialog.show({
        content: '确认清除当前加购数据？请谨慎操作',
        confirm: async () => {
          this.list.splice(index, 1)
          this.listChange()
        }
      })
    },
    async listChange() {
      const { status, message } = await this.$http('pricePackage/editPackagePlanInGoodsById', {
        planDetailId: this.value.id,
        content: JSON.stringify(this.list)
      })
      if (!status) {
        this.$Toast(message || '修改失败')
      } else {
        this.$Toast('修改成功')
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.production-famous-produciton {
  .item {
    margin-top: 24rpx;
    display: flex;
    align-items: center;
  }
  .content {
    flex: 1;
    font-size: 28rpx;
    font-family: PingFang SC;
    font-weight: 400;
  }
  .attr {
    display: flex;
    justify-content: space-between;
    & + .attr {
      margin-top: 8rpx;
    }
  }
  .label {
    color: #666;
  }
  .value {
    color: #333;
  }
  .actions {
    margin-left: 24rpx;
  }
  .btn {
    padding: 8rpx;
  }
}
</style>
