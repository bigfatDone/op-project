<template>
  <view>
    <div class="charging-mask">
      <image :src="backgroundImg" mode="widthFix" bgColor="transparent" style="width: 100%" :showLoading="false"></image>
      <div class="btn-outer" @click="posterShare">
        <image :src="bntImage" mode="widthFix" style="width: 100%" bgColor="transparent" :showLoading="false"></image>
      </div>
    </div>
    <SharePoster ref="poster" :shareData="shareData"></SharePoster>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { mapActions } from 'vuex'
import SharePoster from './components/member-share-poster'
import { handlePath } from '@/utils/tools'
export default {
  components: { SharePoster },
  data() {
    return {
      backgroundImg: handlePath('/MTDS/sale-tool-frontend/images/registerMember/registerMember.jpg'),
      bntImage: handlePath('/MTDS/sale-tool-frontend/images/registerMember/registerMemberBtn.png')
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    shareData() {
      return {
        mtdsUserId: this.userInfo.id,
        mpType: 'userCenter',
        sharePage: 'pages/mine/registerMember'
      }
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    async posterShare() {
      this.$refs.poster.openPoster()
    }
  },

  async onLoad(query) {}
}
</script>

<style scoped lang="scss">
.charging-mask {
  position: fixed;
  z-index: 10001;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  display: flex;
  flex-flow: column;
  justify-content: center;
  align-items: center;

  .btn-outer {
    margin-top: 140rpx;
    width: 490rpx;
    padding: 8rpx;
    position: absolute;
  }
}
</style>
