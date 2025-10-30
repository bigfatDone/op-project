<template>
  <view class="member-club-rule-page">
    <image :src="equityDescription" mode="widthFix"></image>
  </view>
</template>

<script>
import { handlePathV2 } from '@/utils/tools'

export default {
  name: 'MemberClubRulePage',
  components: {},
  computed: {
    basePath() {
      return `/miniprogram/userCenter/member-v2/integralClub/memberClubPage`
    },
    equityDescription() {
      return handlePathV2({
        path: `${this.basePath}/equityDescription.png`
      })
    }
  },
  methods: {}
}
</script>

<style lang="scss" scoped>
.member-club-rule-page {
  min-height: 100vh;
  image {
    width: 750rpx;
  }
}
</style>
