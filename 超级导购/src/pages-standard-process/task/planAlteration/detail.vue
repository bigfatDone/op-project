<template>
  <view class="detail-page op-p-t-lg">
    <scroll-view :scroll-y="true" class="scroll-view">
      <view class="op-card">
        <view class="card-item">
          <view class="card-item-space op-m-b-20 op-flex">
            <view class="op-flex-y-center op-m-r-20"><sl-icon size="34rpx" name="kongjian" color="#333333"></sl-icon></view>
            <view class="op-flex-y-center op-font-34">空间：{{ demandDetail.spaceStr || '' }}</view>
          </view>

          <view class="card-item-chat op-m-b-20" v-if="demandDetail.content && demandDetail.content.length">
            <view>
              <view class="card-item-space op-flex">
                <view class="op-flex-y-center op-m-r-20"><sl-icon size="34rpx" name="qunliao" color="#333333"></sl-icon></view>
                <view class="op-flex-y-center">聊天内容</view>
              </view>
            </view>

            <view class="card-item-chat-wrap op-m-t-20 op-p-y-10 op-p-x-20">
              <view class="card-item-chat-wrap-top"></view>
              <view v-for="C in demandDetail.content" :key="C.ID">
                <view class="card-item-chat-customer op-m-b-20" v-if="C.userType === 'B'">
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
            </view>
          </view>

          <view class="card-item-record op-m-b-20">
            <view class="card-item-space op-m-b-20 op-flex">
              <view class="op-flex-y-center op-m-r-20"><sl-icon size="34rpx" name="jilu" color="#333333"></sl-icon></view>
              <view class="op-flex-y-center op-font-34">记录内容</view>
            </view>

            <view class="card-item-record-wrap op-p-y-10 op-p-x-20">
              <view class="card-item-record-name">{{ demandDetail.creator }}：</view>
              <view class="card-item-record-info">
                <view class="op-m-y-10">{{ demandDetail.remark }}</view>
                <view class="op-m-r-10 op-flex">
                  <view class="op-flex-start op-m-r-20" v-for="(img, imgIndex) in demandDetail.picAttachments" :key="imgIndex">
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
                <sl-recorder :multiple="true" :disabled="true" :value="demandDetail.voiceAttachments"></sl-recorder>
              </view>
            </view>

            <view class="op-flex op-flex-between op-p-y-20 border_bottom">
              <view class="">记录时间</view>
              <view class="">{{ demandDetail.createDt ? formatDate(demandDetail.createDt, 'yyyy-MM-dd HH:mm:ss') : '无' }}</view>
            </view>
            <view class="op-flex op-flex-between op-p-y-20 border_bottom">
              <view class="">变更来源</view>
              <view class="">{{ demandDetail.sourceText || '无' }}</view>
            </view>
            <view class="op-flex op-flex-between" :class="demandDetail.realize !== null ? 'op-p-y-20 border_bottom' : 'op-p-t-20'">
              <view class="">品牌品类</view>
              <view class="">{{ demandDetail.brandName || '' }}{{ demandDetail.categoryName || '无' }}</view>
            </view>
            <view class="op-flex op-flex-between op-p-y-20 border_bottom" v-if="demandDetail.realize !== null">
              <view class="">记录实现人</view>
              <view class="">{{ demandDetail.realizeUpdator || '无' }}</view>
            </view>
            <view class="op-flex op-flex-between op-p-t-20" v-if="demandDetail.realize !== null">
              <view class="">操作时间</view>
              <view class="">
                {{ demandDetail.realizeUpdateDt ? formatDate(demandDetail.realizeUpdateDt, 'yyyy-MM-dd HH:mm:ss') : '无' }}
              </view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <view class="foot-button op-bg-fff">
      <view class="op-flex op-flex-between op-flex-y-center op-p-y-40 op-p-x-40 op-font-30 op-color-333">
        <view class="op-font-30 op-color-333">是否实现</view>
        <view class="op-flex" v-if="demandDetail.realize === null">
          <u-radio-group v-model="radioVal" activeColor="#4378FF" :size="16" iconPlacement="left" @change="realizeChange">
            <u-radio :name="true" label="是"></u-radio>
            <view class="op-m-r-40"></view>
            <u-radio :name="false" label="否"></u-radio>
          </u-radio-group>
        </view>
        <view class="op-flex" v-else>{{ demandDetail.realize ? '已实现' : '已拒绝' }}</view>
      </view>
    </view>
  </view>
</template>
<script>
import { formatDate } from '@/utils/tools'
export default {
  data() {
    return {
      loading: '',
      radioVal: null,
      demandDetail: {
        content: []
      }
    }
  },
  methods: {
    formatDate,
    async realizeChange(val) {
      uni.showLoading()
      const { status, message } = await this.$http('standardProcess/updateDemandChange', { id: this.demandDetail?.id, realize: val })
      if (status) {
        this.demandDetail.realize = val
      }

      uni.$emit('fresh_demand_list')
      uni.hideLoading()
      if (!status) {
        this.$Toast(message)
      }
    },
    initDetail() {
      this.$nextTick(() => {
        this.demandDetail = this.$storage.getItem('DEMAND_CHANGE_ITEM') || {}
      })
    }
  },
  onLoad() {
    this.initDetail()

    uni.$on('refresh_demand_detail', () => {
      this.initDetail()
    })
  },
  onUnload() {
    uni.$off('refresh_demand_detail')
  }
}
</script>
<style scoped lang="scss">
@import './scss/cardItem.scss';

.scroll-view {
  height: 90vh;
}
.foot-button {
  width: 100%;
  position: fixed;
  left: 0;
  bottom: 0;
  z-index: 9;
}
.border_bottom {
  border-bottom: 1rpx solid #f6f6f6;
}
</style>
