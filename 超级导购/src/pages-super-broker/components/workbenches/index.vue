<template>
  <view class="op-height-100vh op-flex-column">
    <view class="page-content op-p-x-lg">
      <view class="menu-content op-flex op-flex-column">
        <view
          class="menu-content-item op-flex-row op-flex-between op-p-lg op-m-b-lg"
          v-for="(item, index) in menuList"
          :key="index"
          @click="operate(item)"
        >
          <view class="op-flex-row">
            <view class="menu-img op-flex op-flex-xy-center">
              <img class="img" :src="item.imgUrl || defaultImage" />
              <u-badge
                v-if="item.value === 'daiban' && todoNumber"
                numberType="overflow"
                type="error"
                max="99"
                :absolute="true"
                bgColor="red"
                :offset="[0, -5]"
                :value="todoNumber"
              ></u-badge>
            </view>
            <view class="memu-title op-p-l-lg op-p-t-10">
              <view class="memu-title-text">{{ item.title }}</view>
            </view>
          </view>
          <view class="memu-arrow op-flex-xy-center">
            <u-icon name="arrow-right" color="#CECECE" size="24rpx"></u-icon>
          </view>
        </view>
      </view>
    </view>
    <u-safe-bottom></u-safe-bottom>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import env from '@/utils/env'

const MENU_LIST = [
  {
    value: 'yongjin',
    title: '佣金规则模板',
    pageName: 'broker-rule-template',
    imgUrl: `${env.ossUrl}/MTDS/broker/images/yongjinguize.png`,
    permission: 'permission-broker-rule-template'
  },
  {
    value: 'yongjin',
    title: '佣金结算账单',
    pageName: 'broker-commission',
    imgUrl: `${env.ossUrl}/MTDS/broker/images/yongjinjiesuan.png`,
    permission: 'permission-broker-settle-accounts'
  },
  {
    value: 'daiban',
    title: '待办事项',
    pageName: 'broker-todoList',
    imgUrl: `${env.ossUrl}/MTDS/broker/images/daibanshixiang.png`,
    permission: null
  },
  {
    value: 'permission-broker-business-config',
    title: '业务配置',
    pageName: 'broker-business-config-list',
    imgUrl: `${env.ossUrl}/MTDS/broker/images/business-config.png`,
    permission: 'permission-broker-business-config'
  },
  {
    value: 'shuju',
    title: '数据看板（即将上线）',
    pageName: '',
    imgUrl: `${env.ossUrl}/MTDS/broker/images/shujukanban.png`,
    permission: 'permission-broker-data-board'
  }
]
export default {
  props: {
    todoNumber: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      query: {},
      defaultImage: DEFAULT_NO_DATA_IMAGE,
      menuList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'userMenuPermission'])
  },
  methods: {
    ...mapActions(['checkUserMenuToPost']),
    async initStart() {
      await this.checkUserMenuToPost({
        permission: [
          'permission-broker-rule-template',
          'permission-broker-settle-accounts',
          'permission-broker-business-config',
          'permission-broker-data-board'
        ]
      })
      this.initMenuList()
    },
    initMenuList() {
      this.menuList = MENU_LIST.reduce((acc, item) => {
        if (!item.permission) {
          acc.push(item)
        } else if (this.userMenuPermission[item.permission]) {
          acc.push(item)
        }
        return acc
      }, [])
    },
    operate(item) {
      const params = {}
      if (!item.pageName) {
        this.$Toast('即将上线，敬请期待!')
      }
      this.$jumpTo({
        name: item.pageName,
        params: params
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.page-content {
  height: 0;

  .menu-content {
    margin-top: 36rpx;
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
        .menu-badge {
          position: relative;
          /* width: 100px;
          height: 100px;
          background-color: #909193;
          border-radius: 15px; */
        }
      }
      .memu-title-text {
        font-weight: 600;
        font-size: 28rpx;
        color: #333333;
      }
    }
  }
}
</style>
