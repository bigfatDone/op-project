<template>
  <view class="mask" v-if="showMask">
    <u-popup :show="showMask" mode="center" :customStyle="popupCustomStyle" @close="closeMask">
      <view class="mask-content-box op-bg-fff op-flex op-flex-column">
        <view class="mask-close-icon">
          <u-icon name="close" size="20" color="#9e9e9e" @tap="closeMask"></u-icon>
        </view>
        <view class="op-p-y-30">
          <u-text :text="contentObj.title" color="#000" :size="16" align="center" :bold="true"></u-text>
        </view>
        <view class="mask-content-box-item op-flex-shrink">
          <view style="height: 100%">
            <view v-if="contentObj.coverFileList && contentObj.coverFileList.length">
              <sl-image-custom
                v-for="img in contentObj.coverFileList"
                :key="img.id"
                width="100%"
                mode="widthFix"
                :radius="6"
                :isPreview="true"
                :src="handlePath(img.path, 750)"
                bgColor="transparent"
              ></sl-image-custom>
            </view>
            <view v-if="videoSrc" class="op-flex op-flex-center op-bg-000" @click="onVideoClick">
              <video
                id="myVideo"
                :src="handlePath(videoSrc)"
                :autoplay="true"
                :style="{
                  height: 'calc(100vw / 1.8)',
                  display: block
                }"
                play-btn-position="center"
              ></video>
            </view>

            <view class="op-p-y-lg" v-if="htmlContent">
              <rich-text :nodes="htmlContent"></rich-text>
            </view>
          </view>
        </view>
        <view class="op-p-y-lg">
          <view class="op-flex op-flex-between op-p-x-20">
            <view
              v-for="(btn, index) in buttonList"
              :key="index"
              class="mask-content-btn"
              :class="{ 'op-m-r-10': index !== buttonList.length - 1 }"
              :style="{ 'background-image': `url(${imageConfig.btnBg})` }"
              @click="operate(btn.key)"
            >
              {{ btn.label }}
            </view>
          </view>
          <view v-if="fileDownload" class="op-p-b-40">
            <u-text
              text="文件下载"
              color="#0e0c7c"
              :size="14"
              :bold="true"
              align="center"
              @tap="operate('fileDownload')"
              :custom-style="{ borderBottom: '1px solid #0e0c7c' }"
            ></u-text>
          </view>
        </view>
      </view>
    </u-popup>
    <view class="modal-mask" v-if="showModal">
      <view class="modal" style="top: calc(100vh / 2 - 100rpx)">
        <view class="op-p-y-30">
          <u-text :text="modalObj.title" color="#000" :size="16" :bold="true" align="center"></u-text>
          <u-text :text="modalObj.desc" color="#000" :size="16" :bold="true" align="center"></u-text>
        </view>
        <u-line></u-line>
        <view @click="closeModal" class="op-p-y-20">
          <u-text text="确定" color="#000" :size="15" align="center"></u-text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { getURLParameter, handlePath, isJSON, removeURLParameter, btnCollector, judgeRole, objectToStyle } from '@/utils/tools'
import { ACCESS_TOKEN } from '@/utils/_var.js'
import { Confirm } from '@/utils/dialog'
import { toLoginPage, switchTab } from '@/utils/uniapi.js'
import env from '@/utils/env'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/home`
const imageConfig = {
  bg: `${imageOssPath}/bg.png`,
  btn: `${imageOssPath}/btn.png`,
  btnBg: `${imageOssPath}/btn-bg.png`,
  video: `${imageOssPath}/video.mp4`,
  img: 'https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/CMS/Public/864204805747933184.jpg'
}

let menuButton = {}
//#ifdef MP-WEIXIN
menuButton = uni.getMenuButtonBoundingClientRect()
//#endif
export default {
  data() {
    return {
      modalObj: {
        title: '视频保存和复制话术成功',
        desc: '打开朋友圈上传视频分享'
      },
      imageConfig,
      showModal: false,
      contentObj: {},
      extendValue: {},
      buttonDefaultList: [
        { label: '查看详情', key: 'viewDetail' },
        { label: '转发好友', key: 'friendShare' },
        { label: '转发朋友圈', key: 'timelineShare' },
        { label: '文件下载', key: 'fileDownload' }
      ],
      buttonList: [],
      fileDownload: '',
      videoSrc: '',
      htmlContent: '',
      showMask: false,
      cmsID: ''
    }
  },
  computed: {
    ...mapGetters(['workPermissionsMapList', 'userInfo']),
    // 登录用户为集团人员 并且不在营销线下
    isGroupNotMarketingLine() {
      return this?.userInfo?.isGroupNotMarketingLine
    },
    popupCustomStyle() {
      const top = menuButton?.top || 12
      const height = menuButton?.height || 12
      const maxHeight = (top + height + 12) * 2
      return objectToStyle({
        borderRadius: '20rpx',
        overflow: 'hidden',
        'max-height': `calc(100% - ${maxHeight}px)`
      })
    }
  },
  methods: {
    ...mapActions(['getWorkUcPermissions']),
    handlePath(path, size = 1024) {
      return handlePath(path, size)
    },
    saveImg(src) {
      return new Promise((resolve) => {
        uni.downloadFile({
          url: src,
          success: (res) => {
            if (res.statusCode === 200) {
              uni.saveImageToPhotosAlbum({
                filePath: res.tempFilePath,
                success: () => {
                  resolve(true)
                }
              })
            }
          },
          fail: () => {
            resolve(false)
          }
        })
      })
    },
    //下载并保存文件
    async downloadImg(src, content) {
      //下载图片文件
      // const _this = this
      // uni.showLoading()
      // uni.downloadFile({
      //   url: src,
      //   success: (res) => {
      //     // console.log('kxj-previewImage:下载成功')
      //     if (res.statusCode === 200) {
      //       uni.hideLoading()
      //       uni.saveImageToPhotosAlbum({
      //         filePath: res.tempFilePath,
      //         success: () => {
      //           _this.modalObj.title = '图片保存和复制话术成功'
      //           _this.modalObj.desc = '打开朋友圈上传图片分享'
      //           _this.showModal = true
      //           this.$copyText(content, '话术')
      //         }
      //       })
      //     }
      //   },
      //   fail: function () {
      //     uni.hideLoading()
      //     uni.showToast({
      //       title: '图片下载失败',
      //       icon: 'none',
      //       duration: 1000
      //     })
      //   }
      // })
      uni.showLoading()
      const status = await this.saveImg(src)
      uni.hideLoading()

      if (status) {
        this.modalObj.title = '图片保存和复制话术成功'
        this.modalObj.desc = '打开朋友圈上传图片分享'
        this.showModal = true
        this.$copyText(content, '话术')
      } else {
        uni.showToast({
          title: '图片下载失败',
          icon: 'none',
          duration: 1000
        })
      }
    },
    // 下载视频
    uploadVideo() {
      let content = this.contentObj?.content || ''
      if (content) {
        content = content.replace(/<p>/g, '')
        content = content.replace(/<\/p>/g, '\n')
      }
      if (!this.videoSrc && !this.contentObj.coverFileList.length) {
        this.$copyText(content, '话术')
        return
      }
      if (!this.videoSrc) {
        this.contentObj.coverFileList &&
          this.contentObj.coverFileList.map((item) => {
            this.downloadImg(this.handlePath(item.path), content)
          })
        return
      }
      // 提醒用户下载中
      uni.showToast({ title: '下载中', icon: 'loading' })
      // 1 将远程文件下载到小程序的内存中
      uni.downloadFile({
        url: this.handlePath(this.videoSrc),
        success: (res) => {
          // 2 成功下载后而且状态码为200时将视频保存到本地系统
          if (res.statusCode === 200) {
            uni.saveVideoToPhotosAlbum({
              filePath: res.tempFilePath,
              success: () => {
                if (this.contentObj.coverFileList) {
                  this.contentObj.coverFileList.forEach((item) => this.saveImg(this.handlePath(item.path)))
                }
                this.modalObj.title = '视频保存和复制话术成功'
                this.modalObj.desc = '打开朋友圈上传视频分享'
                this.showModal = true
                this.$copyText(content, '话术')
                // this.$copyText(
                //   '#欧派品牌全球代言人胡歌\n欧派携手 @胡歌 一起\n以至臻品质满足你对家的想象\n陪你打造有质感的生活',
                //   '话术',
                //   false
                // )
              },
              fail: (err) => {
                console.error(err)
                // 如果是授权失败，则跳转授权设置页面
                if (err.errMsg === 'saveVideoToPhotosAlbum:fail auth deny') {
                  uni.showModal({
                    title: '提示',
                    content: '若点击不授权，将无法使用保存图像功能',
                    cancelText: '不授权',
                    cancelColor: '#999',
                    confirmText: '去授权',
                    confirmColor: '#f94218',
                    success: (res) => {
                      if (res.confirm) {
                        uni.openSetting({
                          success() {}
                        })
                      } else if (res.cancel) {
                        this.$Toast('已取消')
                      }
                    }
                  })
                }
              }
            })
            uni.hideLoading()
          }
          // 如果该资源不可下载或文件格式出错则提示用户
          else {
            uni.showToast({ title: '资源格式错误，请联系管理员' })
          }
        },
        fail: (err) => {
          // 下载失败提醒
          uni.hideLoading()
          uni.showToast({ title: '下载失败' })
        }
      })
    },
    onShareFriend() {
      let content = this.contentObj?.content || ''
      if (content) {
        content = content.replace(/<p>/g, '')
        content = content.replace(/<\/p>/g, '\n')
      }

      if (this.videoSrc) {
        uni.showToast({ title: '下载中', icon: 'loading' })
        uni.downloadFile({
          url: this.handlePath(this.videoSrc),
          success: (res) => {
            if (res.statusCode === 200) {
              this.$copyText(content, '话术')
              uni.shareVideoMessage({
                videoPath: res.tempFilePath,
                success() {},
                fail: console.error
              })
            } else {
              uni.showToast({ title: '资源格式错误，请联系管理员' })
            }
            uni.hideLoading()
          },
          fail: () => {
            uni.hideLoading()
            uni.showToast({ title: '下载失败' })
          }
        })
        return
      }

      if (this.contentObj.coverFileList && this.contentObj.coverFileList.length > 0) {
        uni.showToast({ title: '下载中', icon: 'loading' })
        uni.downloadFile({
          url: this.handlePath(this.contentObj.coverFileList[0].path),
          success: (res) => {
            if (res.statusCode === 200) {
              this.$copyText(content, '话术')
              uni.showShareImageMenu({ path: res.tempFilePath })
            } else {
              uni.showToast({ title: '资源格式错误，请联系管理员' })
            }
            uni.hideLoading()
          },
          fail: () => {
            uni.hideLoading()
            uni.showToast({ title: '下载失败' })
          }
        })
      }
    },
    show() {
      this.showMask = true
    },
    closeMask() {
      this.showMask = false
      this.$emit('closeMask')
    },
    closeModal() {
      this.showModal = false
    },
    // 初始化数据
    initData(obj) {
      this.getCmsQueryCommonInfoAnonymousById(obj.id)
    },
    // 获取cms数据
    async getCmsQueryCommonInfoAnonymousById(id) {
      try {
        const params = {
          infoIdList: [id]
        }
        this.cmsID = id
        uni.showLoading({ mask: true })
        const { status, data } = await this.$http('home/getCmsQueryCommonInfoAnonymousById', params, { hasToast: false })
        if (!status) {
          return
        }
        this.contentObj = data
        this.extendValue = data.extendInfo ? JSON.parse(data.extendInfo) : {}
        const list = this.extendValue.homeModalBtns && this.extendValue.homeModalBtns.filter((item) => item !== 'fileDownload')
        this.fileDownload = this.extendValue.homeModalBtns && this.extendValue.homeModalBtns.find((item) => item === 'fileDownload')
        this.buttonList = this.buttonDefaultList.filter((item) => list.includes(item.key))
        this.videoSrc = data.videoFileList?.length ? data.videoFileList[0].path : ''
        let htmlContent = data?.content || ''
        if (htmlContent) {
          htmlContent = htmlContent.replace(/<img src=\"\/\//g, '<img mode="widthFix" src="https://')
          htmlContent = htmlContent.replace(/<img/g, '<img style="width:100%;height:auto;display:flex"')
          htmlContent = htmlContent.replace(/<p/g, '<p style="text-align: center;font-size: 12px;padding-bottom: 4px;"')
        }
        this.htmlContent = htmlContent
        this.$emit('show')
        uni.hideLoading()
      } catch (error) {
        console.error('getCmsQueryCommonInfoAnonymousById error', error)
      }
    },
    operate(key) {
      if (key === 'friendShare') {
        this.onShareFriend()
      } else if (key === 'timelineShare') {
        this.uploadVideo()
      } else if (key === 'viewDetail') {
        this.carouselCommonJump({ data: this.contentObj, biType: 'popUpHome' })
      } else if (key === 'fileDownload') {
        this.$copyText(this.extendValue.homeModalDownLink, '文件下载地址', false, '文件下载链接复制成功，请打开浏览器复制链接下载')
        // 文件下载链接复制成功，请打开浏览器复制链接下载
      }
    },
    // 判断权限以及登录状态
    async verifyStatus({ role, permission }) {
      const accessToken = this.$storage.getItem(ACCESS_TOKEN)
      return new Promise(async (resolve) => {
        if (!accessToken) {
          Confirm({
            content: '用户未登录，当前功能包含公司内部资料及核心功能仅限于欧派集团及经销商员工使用, 是否去登录？',
            confirmText: '前往登录',
            cancelText: '暂不登录',
            confirm: () => {
              toLoginPage(true)
            }
          })
          return resolve({ verify: false })
        }

        // 判断是否存在UC配置权限
        if (permission) {
          await this.getWorkUcPermissions()
          if (!this.workPermissionsMapList[permission]) {
            this.$Toast('功能正在开发中，敬请期待')
            return resolve({ verify: false })
          }
        }

        // 集团人员非营销线下的账号需要判断角色是否存在
        if (this.isGroupNotMarketingLine && role && !judgeRole(role)) {
          this.$Toast('您暂无权限查看，请OA发送邮件给何运兰申请开通。')
          return resolve({ verify: false })
        }

        resolve({ verify: true })
      })
    },
    // 跳转
    async handleJumpTo(item, biType, params, jumpToType) {
      const { verify } = await this.verifyStatus({ permission: item?.permission, role: item?.role })
      if (!verify) {
        return
      }

      if (!item.routeName && !item.routePath) {
        console.error('handleJumpTo', '路由不存在')
        return
      }

      // 点击事件埋点
      await btnCollector(`sale-tool-home-${biType}`)

      // switchTab跳转
      if (jumpToType === 'switchTab') {
        switchTab(item.routeName)
        return
      }

      // H5嵌入跳转
      if (item.isH5) {
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(`${item.routeName}`),
            title: item.title,
            opCollectId: item?.opCollectId || ''
          }
        })
        return
      }

      // 根据路由path跳转
      if (item.routePath) {
        this.$jumpTo({ url: item.routePath, params, type: jumpToType })
        return
      }

      // 根据路由name跳转
      this.$jumpTo({ name: item.routeName, params, type: jumpToType })
    },
    // 轮播模块公共跳转处理 兼容多种格式
    carouselCommonJump({ data, biType }) {
      console.log(data, biType)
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
      if (!data || !data.extendInfo) {
        return
      }

      const extendInfo = isJSON(data.extendInfo) ? JSON.parse(data.extendInfo) : {}
      const _toMpRoute = extendInfo?.toMpRoute
      const _jumpHref = extendInfo?.jumpHref

      const _otherMpAppid = extendInfo?.other_mp_appid
      const _otherMpPage = extendInfo?.other_mp_page
      const _otherMpType = extendInfo?.other_mp_type

      // 其他小程序跳转
      if (_otherMpAppid && _otherMpPage) {
        const otherMpPage = `${_otherMpPage}?mtdsUserId=${this.userInfo.id}&opSourceCode=${env.subAppCode}`
        const otherMpPageQuery = getURLParameter(_otherMpPage)
        const extraData = {
          ...otherMpPageQuery,
          id: otherMpPageQuery?.id || this.cmsID,
          fromApplication: 'sale-tool',
          mtdsPositionType: this.userInfo?.positionType || '',
          openType: 'appMessage',
          shareType: 'mcs-article-detail'
        }

        console.log(otherMpPageQuery)
        if (_otherMpType === 'openEmbeddedMiniProgram') {
          uni.openEmbeddedMiniProgram({
            appId: _otherMpAppid,
            path: otherMpPage,
            envVersion: env.envVersion,
            extraData,
            success: () => {},
            fail: (error) => {
              console.error('openEmbeddedMiniProgram', error)
              this.$Toast('小程序打开失败')
            }
          })
        } else {
          uni.navigateToMiniProgram({
            appId: _otherMpAppid,
            path: otherMpPage,
            envVersion: env.envVersion,
            extraData,
            success: () => {},
            fail: (error) => {
              console.error('navigateToMiniProgram', error)
              this.$Toast('小程序跳转失败')
            }
          })
        }
        console.info(`%c跳转应用： ${_otherMpAppid !== 'wx3713b1d8b100b0be' ? '欧铂丽门户小程序' : '会员中心小程序'}`)
        console.info(`%c生成海报分享 sharePage： ${otherMpPage}`)
        console.info(`%c生成海报分享 extraData： ${JSON.stringify(otherMpPageQuery)}`)

        return
      }

      // 判断小程序跳转路径是否存在
      if (_toMpRoute) {
        const mpUrlQuery = getURLParameter(_toMpRoute)
        extendInfo.toMpRoute = removeURLParameter(_toMpRoute)
        const tatBar = ['/pages/home/index', '/pages/findpage/index', '/pages/my/index']
        // 判断是否tabBar
        // SALE-TOOL-GROUP-CPZQ
        if (tatBar.includes(_toMpRoute)) {
          // const role = _toMpRoute === '/pages/good-things/index' ? 'SALE-TOOL-GROUP-CPZQ' : ''
          this.handleJumpTo(
            { routeName: extendInfo.toMpRoute, title: data.title || '超级导购工具', role: '' },
            biType,
            mpUrlQuery,
            'switchTab'
          )
          return
        }
        this.handleJumpTo({ routePath: extendInfo.toMpRoute, title: data.title || '超级导购工具' }, biType, mpUrlQuery)
        return
      }

      // 跳转到H5公共嵌入页面
      if (_jumpHref) {
        this.handleJumpTo(
          {
            isH5: true,
            routeName: _jumpHref,
            showHead: true,
            title: data.title || '超级导购工具',
            opCollectId: 'sale-tool-page-h5-home-carouse'
          },
          'homeCarouse'
        )
      }
    },
    onVideoClick() {
      const videoContext = uni.createVideoContext('myVideo', this)
      videoContext.requestFullScreen()
    }
  }
}
</script>

<style lang="scss" scope>
.mask {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  height: 100vh;
  z-index: 99999;
  overflow: hidden;
  background: #000000b3;
  .mask-close-icon {
    position: absolute;
    right: 12rpx;
    top: 12rpx;
  }
  .mask-content-box {
    width: calc(100vw - 72rpx);
    height: 100%;
  }
  .mask-content-box-item {
    overflow: auto;
    padding: 0 24rpx;
  }
  .mask-content-btn {
    background-position: center 0px;
    background-size: cover;
    background-repeat: no-repeat;
    min-width: 120rpx;
    font-size: 28rpx;
    flex: 1;
    text-align: center;
    color: white;
    background: #0e0c7c;
    border-radius: 40rpx;
    line-height: 65rpx;
  }
}
.modal {
  background: white;
  position: fixed;
  width: 560rpx;
  left: calc(50% - 280rpx);
  border-radius: 20rpx;
}
.modal-mask {
  position: absolute;
  left: 0;
  top: 0;
  right: 0;
  height: 100vh;
  z-index: 999999;
  overflow: hidden;
  background: #000000b3;
}
</style>
