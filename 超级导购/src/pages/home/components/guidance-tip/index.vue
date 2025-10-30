<template>
  <!-- 添加到我的小程序指引 -->
  <view class="guidance-tip" :class="[message.arrow && 'arrow']" :style="guidanceTipStyle" v-if="message">
    <view class="guidance-tip-container op-flex op-flex-start op-flex-y-center">
      <view class="close_btn op-flex-xy-center op-p-t-10 op-p-b-10 op-p-r-10" @click="messageHandle('close')">
        <sl-icon name="guanbi2" color="#fff" size="18rpx"></sl-icon>
      </view>
      <view class="op-flex-center icon-box">
        <div v-if="message.num" class="num">{{ message.num }}</div>
        <img v-else class="icon_img" :src="iconSrc" />
      </view>
      <view class="guidance_txt op-flex-center op-m-r-20" @click="messageHandle('click')">
        <div class="animate">
          {{ message.text }}
        </div>
      </view>
      <view class="op-flex-end" v-if="message.rightIcon">
        <sl-icon :name="rightIcon" color="#fff" size="18rpx"></sl-icon>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { objectToStyle, isString, isObject, getOauth2AccessToken } from '@/utils/tools.js'
import env from '@/utils/env'
import { OP_DESIGNHOME_MP_APPID } from '@/utils/_var'

export default {
  data() {
    return {
      iconSrc: `${env.ossUrl}/MTDS/sale-tool-frontend/images/icons-img/daogou.png`,
      messageList: [], // 消息队列，先进先出。
      screenWidth: 360,
      popupHeight: 32,
      popupTop: 52,
      popupRight: 90
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    message() {
      return this.messageList.length ? this.messageList[0] : null
    },
    guidanceTipStyle() {
      return objectToStyle({
        height: `${this.popupHeight}px`,
        'line-height': `${this.popupHeight}px`,
        width: `calc(${this.screenWidth - this.popupRight + 'px'} - 24rpx)`,
        top: `${this.popupTop}px`,
        right: `${this.popupRight}px`
      })
    }
  },
  methods: {
    async messageAdd(obj) {
      // 往队列初始化消息功能，执行初始化
      if (this.messageList.some((x) => x.id === obj.id)) {
        // 判断相同id是否已存在
        return
      }
      let rs = true
      if (obj.init) {
        // 判断是否加入消息队列
        rs = await obj.init()
      }
      if (rs === false) {
        return
      } else if (isString(rs)) {
        obj.text = rs
      } else if (isObject(rs)) {
        obj = { ...obj, ...rs }
      }
      this.messageList.push(obj)
      this.messageTimeOut()
    },
    async messageHandle(type) {
      const obj = this.messageList[0]
      let rs = true
      if (obj.callback) {
        rs = await obj.callback(type, obj)
      }
      if (rs === false) {
        return
      }
      this.messageList.shift()
      clearTimeout(this.timmer)
      this.timmer = null
      this.messageTimeOut()
    },
    // 如果有超时关闭，则执行定时
    messageTimeOut() {
      if (!this.timmer && this.messageList.length && this.messageList[0].timeout) {
        this.timmer = setTimeout(async () => {
          await this.messageHandle('close')
          this.messageTimeOut()
        }, this.messageList[0].timeout)
      }
    },
    // 初始化弹出框大小
    async initPopup() {
      // 获取小程序关闭按钮的信息
      const menuButtonClient = wx.getMenuButtonBoundingClientRect()
      this.popupHeight = menuButtonClient?.height
      this.popupTop = menuButtonClient?.top
      this.popupRight = menuButtonClient?.width + 20
      this.screenWidth = wx.getSystemInfoSync().windowWidth
      await this.initGuidance()
      await this.initMessageRemind()
      await this.initTaskHandleMessage()
    },
    // 判断是否已经添加到我的小程序
    getIsAddedToMyMp() {
      return new Promise((resolve) => {
        wx.checkIsAddedToMyMiniProgram({
          success: (res) => {
            resolve(res.added)
          }
        })
      })
    },
    // 功能1：【【首页】新增“添加我的小程序”引导图标】https://www.tapd.cn/23181131/prong/stories/view/1123181131001141547
    async initGuidance() {
      if (!wx.checkIsAddedToMyMiniProgram) {
        // uni.showToast({ title: '当前微信版本过低，请升级到最新版本', icon: 'none', duration: 3000 })
        return false
      }
      const isAddedToMyMp = await this.getIsAddedToMyMp()
      if (isAddedToMyMp) {
        console.log('当前用户已经添加到我的小程序')
        return
      }
      await this.messageAdd({
        id: 'initGuidance',
        arrow: true,
        timeout: 10 * 1000,
        text: '添加到我的小程序，方便下次用',
        rightIcon: 'xiayibu',
        init: () => {
          const userInfoId = this.userInfo?.id
          if (!userInfoId) {
            return true
          }
          // 判断添加到我的小程序消息是否已经提示过 如没有添加 当天当前账号提示一次
          const addedToMyGuide = uni.getStorageSync('ADDED_TO_MY_GUIDE') || {}
          const nowDate = this.$u.timeFormat(new Date(), 'yyymmdd')
          const guideCloseDate = addedToMyGuide[userInfoId]
          return !!(!guideCloseDate || nowDate - guideCloseDate >= 1)
        },
        callback: () => {
          const userInfoId = this.userInfo?.id
          if (!userInfoId) {
            return
          }
          // 默认当天当前账号提示一次
          const addedToMyGuide = uni.getStorageSync('ADDED_TO_MY_GUIDE') || {}
          addedToMyGuide[userInfoId] = this.$u.timeFormat(new Date(), 'yyymmdd')
          uni.setStorageSync('ADDED_TO_MY_GUIDE', addedToMyGuide)
        }
      })
    },
    // 功能2：【【消息提醒】小程序首页增加新（潜）客、合同签订提醒】https://www.tapd.cn/23181131/prong/stories/view/1123181131001141564
    async initMessageRemind() {
      if (!this.userInfo) {
        return
      }
      const _this = this
      await this.messageAdd({
        id: 'initMessageRemind',
        text: '',
        num: 0,
        messageIds: [],
        init: async () => {
          const { status, data } = await this.$http('announcement/msgList', {
            sysPlatform: 'MTDS_SUPER_GUIDE',
            receiverId: this.userInfo?.id,
            msgStatus: 'NEW',
            pageNo: 1,
            pageSize: 100
          })
          if (status && data && data.records && data.records.length > 0) {
            // 查找活动海报更新消息数据
            const poster = data.records.find((item) => item.sysNode === 'POSTER_NOTIFY')
            if (poster) {
              // NOTE: 尽量避免在收费弹窗前弹出
              setTimeout(() => {
                this.$emit('activityPosterUpdate', poster)
              }, 100)
            }
            return {
              text: data.records[0].content,
              sysNode: data.records[0].sysNode,
              num: data.total > 1 ? data.total : 0,
              messageIds: data.records.map((x) => x.id),
              businessId: data.records[0].businessId,
              sysModule: data.records[0].sysModule
            }
          } else {
            return false
          }
        },
        async callback(type, obj) {
          if (type === 'click') {
            await _this.$http('announcement/msgRead', {
              messageIds: this.messageIds
            })
            if (obj?.sysModule === 'TCIM' && obj?.businessId) {
              // 打开im小程序
              uni.navigateToMiniProgram({
                appId: OP_DESIGNHOME_MP_APPID,
                path: obj.businessId + '&token=' + getOauth2AccessToken(),
                extraData: {},
                envVersion: env.envVersion,
                success(res) {
                  console.log('success', res)
                  if (res.errMsg === 'openMiniProgram:ok') {
                    // 打开成功
                  } else {
                    // 打开失败
                    this.$back()
                  }
                },
                fail(res) {
                  console.log('fail', res)
                }
              })
            } else {
              _this.$jumpTo('announcement-list')
            }
          }
        }
      })
    },
    // 功能3：标准流程任务办理提醒 https://www.tapd.cn/42063545/prong/stories/view/1142063545001155795
    async initTaskHandleMessage() {
      if (!this.userInfo) {
        return
      }
      const _this = this
      await this.messageAdd({
        id: 'initMessageRemind',
        text: '',
        num: 0,
        messageIds: [],
        init: async () => {
          const { status, data } = await this.$http('announcement/msgList', {
            sysPlatform: 'MTDS',
            sysModule: 'TASK',
            sysNode: 'TASK_NEW_MINI_PROGRAM_INNER',
            receiverId: this.userInfo?.id,
            msgStatus: 'NEW',
            // orderDescs: {
            //   col: 'create_dt'
            // },
            pageNo: 1,
            pageSize: 100
          })
          if (status && data && data.records && data.records.length > 0) {
            return {
              text: data.records[0].content,
              sysNode: data.records[0].sysNode,
              businessId: data.records[0].businessId,
              num: data.total > 1 ? data.total : 0,
              messageIds: data.records.map((x) => x.id)
            }
          } else {
            return false
          }
        },
        async callback(type, item) {
          if (type === 'click') {
            await _this.$http('announcement/msgRead', {
              messageIds: this.messageIds
            })

            const { onClick, extInfo } = JSON.parse(item?.businessId) || {}
            if (onClick && onClick === 'jump_standard_process_handle') {
              const params = {
                taskId: extInfo?.taskId,
                orderId: extInfo?.orderId,
                standardNodeCode: extInfo?.standardNodeCode,
                standardTaskCode: extInfo?.standardTaskCode,
                serviceId: extInfo?.serviceId,
                customerId: extInfo?.customerId,
                operateType: 'edit'
              }
              switch (extInfo?.standardTaskCode) {
                case 't_chuchi':
                  // 初尺
                  _this.$jumpTo({
                    name: 'standard-process-measure',
                    params
                  })
                  break
                case 't_fanganjiancha':
                  // 方案检查
                  _this.$jumpTo({
                    name: 'plan-inspect',
                    params
                  })
                  break
                case 't_hetongshentu':
                  // 防错技审
                  _this.$jumpTo({
                    name: 'standard-process-task-contractReviewDrawing',
                    params: { ...params, title: '合同审图' }
                  })
                  break
                case 't_hetongshenjia':
                  // 合同审价
                  _this.$jumpTo({
                    name: 'standard-process-task-contractReviewPrice',
                    params
                  })
                  break
                default:
                  break
              }
            }
          }
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.guidance-tip {
  position: fixed;
  z-index: 99;
  color: #fff;
  font-size: 24rpx;
  border-radius: 10rpx;
  background-color: rgba(0, 0, 0, 0.5);
  margin-left: 24rpx;

  &.arrow::after {
    content: '';
    border-top: 10rpx solid transparent;
    border-bottom: 10rpx solid transparent;
    position: absolute;
    border-left: 15rpx solid rgba(0, 0, 0, 0.5);
    width: 0;
    height: 0rpx;
    right: -15rpx;
    top: 50%;
    margin-top: -10rpx;
  }

  &-container {
    padding: 0 16rpx;
  }

  .close_btn {
    padding-right: 16rpx;
    border-right: 1rpx solid rgba(255, 255, 255, 0.5);
  }
  .icon-box {
    margin-left: 16rpx;
    margin-right: 4rpx;
    .num {
      background-color: red;
      font-size: 20rpx;
      height: 30rpx;
      line-height: 30rpx;
      width: 30rpx;
      border-radius: 50%;
      text-align: center;
      color: #fff;
    }
  }
  .icon_img {
    /* zoom: 0.1; */
    width: 1rem;
    height: 1rem;
  }
  .guidance_txt {
    overflow: hidden;
  }

  .animate {
    display: inline-block;
    white-space: nowrap;
    animation: 8s wordsLoop linear infinite normal;
  }

  @keyframes wordsLoop {
    0% {
      transform: translateX(100%);
      -webkit-transform: translateX(100%);
    }
    100% {
      transform: translateX(-100%);
      -webkit-transform: translateX(-100%);
    }
  }

  @-webkit-keyframes wordsLoop {
    0% {
      transform: translateX(100%);
      -webkit-transform: translateX(100%);
    }
    100% {
      transform: translateX(-100%);
      -webkit-transform: translateX(-100%);
    }
  }
}
</style>
