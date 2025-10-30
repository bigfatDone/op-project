<template>
  <view class="group-info-mask">
    <u-popup :show="showPopup" round="8" mode="center" :safeAreaInsetBottom="false">
      <view class="group-info">
        <view class="close-icon" @click="closePopup">
          <u-icon name="close" size="20px" color="#b4b6ba"></u-icon>
        </view>
        <view class="popup-title">集团新资讯</view>
        <view class="image" v-if="articleInfo.coverImage">
          <sl-image-custom
            width="100%"
            height="360rpx"
            mode="aspectFit"
            :src="handlePath(articleInfo.coverImage || DEFAULT_NO_DATA_IMAGE, 720)"
          ></sl-image-custom>
        </view>
        <view class="title">{{ articleInfo.title }}</view>
        <view class="btn-box">
          <view class="btn close" @click="closePopup">关闭{{ seconds > 0 ? `(${seconds}s)` : '' }}</view>
          <view class="btn confirm" @click="jumpToMore">更多资讯>></view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import weixin from '@/libs/weixin'
import env from '@/utils/env'
export default {
  data() {
    return {
      catalogIdObj: {
        PRO: '883329112344928256',
        UAT: '883314389439651840'
      },
      showPopup: false,
      DEFAULT_NO_DATA_IMAGE,
      seconds: 10,
      articleInfo: {},
      timer: null
    }
  },
  watch: {
    seconds: {
      handler(n) {
        if (n === 0) {
          clearInterval(this.timer)
        }
      },
      immediate: true
    },
    // 禁用页面滚动
    showPopup: {
      deep: true,
      handler(value) {
        wx.setPageStyle({
          style: {
            overflow: value ? 'hidden' : 'unset'
          }
        })
      }
    }
  },
  methods: {
    handlePath,
    show() {
      this.showPopup = true
    },
    closePopup() {
      if (this.seconds > 0) {
        return
      }
      this.showPopup = false
      this.$emit('close')
    },
    jumpToMore() {
      this.requestSubscribeMessage()
    },
    // 显示集团资讯订阅提醒操作
    requestSubscribeMessage() {
      const templateIdList = [weixin.wxTmplIds.groupInfo]
      uni.requestSubscribeMessage({
        tmplIds: templateIdList,
        success: async (e) => {
          if (e[weixin.wxTmplIds.groupInfo] === 'accept') {
            try {
              const { status, message } = await this.$http('business/saveSubscribe', {
                customerId: this.userInfo.id,
                mainCustomerId: this.userInfo.mainUserId,
                templateIdList
              })
              if (!status) {
                this.loading = 'error'
                this.$Toast(message)
                return
              }
            } catch (error) {
              throw new Error(error)
            }
          }
        },
        complete: async () => {
          const { data } = await this.$http('business/selectArticleBelongCatalog', {
            id: this.articleInfo.id
          })
          this.$jumpTo({
            name: 'group-info',
            params: {
              articleId: this.articleInfo.id,
              catalogId: data?.id || ''
            }
          })
        }
      })
    },
    async init() {
      try {
        const { status, data, message } = await this.$http('common/getCommonReadStatus', {
          businessType: 'mcs_article_oppein_news'
        })
        if (!status) {
          this.$Toast(message)
          return
        }
        // 分三种状态，1返回null，弹窗，调用查询文章接口
        // 2返回是否过期，已过期，弹窗，调用查询
        // 3返回是否过期，未过期，不弹窗
        if (!data || (data && data.isExpired)) {
          this.getData()
        }
      } catch (error) {
        throw new Error(error)
      }
    },
    async saveStatus() {
      try {
        const { status, message } = await this.$http('customer/serviceNoReadSave', {
          businessType: 'mcs_article_oppein_news'
        })
        if (!status) {
          this.$Toast(message)
          return
        }
      } catch (error) {
        throw new Error(error)
      }
    },
    async getData() {
      try {
        const { status, data, message } = await this.$http('business/selectArticlePage', {
          isRemind: true,
          articleStatus: 'published',
          publishStartDt: new Date(new Date().setHours(0, 0, 0, 0)).getTime(),
          sortList: [
            {
              col: 'is_top',
              desc: true
            },
            {
              col: 'publish_dt',
              desc: true
            }
          ],
          catalogId: this.catalogIdObj[env.nodeEnvType],
          searchType: 'mtds_superguide',
          pageNo: 1,
          pageSize: 1
        })
        if (!status) {
          this.$Toast(message || '获取失败')
          return
        }
        if (data && data.records && data.records.length) {
          const articleInfo = data.records[0]
          articleInfo.content = JSON.parse(articleInfo.content)
          if (articleInfo.content.remindTime) {
            this.seconds = +articleInfo.content.remindTime || 10
          }
          this.timer = setInterval(() => {
            this.seconds--
          }, 1000)
          this.articleInfo = articleInfo
          this.$emit('show')
          this.saveStatus()
        }
      } catch (error) {
        throw new Error(error)
      }
    }
  }
}
</script>

<style scoped lang="scss">
.group-info-mask {
  .group-info {
    background: #fff;
    width: 670rpx;
    box-sizing: border-box;
    border-radius: 16rpx;
    .close-icon {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      padding: 24rpx 24rpx 10rpx 0;
    }
    .popup-title {
      text-align: center;
      font-size: 40rpx;
      font-weight: 600;
      color: #333;
    }
    .image {
      margin-top: 40rpx;
    }
    .title {
      font-size: 28rpx;
      font-weight: 400;
      color: #333;
      text-align: center;
      padding: 44rpx 50rpx;
      box-sizing: border-box;
    }
    .btn-box {
      padding: 0 24rpx 60rpx 24rpx;
      display: flex;
      align-items: center;
      justify-content: space-between;
      .btn {
        width: 300rpx;
        height: 90rpx;
        text-align: center;
        line-height: 90rpx;
        border-radius: 50rpx;
      }
      .close {
        border: 1rpx solid #ccc;
        color: #666;
      }
      .confirm {
        background: #4378ff;
        color: #fff;
      }
    }
  }
}
</style>
