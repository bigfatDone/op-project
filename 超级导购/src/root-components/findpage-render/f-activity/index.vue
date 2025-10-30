<template>
  <view :class="[styles.marginX ? 'op-p-x-lg' : '']" v-if="availableActivity">
    <view :style="{ 'border-radius': styles.radius ? '16rpx' : '' }" @click="$jumpTo('activity-list')">
      <sl-image-custom
        bgColor="#AEAEAE"
        width="100%"
        mode="widthFix"
        :radius="styles.radius ? '16rpx' : '0'"
        :src="handlePath(imageValue || DEFAULT_NO_DATA_IMAGE, '700')"
      ></sl-image-custom>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { handlePath, asyncdDelay } from '@/utils/tools'
import { wxLogin } from '@/utils/uniapi'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import env from '@/utils/env'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images`

export default {
  name: 'DiscoveryActivity',
  props: {
    image: {
      type: Object,
      default: () => {
        return {}
      }
    },
    styles: {
      type: Object,
      default: () => {
        return {}
      }
    },
    callingCardInfo: {
      type: Object,
      default: () => {}
    },
    selectBrand: {
      type: String,
      default: ''
    },
    mtdsUserId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      // 活动账号
      activityUser: null,
      // 活动信息
      activityList: [],
      DEFAULT_NO_DATA_IMAGE,
      huodonghaibao: `${imageOssPath}/findpage/huodonghaibao-v2.png`
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    imageValue() {
      if (this.image.value && this.image.value.length) {
        const _imageValue = this.image.value[0]?.fullPath || this.image.value[0]?.ossKey || ''
        return _imageValue
      }
      return ''
    },
    // 活动数据
    availableActivity() {
      const activityList = this.activityList.map((item) => {
        const _data = item?.activityCarouselPicture || []
        item.poster = _data._length ? handlePath(_data[0].url, '720') : ''
        return item
      })
      return activityList.length ? activityList[0] : null
    },
    selectBrandAndAccountId() {
      const accountId = this.callingCardInfo?.accountId
      return `${this.selectBrand}-${accountId}`
    }
  },
  watch: {
    selectBrandAndAccountId: {
      deep: true,
      immediate: true,
      handler() {
        if (this.callingCardInfo?.accountId) {
          this.init()
        }
      }
    }
  },
  methods: {
    handlePath,
    async getWxSession() {
      try {
        const wxCode = await wxLogin()
        await asyncdDelay(100)
        const { status, data } = await this.$http('common/getWxSession', { appid: env.appid, code: wxCode })
        if (!status) {
          return {}
        }
        return data
      } catch (error) {
        console.error('getWxSession error', error)
      }
    },
    // 获取优惠宝用户信息
    async getUserInfo(bizcardInfo) {
      const BIOption = await this.getWxSession()
      const { status, data, message } = await this.$http(
        'activity/getPromotionUserInfo',
        {
          name: this.userInfo.name,
          mobile: this.userInfo.mobile,
          openid: BIOption.openid,
          unionid: BIOption.unionid,
          nickName: bizcardInfo?.name || this.userInfo.name,
          avatarUrl: bizcardInfo?.avatar || this.handlePath(this.userInfo.picture)
        },
        {
          headers: {
            appid: env.appid
          },
          hasToast: false
        }
      )
      if (status) {
        return data
      } else {
        this.$Toast('获取活动用户失败: ' + message)
        return null
      }
    },
    // 获取当前正在进行中的活动
    async getActivity() {
      try {
        const { status, message, data } = await this.$http('activity/getBusinessUserAvailableActivityList', {
          activityName: '',
          ucUserId: this.userInfo.id,
          orgId: this.userInfo.orgId,
          mobile: this.userInfo.mobile,
          status: 1,
          pageNo: 1,
          pageSize: 20,
          userId: this.activityUser?.user?.id
        })
        if (!status) {
          return this.$Toast(message)
        }
        this.activityList = (data.records || [])
          .map((item) => {
            item.startDt = new Date(item.startTime).getTime()
            item.endDt = new Date(item.endTime).getTime()
            item.startDate = this.$u.timeFormat(item.startDt, 'yyyy.mm.dd')
            item.endDate = this.$u.timeFormat(item.endDt, 'yyyy.mm.dd')
            return item
          })
          .sort((a, b) => {
            return b.startDt - a.startDt
          })
      } catch (err) {}
    },
    async init() {
      // 获取优惠宝用户数据
      const activityUser = await this.getUserInfo(this.callingCardInfo)
      if (activityUser) {
        this.activityUser = activityUser
        this.getActivity()
      }
    }
  }
}
</script>

<style lang="scss" scoped></style>
