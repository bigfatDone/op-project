<template>
  <div class="main">
    <view class="op-flex-column op-height-100">
      <view class="title op-flex">
        <my-th class="p-th td-1">经销商名称</my-th>
        <my-th class="p-th td-2">组织编码</my-th>
        <my-th class="p-th td-3">管理员手机号</my-th>
        <my-th class="p-th td-4">操作</my-th>
      </view>

      <view class="scroll-box op-flex-1">
        <u-loadmore v-if="loading" status="loading" loading-text="数据加载中..." />
        <scroll-view v-else class="op-height-100" scroll-y>
          <my-tr v-for="(item, index) in list" :key="index">
            <my-td class="p-td td-1">{{ item.orgName }}</my-td>
            <my-td class="p-td td-2">{{ item.orgNo }}</my-td>
            <my-td class="p-td td-3">
              <view v-for="(user, uIndex) in item.managerUserList" :key="uIndex" class="mobile op-flex-xy-center">
                <view class="op-m-r-10">{{ user.mobile }}</view>
                <u-icon name="close-circle" size="24" color="#F19048" @click="delManager(item, user)"></u-icon>
              </view>
            </my-td>
            <my-td class="p-td td-4">
              <u-button
                shape="circle"
                size="mini"
                :hair-line="false"
                :custom-style="{
                  background: '#F19048',
                  color: '#fff',
                  border: 0,
                  width: 'auto',
                  'font-size': '24rpx'
                }"
                @click="addManager(item)"
              >
                添加
              </u-button>
            </my-td>
          </my-tr>
        </scroll-view>
      </view>
      <view class="save-btn">
        <u-button
          shape="circle"
          size="large"
          :hair-line="false"
          :custom-style="{
            background: '#F19048',
            color: '#fff',
            border: 0,
            width: 'auto',
            'font-size': '28rpx'
          }"
          :disabled="saveLoading"
          @click="save"
        >
          保存
        </u-button>
      </view>
    </view>

    <u-modal title="新增管理员" :show="showAddModel" :showCancelButton="true" @cancel="showAddModel = false" @confirm="confirm">
      <view class="add-form">
        <view class="op-flex">
          <view class="add-form__label">经销商名称</view>
          <view class="add-form__content">{{ addOrg.orgName }}</view>
        </view>
        <view class="op-flex">
          <view class="add-form__label">组织编码</view>
          <view class="add-form__content">{{ addOrg.orgNo }}</view>
        </view>
        <view class="op-flex">
          <view class="add-form__label">手机号码</view>
          <view class="add-form__content">
            <u-input v-model="addMobile" placeholder="请输入手机号码" border="surround" :clearable="clearable"></u-input>
          </view>
        </view>
      </view>
    </u-modal>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import MyTr from '../fund/Explain/components/MyTr.vue'
import MyTh from '../fund/Explain/components/MyTh.vue'
import MyTd from '../fund/Explain/components/MyTd.vue'
import { isMobile } from '@/utils/validate.js'
import { Confirm } from '@/utils/dialog'

export default {
  components: {
    MyTr,
    MyTh,
    MyTd
  },
  data() {
    return {
      list: [],
      addOrg: {},
      addMobile: '',
      showAddModel: false,
      loading: true,
      saveLoading: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo'])
  },
  methods: {
    async getList() {
      this.loading = true
      const { status, data, message } = await this.$http('activity/findOrgManagerList', {
        activityId: this.activityInfo.id
      })
      this.loading = false
      if (!status) {
        this.$Toast(message || '获取数据失败')
        return
      }
      this.list = data
    },
    delManager(org, user) {
      Confirm({
        content: `确认是否删除${org.orgName}经销商的活动管理员${user.mobile}？`,
        showCancel: true,
        confirm: () => {
          org.managerUserList = org.managerUserList.filter((item) => item.mobile !== user.mobile)
        }
      })
    },
    addManager(org) {
      this.addOrg = org
      this.showAddModel = true
    },
    confirm() {
      if (!isMobile(this.addMobile)) {
        this.$Toast('请输入正确的手机号码')
        return
      }
      this.addOrg.managerUserList.push({
        mobile: this.addMobile
      })
      this.showAddModel = false
    },
    async save() {
      const empty = this.list.find((item) => {
        return item.managerUserList.length === 0
      })
      if (empty) {
        this.$Toast(`“${empty.orgName}” 经销商管理员不能为空`)
        return
      }
      this.saveLoading = true
      const { status, message } = await this.$http('activity/updateOrgManagerList', {
        activityId: this.activityInfo.id,
        managerList: this.list
      })
      this.saveLoading = false
      if (status) {
        this.$Toast('保存成功！')
      } else {
        this.$Toast(message || '保存失败')
      }
    }
  },
  async onLoad() {
    this.getList()
  }
}
</script>

<style lang="scss" scoped>
.main {
  height: 100vh;
  background: #fff;
  .scroll-box {
    padding-bottom: 20rpx;
    overflow: hidden;
    .mobile {
      height: 60rpx;
      line-height: 60rpx;
    }
  }
  .save-btn {
    padding: 20rpx 60rpx;
    background: #fff;
  }
  .add-form {
    width: 100%;
    text-align: left;
    &__label {
      padding-bottom: 20rpx;
      width: 200rpx;
      color: #7f7f7f;
    }
    &__content {
      flex: 1;
      color: #333;
    }
  }
  /deep/.u-th {
    padding-top: 20rpx !important;
    padding-bottom: 20rpx !important;
    color: #333 !important;
    background-color: #e1e1e1 !important;
  }
  .p-th,
  .p-td {
    flex: 1;
    text-align: center;
  }
  .p-td {
    padding: 10rpx 0;
    border-bottom: 2rpx solid #eee;
  }
  .td-1 {
    flex-basis: 180rpx;
  }
  .td-2 {
    flex-basis: 150rpx;
  }
  .td-3 {
    flex-basis: 240rpx;
  }
  .td-4 {
    flex-basis: 150rpx;
  }
}
</style>
