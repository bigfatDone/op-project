<template>
  <!-- 需求变更 -->
  <view class="plan-alteration__detail op-flex-column op-flex">
    <listPick @confirm="emitPick" :serviceId="params.serviceId"></listPick>
    <view class="alteration-container op-flex-1">
      <sl-scroll-list
        ref="scrollList"
        :customStyle="{ height: '100%' }"
        :list="dataList"
        :total="total"
        :loading="loading"
        @reachBottom="reachBottom"
      >
        <template slot="content" v-if="dataList.length">
          <view class="op-card op-m-t-lg" v-for="(item, index) in dataList" :key="index">
            <view class="card-item">
              <view class="card-item-space op-m-b-20 op-flex">
                <view class="op-flex-y-center op-m-r-20"><sl-icon size="34rpx" name="kongjian" color="#333333"></sl-icon></view>
                <view class="op-flex-y-center op-font-34">空间：{{ item.spaceStr || '' }}</view>
              </view>

              <view class="card-item-chat op-m-b-20" v-if="item.content && item.content.length">
                <view>
                  <view class="card-item-space op-flex">
                    <view class="op-flex-y-center op-m-r-20"><sl-icon size="34rpx" name="qunliao" color="#333333"></sl-icon></view>
                    <view class="op-flex-y-center">聊天内容</view>
                  </view>
                </view>

                <view class="card-item-chat-wrap op-m-t-20 op-p-y-10 op-p-x-20">
                  <view class="card-item-chat-wrap-top"></view>
                  <view v-for="C in handleContent(item)" :key="C.ID">
                    <view class="card-item-chat-customer op-m-b-10" v-if="C.userType === 'B'">
                      <view class="card-item-chat-customer-name">{{ C.nick }}：</view>
                      <view class="card-item-chat-customer-msg">
                        <view v-if="C.type === 'text'" class="op-m-b-10">{{ C.value }}</view>
                        <view v-else-if="C.type === 'file'">
                          <sl-upload v-model="C.value" :disabled="true"></sl-upload>
                        </view>
                        <view v-else-if="C.type === 'image'">
                          <sl-image-custom
                            width="146rpx"
                            height="146rpx"
                            :src="C.value"
                            :isPreview="true"
                            :deletable="false"
                            :disabled="true"
                          ></sl-image-custom>
                        </view>
                        <view v-else-if="C.type === 'video'">
                          <sl-video videoWidth="100%" videoHeight="220rpx" :isShow="true" :src="C.value"></sl-video>
                        </view>
                        <view v-else-if="C.type === 'audio'">
                          <view style="width: 60rpx" class="op-flex op-flex-xy-center">
                            <sl-recorder :multiple="true" :disabled="true" :value="[{ path: C.value.url }]"></sl-recorder>
                          </view>
                        </view>
                        <view v-else-if="C.type === 'emote'" class="op-m-b-10" style="color: #f2f3f5">
                          {{ C.value }}
                        </view>
                      </view>
                    </view>

                    <view class="card-item-chat-position" v-if="C.userType === 'C'">
                      <view class="card-item-chat-position-name">{{ C.nick }}：</view>
                      <view class="card-item-chat-position-msg">
                        <view v-if="C.type === 'text'" class="op-m-b-10">{{ C.value }}</view>
                        <view v-else-if="C.type === 'file'">
                          <sl-upload v-model="C.value" :disabled="true"></sl-upload>
                        </view>
                        <view v-else-if="C.type === 'image'">
                          <sl-image-custom
                            width="146rpx"
                            height="146rpx"
                            :src="C.value"
                            :isPreview="true"
                            :deletable="false"
                            :disabled="true"
                          ></sl-image-custom>
                        </view>
                        <view v-else-if="C.type === 'video'">
                          <sl-video videoWidth="100%" videoHeight="220rpx" :isShow="true" :src="C.value"></sl-video>
                        </view>
                        <view v-else-if="C.type === 'audio'">
                          <view style="width: 60rpx" class="op-flex op-flex-xy-center">
                            <sl-recorder :multiple="true" :disabled="true" :value="[{ path: C.value.url }]"></sl-recorder>
                          </view>
                        </view>
                        <view v-else-if="C.type === 'emote'" class="op-m-b-10 op-font-24">[{{ C.value }}]</view>
                      </view>
                    </view>
                  </view>

                  <view class="op-m-t-20 op-m-b-10" v-if="item.content && item.content.length && item.content.length > 3">
                    <view class="op-flex op-flex-end op-font-24" @click="showAllChange(item)">
                      <u-icon
                        size="24rpx"
                        :label="item.showAll ? '收起' : '全部'"
                        labelPos="left"
                        labelSize="24rpx"
                        labelColor="#4378FF"
                        :name="item.showAll ? 'arrow-up' : 'arrow-down'"
                        color="#4378FF"
                      ></u-icon>
                    </view>
                  </view>
                </view>
              </view>

              <view class="card-item-record op-m-b-20">
                <view class="card-item-space op-m-b-20 op-flex">
                  <view class="op-flex-y-center op-m-r-20"><sl-icon size="34rpx" name="jilu" color="#333333"></sl-icon></view>
                  <view class="op-flex-y-center op-font-34">记录内容</view>
                </view>

                <view class="card-item-record-wrap op-p-y-10 op-p-x-20">
                  <view class="card-item-record-name">{{ item.creator }}：</view>
                  <view class="card-item-record-info">
                    <view class="op-m-b-20">{{ item.remark }}</view>
                    <view class="op-m-r-10 op-flex">
                      <view class="op-flex-start op-m-r-20" v-for="(img, imgIndex) in item.picAttachments" :key="imgIndex">
                        <sl-image-custom
                          width="146rpx"
                          height="146rpx"
                          :src="img.ossKey || img.path"
                          :isPreview="true"
                          :deletable="false"
                          :disabled="true"
                        ></sl-image-custom>
                      </view>
                    </view>
                    <sl-recorder :multiple="true" :disabled="true" :value="item.voiceAttachments"></sl-recorder>
                  </view>
                </view>
              </view>

              <view class="op-flex op-flex-between op-flex-y-center op-p-t-10 op-p-b-30 op-font-30 op-color-333">
                <view class="op-flex">是否实现</view>
                <view class="op-flex" v-if="item.realize === null">
                  <u-radio-group
                    v-model="item.realize"
                    activeColor="#4378FF"
                    :size="16"
                    iconPlacement="left"
                    @change="(ev) => realizeChange(ev, item)"
                  >
                    <u-radio :name="true" label="是"></u-radio>
                    <view class="op-m-r-40"></view>
                    <u-radio :name="false" label="否"></u-radio>
                  </u-radio-group>
                </view>
                <view class="op-flex" v-else>{{ item.realize ? '已实现' : '已拒绝' }}</view>
              </view>

              <view><u-line color="#F2F2F2"></u-line></view>

              <view class="op-flex op-flex-xy-center op-p-t-40 op-p-b-20" @click="toDetail(item)">
                <u-icon
                  size="30rpx"
                  label="查看详情"
                  labelPos="left"
                  labelSize="30rpx"
                  labelColor="#4378FF"
                  name="arrow-right"
                  color="#4378FF"
                ></u-icon>
              </view>
            </view>
          </view>
        </template>
      </sl-scroll-list>
    </view>
    <view class="alteration-footer" v-if="query.operateType !== 'detail'">
      <u-button type="primary" shape="circle" icon="plus" text="新增记录" @click="addPlanAlteration"></u-button>
    </view>
  </view>
</template>

<script>
import { handlePath, formatDate } from '@/utils/tools'
import { handleCopy } from '@/utils/uniapi'
import listPick from './components/listPick'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import env from '@/utils/env'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/attachment-format/`
export default {
  components: {
    listPick
  },
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE,
      radioVal: null,
      params: {
        serviceId: '',
        brand: '',
        category: '',
        source: '',
        spaceCode: '',
        pageNo: 1,
        pageSize: 10
      },
      dataList: [],
      query: {},
      total: 0,
      loading: 'success',
      innerAudioContext: null,
      audioIsPlay: false,
      audioPlayUrl: ''
    }
  },
  computed: {},
  methods: {
    handlePath,
    formatDate,
    addPlanAlteration() {
      this.$jumpTo({
        name: 'plan-taskalteration-add',
        params: this.query
      })
    },
    async realizeChange(val, item) {
      const { status, message } = await this.$http('standardProcess/updateDemandChange', { id: item.id, realize: val })
      if (!status) {
        this.$Toast(message)
      }
      this.getList()
    },
    emitPick(key, value) {
      if (key === 'brandCategorys') {
        this.params.brand = value.brand
        this.params.category = value.category
      } else if (key === 'spaceCode') {
        const selectList = JSON.parse(JSON.stringify(value))
        this.params.spaceCodeList = selectList.map((item) => item.spaceCode)
        this.params.twoSpaceCodeList = selectList.map((item) => item.twoSpaceCode)
      } else {
        this.params[key] = value
      }
      this.getList()
    },
    toDetail(item) {
      this.$storage.setItem('DEMAND_CHANGE_ITEM', item)
      this.$jumpTo({ name: 'plan-taskalteration-detail', params: {} })
    },
    showAllChange(item) {
      item.showAll = !item.showAll
      this.handleContent(item)
    },
    handleContent(item) {
      return item.showAll || (item.content && item.content.length <= 3) ? item.content : item.content.slice(0, 3)
    },
    async getList(pageNo = 1) {
      pageNo === 1 && (this.dataList = [])
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      this.params.pageNo = pageNo
      try {
        const { status, data, message } = await this.$http('standardProcess/getPlanAlteration', {
          ...this.params
        })
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '列表获取失败')
          return
        }
        if (!data.records.length) {
          this.dataList = []
        } else {
          const records = data.records.map((item) => {
            return {
              ...item,
              showAll: false,
              spaceStr: item.demandRecordDetailList.map(({ twoSpaceName }) => twoSpaceName).join('/'),
              content: this.getContent(item.content)
            }
          })
          if (pageNo === 1) {
            this.dataList = records
          } else {
            this.dataList = this.dataList.concat(records)
          }
        }
        this.total = data.total

        const detail = this.$storage.getItem('DEMAND_CHANGE_ITEM') || {}
        detail?.id &&
          this.dataList.forEach((item) => {
            if (detail && detail.id === item.id) {
              this.$storage.setItem('DEMAND_CHANGE_ITEM', item)
              uni.$emit('refresh_demand_detail')
            }
          })
      } catch (error) {
        throw new Error(error)
      }
    },
    getContent(data) {
      const content = data ? JSON.parse(data) : []
      const newContent = []
      content.forEach((item) => {
        // 文字
        if (item.payload?.text) {
          newContent.push({
            ...item,
            type: 'text',
            value: item.payload?.text
          })
        }
        // 附件
        if (item.payload?.fileUrl) {
          newContent.push({
            ...item,
            type: 'file',
            value: item.payload?.fileUrl
          })
        }
        // 图片
        if (item.payload?.imageInfoArray && item.payload?.imageInfoArray.length) {
          newContent.push({
            ...item,
            type: 'image',
            value: item.payload?.imageInfoArray[0]['imageUrl']
          })
        }
        // 视频
        if (item.payload?.remoteVideoUrl) {
          newContent.push({
            ...item,
            type: 'video',
            value: item.payload?.remoteVideoUrl
          })
        }
        // 语音
        if (item.payload?.remoteAudioUrl) {
          newContent.push({
            ...item,
            type: 'audio',
            value: {
              name: item.payload?.second,
              url: item.payload?.remoteAudioUrl,
              play: false
            }
          })
        }
        // 表情
        if (item.payload?.data) {
          newContent.push({
            ...item,
            type: 'emote',
            value: '表情不支持显示'
          })
        }
      })
      return newContent
    },
    playAudio(content) {
      // 重置所有音频的播放状态
      this.dataList.forEach((item) => {
        item.content.forEach((items) => {
          if (items.type === 'audio') {
            items.value.play = false
          }
        })
      })
      // 判断音频是否播放中
      if (this.audioIsPlay) {
        // 如果是，判断当前点击的音频是否等于播放中的音频
        if (this.audioPlayUrl === content.url) {
          // 如果点击的音频和播放中的音频相同，停止播放
          this.innerAudioContext.stop()
          this.innerAudioContext.src = ''
          this.audioIsPlay = false
          this.audioPlayUrl = ''
        } else {
          // 如果点击的音频和播放中的音频不同，停止播放，转播新点击的音频
          this.innerAudioContext.src = content.url
          this.audioPlayUrl = content.url
          this.innerAudioContext.play()
          content.play = true
        }
      } else {
        this.innerAudioContext.src = content.url
        this.innerAudioContext.play()
        this.audioPlayUrl = content.url
        this.audioIsPlay = true
        content.play = true
      }
      this.innerAudioContext.onPlay(() => {})
      this.innerAudioContext.onEnded(() => {
        this.audioIsPlay = false
        this.audioPlayUrl = ''
        content.play = false
      })
    },
    copyFileUrl(url) {
      console.log(url)
      handleCopy(url)
    },
    getSuffixImage(ossKey) {
      if (!ossKey) {
        return ''
      }
      const ossKeyArr = ossKey.split('.')
      const suffix = ossKeyArr[ossKeyArr.length - 1]
      const SUFFIX = suffix.toUpperCase()
      let path = ''
      path = imageOssPath + SUFFIX + '.png'
      return this.handlePath(path || DEFAULT_NO_DATA_IMAGE, 720)
    },
    reachBottom() {
      this.getList(this.params.pageNo + 1)
    }
  },
  onLoad(query) {
    this.params.serviceId = query.serviceId
    this.query = query
    this.getList()
    uni.$on('fresh', () => {
      this.getList()
    })
    uni.$on('fresh_demand_list', () => {
      this.getList()
    })
    this.innerAudioContext = uni.createInnerAudioContext()
  },
  onUnload() {
    uni.$off('fresh')
    uni.$off('fresh_demand_list')
  }
}
</script>
<style lang="scss" scoped>
@import './scss/cardItem.scss';
.plan-alteration__detail {
  height: 100vh;
  overflow: hidden;
  .info {
    font-size: 26rpx;
    font-weight: 400;
    color: #666666;
    line-height: 37rpx;
    margin-top: 24rpx;
  }
  .cell-group {
    box-sizing: border-box;
    padding: 24rpx 0;
    font-size: 30rpx;
    color: #303133;
  }
  .cell-title {
    padding-right: 35rpx;
  }
  .cell-image-box {
    border: 1px solid #f2f2f2;
    background-color: #dedede;
    &.radius {
      border-radius: 100%;
    }
  }
  .cell-content-right {
    font-size: 30rpx;
    font-weight: 400;
    color: #666;
  }
  .alteration-container {
    overflow: scroll;
  }
  .alteration-footer {
    padding: 30rpx 60rpx;
  }
  .space-content {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
  }
  .audio-box {
    padding: 6rpx 10rpx;
    border: 1rpx solid #ddd;
    border-radius: 10rpx;
    width: 200rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 28rpx;
    color: #666;
  }
}
</style>
