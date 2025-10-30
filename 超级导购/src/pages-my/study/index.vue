<template>
  <div>
    <sl-image-custom :src="banner" width="100%" mode="widthFix"></sl-image-custom>
    <div class="op-m-t-lg menu-list op-flex op-flex-wrap">
      <div class="item op-flex-y" v-for="item in list" :key="item.id" @click="toAppInfo(item)">
        <div class="op-text-center">
          <i class="iconfont-app" :class="item.icon" :style="item.iconColor ? 'color:' + item.iconColor : ''" />
        </div>
        <div class="name op-text-center">{{ item.name }}</div>
        <div class="remarks">{{ item.remarks || item.name }}</div>

        <view class="jump_box" v-if="item.children && item.children.length === 1 && item.children[0].href">
          <i class="iconfont-app" :class="item.children[0].icon" style="color: #9abfff" @tap.stop="toAppInfo(item.children[0])"></i>
        </view>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import env from '@/utils/env'
import { ACCESS_TOKEN } from '@/utils/_var.js'
import { queryToObject, isObject, btnCollector } from '@/utils/tools'
import { toLoginPage } from '@/utils/uniapi'
import { Confirm } from '@/utils/dialog'

export default {
  data() {
    return {
      bannerImg: '7_studyCenter.jpg', // 这也是狗，用图片名称做权限标识。。
      list: []
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    banner() {
      return env.ossCdnUrl + '/hybridApp/wxwork/introduction/' + this.bannerImg
    }
  },
  methods: {
    ...mapActions(['getListMenuByAccount']),
    async toAppInfo(item) {
      const checked = await this.checkUserMenuToPostHref(item.href)
      if (!checked) {
        return this.$Toast('对不起，你没有权限')
      }
      const param = isObject(queryToObject(item.param)) ? queryToObject(item.param) : {}
      const routePath = item?.href

      if (!routePath) {
        btnCollector('sale-tool-application-item-click', { application: item })
        return
      }
      const accessToken = this.$storage.getItem(ACCESS_TOKEN)
      if (!accessToken) {
        Confirm({
          content: '用户未登录，当前功能包含公司内部资料及核心功能仅限于欧派集团及经销商员工使用, 是否去登录？',
          confirmText: '前往登录',
          cancelText: '暂不登录',
          confirm: () => {
            toLoginPage(true)
          }
        })
        return
      }
      // 跳转到H5公共嵌入页面
      if (param?.type === 'h5' && item.href) {
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(`${item.href}`),
            title: item?.name || param?.title,
            opCollectId: param?.opCollectId || item?.permission,
            detailId: param.detailId,
            wechatHideLeftArrow: param.wechatHideLeftArrow
          }
        })
      }
    },
    // 获取UC配置权限
    async getUcPermission() {
      const permission = await this.getListMenuByAccount({
        menuPermission: 'sale-tool-frontend/xuexizhongxin',
        treeFlag: true,
        filterRangeFlag: true
      })
      console.log('permission', permission)
      // this.list = permission[0].children
      const _list = permission[0]?.children || []
      this.list = _list.filter((item) => item.isShow)
    },
    async checkUserMenuToPostHref(href) {
      const query = {
        userId: this.userInfo.id,
        menuPlatformType: 'MTDS',
        menuHrefList: [href]
      }
      const { status, data } = await this.$http('common/checkUserMenuToPost', query)
      // console.log(data)
      return status && data[href]
    }
  },
  onLoad(query) {
    query?.title &&
      uni.setNavigationBarTitle({
        title: query.title
      })
    this.getUcPermission()
  }
}
</script>

<style lang="scss" scoped>
@font-face {
  font-family: 'iconfont-app';
  src: url('https://mtdsosscdn.oppein.com/hybridApp/common-ui/iconfont/iconfont.ttf?t=1689132160460') format('truetype');
}
.iconfont-app {
  font-family: 'iconfont-app' !important;
  font-size: 16px;
  font-style: normal;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
.icon-oupaixuetang:before {
  content: '\e77e';
}
.icon-op-fwd:before {
  content: '\e689';
}
.icon-xinxihuajiaocheng:before {
  content: '\e6fa';
}
.icon-Exuetang:before {
  content: '\e6f9';
}
.icon-shangxueyuan:before {
  content: '\e6f5';
}
.icon-haoxueyouke:before {
  content: '\e6f8';
}
.icon-caifuxuetang:before {
  content: '\e6f7';
}
.icon-DDP:before {
  content: '\e6fc';
}
.icon-xueEtong:before {
  content: '\e6f6';
}
.icon-haohaoxue:before {
  content: '\e6fb';
}
.icon-quanwumeijiaanli-195:before {
  content: '\e74d';
}
.icon-peixunqiandao:before {
  content: '\e720';
}
.icon-gongxueyuan:before {
  content: '\e600';
}
.icon-xuexiicon-07:before {
  content: '\e76c';
}
.icon-iconxiaolizhidao-li-07:before {
  content: '\e76d';
}
.icon-EC-TC_huaban1-copy-copy:before {
  content: '\e76e';
}
.icon-file-vido:before {
  content: '\e676';
}
.icon-peixunxinxi:before {
  content: '\e777';
}
.menu-list .item {
  // width: 50%;
  background-color: #fff;
  border-radius: 12rpx;
  margin-left: 16rpx;
  margin-bottom: 16rpx;
  width: calc((750rpx - 16rpx * 3) / 2);
  box-sizing: border-box;
  padding: 24rpx;
  height: 320rpx;
  position: relative;
  overflow: hidden;
  .iconfont-app {
    font-size: 80rpx;
    margin-bottom: 12rpx;
  }
  .name {
    color: #333;
    font-size: 32rpx;
    font-weight: 700;
    line-height: 1.5em;
    margin-bottom: 12rpx;
  }
  .remarks {
    color: #999;
    font-size: 24rpx;
    line-height: 1.5em;
  }
  .jump_box {
    position: absolute;
    bottom: 30rpx;
    right: 30rpx;
    .iconfont-app {
      font-size: 40rpx;
      margin-bottom: 0;
    }
  }
}
</style>
