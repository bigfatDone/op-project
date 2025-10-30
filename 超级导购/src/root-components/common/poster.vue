<template>
  <view class="">
    <SharePoster ref="poster" :isSinglePage="true" :shareData="shareData" :biType="biType" :limitBack="limitBack"></SharePoster>
  </view>
</template>

<script>
import SharePoster from '../share-poster/index.vue'

export default {
  components: { SharePoster },
  mixins: [],
  props: {
    menuList: {
      type: Array,
      default() {
        return []
      }
    }
  },
  data() {
    return {
      biType: '',
      limitBack: '',
      shareData: {
        shareType: 'singlePage',
        sharePage: 'pages/activity/luckyGrid',
        caseId: '',
        isOboli: null,
        businessType: '',
        title: '免单码上赢，iPhone14等着您',
        topTitle: '',
        shareSpeech: '>>#王牌配王牌一站购欧派<<\n恭喜您获得一次抽奖机会[庆祝]\n码上抽豪礼，免单赢回家[礼物]\n宠粉无套路，百分百中奖[福]',
        image:
          // eslint-disable-next-line max-len
          'https://opyx-mtds-pro.oss-cn-shenzhen.aliyuncs.com/miniprogram/userCenter/member-v2/activity/lottery/20230530/poster.jpg?x-oss-process=image/resize,w_1024'
      },
      activityType: ''
    }
  },
  computed: {},
  mounted() {},
  async onLoad(query) {
    this.activityType = query?.activityType || ''
    await this.getActivityInfo()
    setTimeout(() => {
      this.$refs.poster.openPoster('POSTER')
    }, 500)
  },
  methods: {
    // /root-components/common/poster?activityType=618XIADING_LOTTERY
    // 数据指定放在oss://opyx-mtds-pro/miniprogram/userCenter/member-v2/activity/lottery/poster 目录
    // this.activityType = '618XIADING_LOTTERY' 请求618XIADING_LOTTERY.json文件
    // 对应在会员中心的活动的类型值，由后端人员指定，每期活动都不一样
    async getActivityInfo() {
      if (!this.activityType) {
        return
      }
      const responseData = await this.$http(
        'common/getPosterInfo',
        {
          module: this.activityType
        },
        {
          hasToast: false
        }
      )
      if (responseData) {
        this.shareData = responseData
      }
    }
  }
}
</script>
<style lang="scss"></style>
