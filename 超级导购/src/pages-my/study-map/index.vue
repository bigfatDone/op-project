<template>
  <view class="study-map">
    <view v-for="(item, index) in resultList" :key="index" class="study-map-li" @click="studyMapJump(item)">
      <view class="study-map-item">
        <sl-icon :name="item.icon" :color="item.iconColor" size="28"></sl-icon>
        <view class="study-map-name">{{ item.name }}</view>
      </view>
      <view><u-icon name="arrow-right" size="20" color="#999"></u-icon></view>
    </view>
  </view>
</template>

<script>
import { mapActions } from 'vuex'
// 学习地图地址配置
const studyMapConfig = {
  'OP-CG0': {
    name: '橱柜',
    businessLine: 'OP-CG0',
    icon: 'chugui',
    iconColor: '#4378FF',
    url: {
      development: 'https://mstudyuat.oppein.com/CG/dgMapList',
      production: 'https://mstudy.oppein.com/CG/mapList'
    }
  },
  'OP-YG0': {
    name: '衣柜',
    businessLine: 'OP-YG0',
    icon: 'yigui',
    iconColor: '#4378FF',
    url: {
      development: 'https://h5uat.oppein.com/studyyigui1568878508734/studyyigui1668594439954.html#/',
      production: 'https://h5.oppein.com/studyyigui1570884667476/studyyigui1669113222138.html#/'
    }
  },
  'OP-MM0': {
    name: '木门',
    businessLine: 'OP-MM0',
    icon: 'mumen',
    iconColor: '#4378FF',
    url: {
      development: 'https://mstudyuat.oppein.com/MM/dgMapList',
      production: 'https://mstudy.oppein.com/MM/mapList'
    }
  },
  'OP-WY0': {
    name: '卫浴',
    businessLine: 'OP-WY0',
    icon: 'weiyu',
    iconColor: '#4378FF',
    url: {
      development: '',
      production: 'https://h5.oppein.com/course1571706370095/course1669113364783.html#/'
    }
  },
  'OB-OBL1': {
    name: '欧铂丽',
    businessLine: 'OB-OBL1',
    icon: 'ouboli',
    iconColor: '#4378FF',
    url: {
      development: 'https://mstudyuat.oppein.com/OB/dgMapList',
      production: 'https://mstudy.oppein.com/OB/dgMapList'
    }
  },
  'OP-JSMC0': {
    name: '金属门窗',
    businessLine: 'OP-JSMC0',
    icon: 'zhuangjiamen',
    iconColor: '#4378FF',
    url: {
      development: 'https://h5uat.oppein.com/studyyigui1582508058862/studyyigui1668597026414.html#/',
      production: 'https://h5.oppein.com/studyyigui1582768049277/studyyigui1669113512619.html#/'
    }
  },
  'OP-DJG1': {
    name: '大家居',
    businessLine: 'OP-DJG1',
    icon: 'zhengzhuangdajiaju1',
    iconColor: '#4378FF',
    url: {
      development: 'https://h5uat.oppein.com/studyyigui1591146579650/studyyigui1668597172711.html#/',
      production: 'https://h5.oppein.com/studyyigui1591147480683/studyyigui1669113621860.html#/'
    }
  }
}
export default {
  data() {
    return {
      // 学习地图配置
      resultList: []
    }
  },
  methods: {
    ...mapActions(['getListMenuByAccount']),
    init() {
      this.getUcPermissions()
    },
    // 获取产品模块UC权限
    async getUcPermissions() {
      const _resultList = uni.getStorageSync('studyMapList')
      if (_resultList && _resultList.length) {
        this.resultList = _resultList
        return
      }
      const menuDataList = await this.getListMenuByAccount({
        menuPermission: 'sale-tool-frontend/study-map',
        treeFlag: true,
        filterRangeFlag: true
      })
      const resultList = (menuDataList[0]?.children || []).reduce((prev, next) => {
        const businessKey = next?.param
        if (businessKey) {
          prev.push({
            ...next,
            ...studyMapConfig[businessKey],
            name: next?.name || studyMapConfig[businessKey]?.name
          })
        }
        return prev
      }, [])
      // 如果只有一个事业线的话就关半当前页面后跳到对应页面
      if (resultList.length === 0) {
        uni.setStorageSync('studyMapList', [])
        this.$Toast('当前账号未配置事业线')
      } else {
        uni.setStorageSync('studyMapList', resultList)
        this.resultList = resultList
      }
    },
    // 学习地图弹窗点击
    studyMapJump({ url }) {
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(url[process.env.NODE_ENV] + '?hideHeader=true'),
          title: '学习地图',
          opCollectId: '`sale-tool-page-h5-mstudy'
        }
      })
      this.studyMapShow = false
    }
  },
  onLoad(query) {
    query?.title &&
      uni.setNavigationBarTitle({
        title: query.title
      })
    this.init()
  }
}
</script>

<style lang="scss" scoped>
.study-map {
  padding: 24rpx;
  &-li {
    background: #fff;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16rpx;
    padding: 36rpx 24rpx;
    border-radius: 12rpx;
  }
  &-item {
    display: flex;
    align-items: center;
    justify-content: flex-start;
  }
  &-name {
    font-size: 36rpx;
    font-weight: 500;
    margin-left: 40rpx;
  }
}
</style>
