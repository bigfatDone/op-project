<template>
  <view>
    <div class="search">
      <sl-search placeholder="请输入城市名称" @onSearch="toSearch" @onClear="toSearch" @onBlur="toSearch" />
    </div>
    <div class="wrap">
      <div class="title">
        当前定位城市:
        <span class="city">{{ location.cityName || '全国' }}</span>
        <span class="choose" @click="chooseCity">选择城市</span>
      </div>
      <template v-if="cityList.length">
        <div class="cityList" v-for="(item, index) in cityList" :key="index">
          <ul>
            <li class="cityType">{{ item.type }}</li>
            <li class="cityName" v-for="(ele, idx) in item.list" :key="idx" @click="selectCity(ele)">
              <span v-if="ele.level === '3'">{{ ele.name }}</span>
              <span v-else>{{ ele.name }}</span>
            </li>
          </ul>
        </div>
        <ul class="letter">
          <li v-for="(item, index) in cityList" :key="index" @click="selectLetter(item)">
            {{ item.type }}
          </li>
        </ul>
      </template>
    </div>
  </view>
</template>

<script>
import { mapActions, mapGetters } from 'vuex'
export default {
  data() {
    return {
      letterList: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
      cityList: [],
      searchVal: ''
    }
  },
  computed: {
    ...mapGetters(['location'])
  },
  methods: {
    ...mapActions(['initLocation']),
    // 获取城市接口
    async findCityList() {
      const { status, data } = await this.$http('common/findCityListAnonymous', { name: this.searchVal })
      if (!status || !data) {
        this.loadStatus = 'error'
        return false
      }
      let listHeight = 3
      const cityListData = []
      this.letterList.forEach((item) => {
        const initialList = data.filter((x) => x.initial === item)
        if (initialList.length > 0) {
          listHeight += initialList.length * 3 + 3
          cityListData.push({
            type: item,
            list: initialList,
            num: listHeight
          })
        }
      })
      cityListData.forEach((item, index) => {
        if (item.list.length > 0) {
          item.scrollTop = item.num * 16 + item.list.length
        }
        item.nextNum = index === 0 ? 0 : index - 1
        return item
      })
      this.cityList = cityListData
    },
    checkTop(id) {
      const scrollTop = this.cityList[id].scrollTop
      if (!scrollTop) {
        return this.checkTop(id - 1)
      }
      return scrollTop
    },
    // 按字母选择城市
    selectLetter(item) {
      let scrollTop = 0
      if (item.type !== 'A') {
        scrollTop = this.checkTop(item.nextNum)
      }
      this.$Toast(item.type)

      const params = {
        scrollTop: scrollTop,
        duration: 300
      }
      uni.pageScrollTo(params)
    },
    // 搜索
    toSearch(e) {
      this.searchVal = e || ''
      this.cityList = []
      this.findCityList()
    },
    // 下方：城市列表选择城市
    async selectCity(item) {
      const choose = {
        adcode: item.code,
        city: item.name
      }
      choose.cityName = choose.city.replace(/市|区|县/g, '')
      choose.cityLevel = item.level
      this.saveCityData(choose)
    },
    // 上方：选中当前定位城市。
    chooseCity() {
      const { adcode, cityName } = this.location // 从我的定位中取出字段
      const choose = { adcode, cityName } // 组合后
      this.saveCityData(choose)
    },
    saveCityData(choose) {
      // 存入store已选择定位
      this.$store.commit('setChooseLocation', choose)
      uni.$emit('choose-city', choose) // 触发选择事件回调
      this.$Toast('选择城市成功')
      setTimeout(() => {
        uni.navigateBack()
      }, 666)
    }
  },
  onLoad() {
    this.findCityList()
    this.initLocation()
  }
}
</script>

<style lang="scss" scoped>
.search {
  width: 100%;
  position: fixed;
  top: 0;
  left: 0;
}
.wrap {
  padding: 110rpx 64rpx 20rpx 32rpx;
  .title {
    color: #999;
    .city {
      color: #333;
      margin: 0 10rpx;
    }
    .choose {
      color: #499dff;
    }
  }
  .cityList {
    margin-top: 20rpx;
    ul {
      .cityType {
        background: #f9f9f9;
        color: #9d9d9d;
        text-indent: 32rpx;
        border-radius: 4rpx;
        padding: 15rpx 0;
      }
      .cityName {
        line-height: 96rpx;
        border-bottom: 1rpx solid #eee;
      }
    }
  }
  .letter {
    position: fixed;
    z-index: 999;
    top: 120rpx;
    right: 0;
    color: #1b1b1b;
    background: #fff;
    li {
      height: auto;
      overflow: hidden;
      width: 64rpx;
      text-align: center;
      font-size: 30rpx;
    }
  }
}
</style>
