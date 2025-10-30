<template>
  <!-- 助手对话面板 -->
  <view class="ai-assistant-panel">
    <view class="enter-old-version" @click="enterOldVersion">进入旧版全局搜索&nbsp;&gt;</view>
    <scroll-view class="ai-assistant-panel__content" :class="{ isRecord }" ref="ScrollViewRef" :scroll-top="scrollTop" scroll-y>
      <view class="questions-and-answers">
        <view :class="qa.type" v-for="(qa, index) in qaList" :key="index">
          <view class="avatar">
            <sl-image
              width="70rpx"
              height="70rpx"
              mode="widthFix"
              :showError="false"
              :showLoading="false"
              :src="qa.type === 'answer' ? systemAvatar : userAvatar"
            ></sl-image>
          </view>
          <view class="content">
            <text class="text-content" @click="copyContent(qa)">{{ qa.content }}</text>
            <view v-if="qa.type === 'answer' && qa.actionType === 'search' && qa.records">
              <view class="tabs-content op-flex op-flex-wrap" v-if="qa.tabs && qa.tabs.length > 1">
                <!--nav列表-->
                <view
                  v-for="(item, ti) in qa.tabs"
                  @click="searchResultBusinessTypeChange(qa, item.type)"
                  :key="ti"
                  :class="['item', qa.query.businessType === item.type && 'active']"
                >
                  <text class="item-text">{{ item.name }}</text>
                  <!-- <text class="item-text">({{ item.count }})</text> -->
                </view>
              </view>
              <view class="op-flex content-result-item" v-for="item in qa.records" :key="item.id" @click="goToDetail(item)">
                <sl-image v-if="item.coverImg" width="208rpx" height="156rpx" radius="10rpx" :src="item.coverImg" />
                <view class="content-result-item-detail">
                  <text class="content-result-item-title">{{ item.title }}</text>
                  <view class="content-result-item-tags op-flex">
                    <view class="content-result-item-tag-item" v-for="tag in item.tagNames" :key="tag">
                      <text class="content-result-item-tag-text">{{ tag }}</text>
                    </view>
                  </view>
                </view>
              </view>
              <view class="op-flex justify-between" style="margin-top: 20rpx">
                <view class="op-flex">
                  <view class="useful yes op-flex-xy-center" :class="{ active: qa.useful === 1 }" @click="setAnswerUseful(qa, 1)">
                    <u-icon name="thumb-up" size="28rpx" :color="qa.useful === 1 ? '#4378ff' : '#999'"></u-icon>
                    <text class="useful-text">是我想要的</text>
                  </view>
                  <view class="useful no op-flex-xy-center" :class="{ active: qa.useful === 0 }" @click="setAnswerUseful(qa, 0)">
                    <u-icon name="thumb-down" size="28rpx" :color="qa.useful === 0 ? '#4378ff' : '#999'"></u-icon>
                    <text class="useful-text">对我没用</text>
                  </view>
                </view>
                <view v-if="qa.query.pageNo !== qa.pages" class="content-change op-flex-xy-center" @click="searchResultNextPage(qa)">
                  <text class="content-change-text">换一批</text>
                  <u-icon name="reload" size="24rpx" color="#fff"></u-icon>
                </view>
                <view v-else>
                  <text class="useful-text">没有更多了~</text>
                </view>
              </view>
            </view>
            <view class="content-footer"></view>
          </view>
        </view>
        <view style="height: 1rpx"></view>
      </view>
    </scroll-view>
    <view class="version-tips">搜索引擎已接入AI大模型</view>
    <!-- 语音输入 -->
    <view class="ai-assistant-panel__footer position-relative" v-if="isRecord">
      <view class="record-title">{{ title }}</view>
      <view class="record-result">{{ partialResult || '...' }}</view>
      <view class="record-volume op-flex-xy-center">
        <view class="record-volume-line" v-if="isRecording" :style="{ width: volume * 200 + 'rpx' }"></view>
      </view>
      <view class="start-record-btn op-flex-xy-center" v-if="!isRecording" @click="startRecognize">
        <u-icon name="mic" size="48rpx" color="#fff"></u-icon>
        <text class="start-record-text">点击录音，说出您的需求</text>
      </view>
      <view class="start-record-btn op-flex-xy-center" v-else @click="endRecognize">
        <u-icon name="mic" size="48rpx" color="#fff"></u-icon>
        <text class="start-record-text">点击停止录音</text>
      </view>
      <view class="toggle-keyboard-btn op-flex-xy-center" @click="isRecord = !isRecord">
        <sl-icon name="keyboard-collapse" size="48rpx" color="#666"></sl-icon>
      </view>
    </view>
    <!-- 键盘输入 -->
    <view class="ai-assistant-panel__footer" v-else>
      <view class="input-box op-flex op-flex-xy-center">
        <!-- 输入框 -->
        <input
          class="input-box__input"
          type="text"
          v-model="inputValue"
          placeholder="请输入内容"
          placeholder-style="color: #999"
          confirm-type="send"
          confirm-hold
          :cursor-spacing="10"
          cursor-color="#999"
          :selection-end="-1"
          @confirm="sendMsg"
        />
        <!-- #ifdef APP-PLUS -->
        <!-- 语音输入切换按钮 -->
        <view class="toggle-record-btn op-flex-xy-center" @click="isRecord = !isRecord">
          <u-icon name="mic" size="48rpx" color="#999"></u-icon>
        </view>
        <!-- #endif -->
        <!-- 发送按钮 -->
        <view class="send-btn op-flex-xy-center" @click="sendMsg">
          <sl-icon name="fasong" size="36rpx" color="#fff"></sl-icon>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import { handlePathV2, isObject } from '@/utils/tools'
import { copyText } from '@/utils/uniapi'
import { Modal, Toast } from '@/utils/dialog'
const ossPath = `SPTLTV/images/common/`
const systemAvatar = handlePathV2({ path: ossPath + 'ai-header.png', ossIsPro: true })
const userAvatar = handlePathV2({ path: ossPath + 'my-header.png', ossIsPro: true })
const tabMapData = {
  PRODUCT: {
    name: '配套产品',
    type: 'PRODUCT',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  CLOUD_STROLL: {
    name: '云逛总部',
    type: 'CLOUD_STROLL',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  DESIGN_CASE: {
    name: '精品案例',
    type: 'DESIGN_CASE',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  LOCAL_CASE: {
    name: '本地案例',
    type: 'LOCAL_CASE',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  TEMPLATE_CASE: {
    name: '总部展厅',
    type: 'TEMPLATE_CASE',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  // 全景搜索不搜定制柜类
  // GUILEITUIJIAN_CASE: {
  //   name: '定制柜类',
  //   type: 'GUILEITUIJIAN_CASE',
  //   badge: {
  //     value: 0,
  //     bgColor: '#4367ff'
  //   },
  //   role: ''
  // },
  MATERIAL: {
    name: '装修话题',
    type: 'MATERIAL',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  BRAND_CULTURE: {
    name: '品牌介绍',
    type: 'BRAND_CULTURE',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  CERTIFICATE_MANUAL: {
    name: '证书相关',
    type: 'CERTIFICATE_MANUAL',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  CMS_VIDEO_RECOMMEND: {
    name: '视频专区',
    type: 'CMS_VIDEO_RECOMMEND',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  MEASURE_GAUGE: {
    name: '量尺素材',
    type: 'MEASURE_GAUGE',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  },
  COMMODITY_OBSOLETE_PRODUCT: {
    name: '淘汰产品',
    type: 'COMMODITY_OBSOLETE_PRODUCT',
    badge: {
      value: 0,
      bgColor: '#4367ff'
    },
    role: ''
  }
}
// const floatIcon = handlePathV2({ path: ossPath + 'ai-float-btn.png', ossIsPro: true })
export default {
  data() {
    return {
      isRecord: false,
      // title: '正在录音',
      partialResult: '',
      volume: 0,
      isRecording: false,
      inputValue: '',
      thinking: false,
      qaList: [
        {
          type: 'answer',
          content: '👋Hi，我是Al助手小欧，现已接入AI大模型，希望能帮你轻松获取案例/产品等内容，提供专业分析为你排忧解难~',
          actionType: 'hello'
        }
      ],
      scrollTop: 0,
      userAvatar,
      systemAvatar,
      query: {}
    }
  },
  computed: {
    title() {
      return !this.isRecording ? '请点击说话...' : '...倾听中...'
    }
  },
  methods: {
    getUuid() {
      return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = (Math.random() * 16) | 0,
          v = c === 'x' ? r : (r & 0x3) | 0x8
        return v.toString(16)
      })
    },
    enterOldVersion() {
      this.$jumpTo({
        name: 'overall-search',
        params: {
          placeholder: this.query.placeholder,
          type: ''
        }
      })
    },
    copyContent(qa) {
      // if (qa.type === 'answer') {
      //   return
      // }
      Modal({
        title: '复制文案',
        content: qa.content,
        confirmText: '复制',
        confirm: () => {
          copyText(qa.content)
        }
      })
    },
    async sendMsg() {
      if (this.thinking) {
        const texts = ['上一个问题正在思考中', '再问就爆炸', '我知道你很急但你先别急']
        Toast(Math.random() > 0.5 ? texts[0] : texts[Math.floor(Math.random() * texts.length)])
        return
      }
      if (!this.inputValue) {
        Toast('请输入内容')
        return
      }
      this.thinking = true
      this.qaList.push({
        type: 'question',
        content: this.inputValue
      })
      this.qaList.push({
        type: 'answer',
        content: '正在思考中...',
        actionType: 'thinking'
      })
      this.scrollTop = 99999 + this.qaList.length * 60 + Math.random() * 60
      const text = this.inputValue
      this.inputValue = ''

      const { status, data } = await this.$http('case/aiDialogueTextApi', { text, applySystem: 'super_guide', chatId: this.uuid })
      this.thinking = false
      if (status) {
        const lastAnswer = this.qaList[this.qaList.length - 1]
        if (lastAnswer.type === 'answer' && lastAnswer.actionType === 'thinking') {
          this.qaList.pop()
        }
        if (data?.actionType === 'search') {
          if (!data.records && data.counter && !data.businessType && !data.tabs) {
            if (!data.query) {
              data.query = { businessType: null, pageNo: 1, pageSize: 3 }
            }

            data.tabs = Object.keys(data.counter || {})
              .reduce((prev, next) => {
                if (!data.counter[next] || !tabMapData[next]) {
                  return prev
                }
                prev.push({ ...tabMapData[next], count: data.counter[next] })
                return prev
              }, [])
              .sort((a, b) => {
                // 配套产品需要排在首位
                if (a.type === 'PRODUCT') {
                  return -1
                }
                if (b.type === 'PRODUCT') {
                  return 1
                }
                // 淘汰产品需要排在最后
                if (a.type === 'COMMODITY_OBSOLETE_PRODUCT') {
                  return -1
                }
                if (b.type === 'COMMODITY_OBSOLETE_PRODUCT') {
                  return 1
                }

                return b.count - a.count
              })

            if (!data.tabs.length) {
              data.replyLanguage = '我没有找到相关的素材哦，您再试试别的;\n例如：帮我找一个带沙发的精品案例'
            } else {
              await this.searchResultBusinessTypeChange(data, data.tabs[0].type)
            }
          }
          this.qaList.push({
            type: 'answer',
            // content: data?.replyLanguage || JSON.stringify(data),
            content: data?.replyLanguage || '抱歉，我暂时无法理解你的问题',
            useful: null,
            ...data
          })
        } else if (data?.actionType === 'jump' && data?.dictCatalog?.expandPage) {
          this.qaList.push({
            type: 'answer',
            content: data?.replyLanguage || '正在为你跳转...',
            ...data
          })
          setTimeout(() => {
            let expandPage = { name: 'case-list' }
            try {
              expandPage = JSON.parse(data.dictCatalog.expandPage)
            } catch (error) {
              console.log('JSON.parse error', error)
            }
            this.$jumpTo(expandPage)
          }, 500)
        } else {
          this.qaList.push({
            type: 'answer',
            content: data?.replyLanguage || '抱歉，我暂时无法理解你的问题',
            actionType: 'error'
          })
        }
      } else {
        // this.qaList.pop()
        this.qaList.push({
          type: 'answer',
          content: '抱歉，我暂时无法理解你的问题',
          actionType: 'error'
        })
      }
      this.scrollTop = 99999 + this.qaList.length * 60 + Math.random() * 60
    },
    async setAnswerUseful(item, useful) {
      if (!item.id) {
        return
      }
      item.useful = useful
      const { status } = await this.$http('case/aiDialogueUsefulApi', {
        id: item.id,
        useful
      })
      // const { status } = await aiDialogueUsefulApi(item.id, useful)
      if (status) {
        item.useful = useful
      } else {
        item.useful = null
      }
    },
    async searchResultBusinessTypeChange(item, type) {
      item.query.businessType = type
      item.query.pageNo = 1

      const { status, data } = await this.$http('case/fullSearch', item.query)
      // const { status, data } = await fullSearch(item.query)
      if (!status) {
        return []
      }
      item.records = data.records
      item.pages = Math.ceil(data.total / item.query.pageSize)
      this.scrollTop = 99999 + this.qaList.length * 60 + Math.random() * 60
    },
    async searchResultNextPage(item) {
      if (item.query.pageNo >= item.pages) {
        return
      }
      item.query.pageNo++
      // const { status, data } = await fullSearch(item.query)
      const { status, data } = await this.$http('case/fullSearch', item.query)
      if (!status) {
        return []
      }
      item.records = data.records
      item.pages = Math.ceil(data.total / item.query.pageSize)
      this.scrollTop = 99999 + this.qaList.length * 60 + Math.random() * 60
    },
    // 跳转案例库详情
    goToDetail(item) {
      // 详情业务类型
      const _businessType = item.businessType || item.type

      let routeName = ''
      let params = {
        businessType: _businessType,
        marketClassify: this.marketClassify || item.marketClassify
      }

      // 投票
      if (item.showVote && item.votePermission) {
        params.vote = true
      }

      // 案例
      const isCase = ['DESIGN_CASE', 'TEMPLATE_CASE', 'LOCAL_CASE', 'KN_CASE', 'GUILEITUIJIAN_CASE'].includes(_businessType)

      // 产品
      const isProduct = ['PRODUCT', 'product', 'oboni_applet_product', 'oboni_applet_style'].includes(_businessType)

      if (['VIDEO', 'VIDEO_SEARCH'].includes(item.type) || _businessType === 'CMS_VIDEO_RECOMMEND') {
        // 视频跳转
        this.$jumpTo({
          name: 'video-list',
          params: {
            videoId: item.createDataSource || item.id,
            categoryId: item.categoryId,
            from: _businessType === 'CMS_VIDEO_RECOMMEND' ? 'overall' : ''
          }
        })
      } else if (item.type === 'FULL_VIEW') {
        // 720全景跳转
        if (!item.fullViewUrl) {
          return this.$Toast(`暂未配置720链接，无法跳转。`)
        }
        this.$jumpTo({
          name: 'h5',
          params: { page: encodeURIComponent(item.fullViewUrl), title: '720全景' }
        })
      } else if (['renovation_treasure_box'].includes(_businessType)) {
        // 装修百宝箱
        this.$jumpTo({
          name: 'decoration-treasure-box-detail',
          params: {
            articleId: item.createDataSource || item.id,
            categoryId: item.categoryId,
            businessType: item.businessType
          }
        })
      } else if (isCase) {
        // 案例详情
        routeName = this.landscape ? 'case-info-landscape' : 'case-info'
        params.caseId = item.createDataSource || item.id
        if (params.businessType === 'DESIGN_CASE') {
          params.isShowRelation = true
        }
        if (isObject(this.detailParams)) {
          params = { ...params, ...this.detailParams }
        }
      } else if (isProduct) {
        // 产品详情
        routeName = 'material-good-things-detail'
        if (['CMS_EHANDBOOK'].includes(item.source)) {
          routeName = 'material-kitchen-product-detail'
        }
        params.articleId = item.createDataSource || item.id
        params.categoryId = item.categoryId
        params.catalogPath = this.catalogPath
      } else {
        // 通用文章
        routeName = 'mcs-article-detail'
        params.articleId = item.createDataSource || item.id
        params.categoryId = item.categoryId
        params.shareToDownload = item.shareToDownload
        params.isOboli = item.isOboli
        params.isOboni = item.isOboni
        params.title = item.name || item.title || '详情'
      }

      this.$jumpTo({
        name: routeName,
        params: params
      })
    }
  },
  onLoad(query) {
    this.query = query
    this.uuid = this.getUuid()
  }
}
</script>
<style lang="scss" scoped>
.ai-assistant-panel {
  display: flex;
  flex-flow: column;
  justify-content: space-between;
  width: 100%;
  height: 100vh;
  overflow: hidden;

  &__content {
    // 100% - 顶部提示 - 底部提示 - 底部白色内框 - 输入框灰色内框 - 发送按钮高度
    height: calc(100% - 50rpx - 50rpx - 48rpx - 14rpx - 70rpx);
  }

  .answer,
  .question {
    display: flex;
    margin-bottom: 24rpx;
  }
  .avatar {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 70rpx;
    height: 70rpx;
    margin: 0 24rpx;
  }
  .content {
    position: relative;
    min-width: 70rpx;
    max-width: 600rpx;
    box-sizing: border-box;
    padding: 24rpx;
    font-size: 24rpx;
    line-height: 36rpx;
    background-color: #fff;
    border-radius: 24rpx;
    box-shadow: 0 2rpx 16rpx 0 #0000001a;
    .content-footer {
      position: absolute;
      top: 30rpx;
      width: 0;
      height: 0;
      border-top: 12rpx solid transparent;
      border-bottom: 12rpx solid transparent;
    }
  }
  .useful {
    margin-right: 24rpx;
    &-text {
      font-size: 20rpx;
      line-height: 36rpx;
      color: #999;
    }
    &.active /deep/ .u-icon {
      color: #4378ff;
    }
  }
  .content-change {
    padding: 0 12rpx;
    background-color: #4378ff;
    border-radius: 8rpx;
    &-text {
      margin-right: 6rpx;
      font-size: 20rpx;
      line-height: 36rpx;
      color: #fff;
    }
  }
  .answer {
    .content-footer {
      right: 100%;
      border-right: 12rpx solid #fff;
    }
  }
  .question {
    flex-flow: row-reverse;
    justify-content: right;
    .content {
      color: #fff;
      background-color: #4378ff;
    }
    .content-footer {
      left: 100%;
      border-left: 12rpx solid #4378ff;
    }
  }
  .text-content {
    word-break: break-all;
  }
  .tabs-content .item {
    padding: 0 12rpx;
    margin-top: 12rpx;
    margin-right: 12rpx;
    font-size: 20rpx;
    color: #333;
    border: 1rpx solid #ebebeb;
    border-radius: 8rpx;
    &.active {
      color: #fff;
      background-color: #4378ff;
    }
  }
  .content-result-item {
    margin-top: 12rpx;
    &-detail {
      flex: 1;
      margin-left: 12rpx;
    }
    &-title {
      font-family: PingFangSC-Medium;
      font-size: 24rpx;
      font-weight: 500;
      line-height: 28rpx;
      color: #333333;
      word-break: break-all;
    }
    &-tags {
      display: flex;
      flex-wrap: wrap;
      margin-top: 16rpx;
    }
    &-tag-item {
      padding: 0 12rpx;
      margin-right: 12rpx;
      margin-bottom: 8rpx;
      background: #e9efff;
      border-radius: 5rpx;
    }
    &-tag-text {
      font-family: PingFangSC-Regular;
      font-size: 18rpx;
      font-weight: 400;
      line-height: 24rpx;
      color: #5e84e7;
    }
  }
  &__footer {
    padding: 24rpx;
    background-color: #fff;
    border-bottom-left-radius: 24rpx;
    .input-box {
      width: 100%;
      padding: 7rpx 14rpx 7rpx 36rpx;
      background-color: #f7f6f6;
      border-radius: 42rpx;
      box-sizing: border-box;
      &__input {
        flex: 1;
      }
    }
    .toggle-record-btn {
      width: 48rpx;
      height: 48rpx;
      margin-right: 34rpx;
    }
    .send-btn {
      width: 70rpx;
      height: 70rpx;
      font-size: 24rpx;
      color: #fff;
      background-color: #4378ff;
      border-radius: 35rpx;
    }
    .record-title {
      font-size: 28rpx;
      color: #333;
      text-align: center;
    }
    .record-volume {
      height: 4rpx;
      margin: 20rpx 0;
    }
    .record-volume-line {
      height: 4rpx;
      background-color: #4378ff;
    }
    .record-result {
      font-size: 24rpx;
      color: #666;
      text-align: center;
    }
    .start-record-btn {
      width: 476rpx;
      height: 84rpx;
      margin: 0 auto;
      font-size: 28rpx;
      color: #fff;
      background-image: linear-gradient(90deg, #3881ff 0%, #5850ff 100%);
      border-radius: 42rpx;
    }
    .toggle-keyboard-btn {
      position: absolute;
      right: 30rpx;
      bottom: 30rpx;
    }
  }
}
.enter-old-version {
  text-align: right;
  padding: 0 24rpx;
  line-height: 50rpx;
  font-size: 24rpx;
  color: #666;
}
.version-tips {
  line-height: 50rpx;
  font-size: 20rpx;
  color: #999;
  text-align: center;
}
</style>
