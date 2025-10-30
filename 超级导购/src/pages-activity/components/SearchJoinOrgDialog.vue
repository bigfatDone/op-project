<template>
  <div class="addOperatiorDialog">
    <div class="title">选择参与经销商</div>
    <div class="search-bar">
      <u-input placeholder="请输入组织编码" clearable border="none" v-model="orgNo" />
      <div class="search-btn" @click="search">搜索</div>
    </div>
    <scroll-view class="list" v-if="hasSearch" scroll-y="true">
      <checkbox-group>
        <template v-if="list.length">
          <div class="item" v-for="(item, index) in list" :key="index">
            <checkbox :checked="item.checked" color="#F58E18" :value="item.orgId">
              <div class="orgInfo">
                <span class="orgName">{{ item.orgName }}</span>
                <span class="orgNo">{{ item.orgNo }}</span>
              </div>
            </checkbox>
          </div>
        </template>
        <div class="noData" v-else>未搜索到商场，请检查组织编码是否有误</div>
      </checkbox-group>
    </scroll-view>

    <button class="confirm_button" @click="confirm">确定</button>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
export default {
  name: 'SearchJoinOrgDialog',
  components: {},
  props: {
    operatorOrgNo: {
      type: String,
      default: ''
    },
    operatorOrgId: {
      type: String,
      default: ''
    },
    activityId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      orgNo: '',
      list: [],
      hasSearch: false
    }
  },
  watch: {
    ...mapGetters(['activityDetailInfo']),
    operatorNo() {
      this.orgNo = this.operatorOrgNo || ''
      if (this.orgNo) {
        this.search()
      }
    }
  },
  created() {
    this.orgNo = this.operatorOrgNo || ''
    if (this.orgNo) {
      this.search()
    }
  },
  methods: {
    async search() {
      if (!this.orgNo) {
        return this.$Toast('请先输入组织编码')
      }
      if (!this.activityId) {
        return this.$Toast('活动id不存在')
      }
      const params = {
        activityId: this.activityId,
        orgSearch: this.orgNo,
        orgId: this.operatorOrgId
      }
      const { status, data } = await this.$http('activity/findAgencyItemList', params, { loading: 'loading' })
      this.hasSearch = true
      const list = []
      if (status && data && data.length) {
        data.forEach((item) => {
          const findOrgIndex = list.findIndex((f) => f.orgId === item.orgId)
          if (findOrgIndex === -1) {
            list.push({
              ...item,
              brandCategoryOrg: [item],
              manages: [],
              checked: false
            })
          } else {
            list[findOrgIndex].brandCategoryOrg.push(item)
          }
        })
      }
      this.list = list
      console.log('list======', this.list)
      //  1.1 无外品牌，默认勾选当前商场
      // 1.2 若有外品牌，默认不勾选任何商场
      const hasForegin = this.list.find((item) => item.businessType === 2)
      if (!hasForegin) {
        this.list.forEach((item, index) => {
          this.$set(this.list[index], 'checked', true)
        })
      }
    },
    confirm() {
      const selectedOrgs = this.list.filter((item) => item.checked)
      this.$emit('confirm', selectedOrgs)
    }
  }
}
</script>

<style scoped lang="scss">
.noData {
  color: #999999;
  text-align: center;
  padding: 22rpx 10rpx;
}
.list {
  margin-left: 67rpx;
  width: 540rpx;
  background: #f7f7f7;
  border: 1px solid #d2d2d2;
  border-radius: 8rpx;
  max-height: 500rpx;
  overflow-y: scroll;
  .item:last-child {
    border-bottom: 0;
  }
  .item {
    margin: 0 24rpx;
    display: flex;
    align-items: center;
    padding: 22rpx 0;
    border-bottom: 1px solid #e4e4e4;
    .orgInfo {
      display: flex;
      justify-content: space-between;
      color: #666666;
      font-size: 30rpx;
      width: 440rpx;
      .orgName {
        margin-right: 10rpx;
        margin-left: 15rpx;
      }
    }
  }
}
.addOperatiorDialog {
  width: 654rpx;
  .title {
    text-align: center;
    font-size: 36rpx;
    color: #333333;
    font-weight: bold;
    padding-top: 73rpx;
    padding-bottom: 48rpx;
  }
  .search-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border: 1px solid #f58e18;
    border-radius: 43rpx;
    width: 539rpx;
    height: 86rpx;
    padding-left: 36rpx;
    margin-left: 67rpx;
    margin-bottom: 64rpx;
    > input {
      font-size: 30rpx;
      color: #ffffff;
    }
    .search-btn {
      border-radius: 0 43rpx 43rpx 0;
      background: #f58e18;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
      font-size: 30rpx;
      width: 153rpx;
      height: 100%;
      margin-left: 20rpx;
    }
  }
}

.confirm_button {
  width: 238rpx;
  color: #ffffff;
  background-color: #f19048;
  border-radius: 43rpx;
  font-size: 30rpx;
  margin: 48rpx 208rpx 76rpx 208rpx;
}
</style>
