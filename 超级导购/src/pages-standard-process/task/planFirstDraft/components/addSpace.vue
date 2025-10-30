<template>
  <view>
    <view v-if="spaceList && spaceList.length">
      <sl-card v-for="(item, index) in spaceList" :key="index">
        <view slot="title" class="op-flex card-title">
          <view class="head-title op-m-r-10">
            上传效果图 - {{ item.brandName && item.categoryName ? item.brandName + item.categoryName : '' }}
            <span class="op-required"></span>
          </view>
          <view class="head-right">
            <view v-if="!disabled" class="op-flex op-flex-xy-center op-p-x-20 add-button" @click="onOpenSelectSpace(item)">添加空间</view>
            <view class="toggle" @click="collapseToggle(item)">
              <!-- <view class="text">{{ item.toggle ? '收起' : '展开' }}</view> -->
              <u-icon :name="item.toggle ? 'arrow-up' : 'arrow-down'" size="12"></u-icon>
            </view>
          </view>
        </view>
        <view slot="content">
          <view class="space-bottom" v-if="item.toggle && item.spaceList && item.spaceList.length">
            <view v-for="(spaceItem, spaceIndex) in item.spaceList" :key="spaceIndex">
              <sl-collapse
                :title="`空间${item.spaceList.length - spaceIndex}: ${spaceItem.spaceName ? spaceItem.spaceName : ''} - ${
                  item.brandName && item.categoryName ? item.brandName + item.categoryName : ''
                }`"
                iconColor="#fff"
                iconSize="24rpx"
                :toggler="true"
                :customStyle="{ margin: '16rpx 0 0 0' }"
                :titleStyle="{ fontSize: '31rpx' }"
              >
                <template slot="icon">
                  <sl-icon name="kongjian" size="40rpx" color="#333"></sl-icon>
                </template>
                <template slot="rightIcon">
                  <!-- v-if="spaceItem.hideDelete !== true && !disabled" -->
                  <view v-if="!disabled" @click.stop="spaceDelete(item, spaceIndex)">
                    <u-icon name="trash" size="20" color="#4378ff"></u-icon>
                  </view>
                </template>
                <template #content>
                  <view class="space-detial">
                    <view
                      v-if="
                        showDemandChangeRecord &&
                        (item.remarkExplain || (item.voiceAttachmentsExplain && item.voiceAttachmentsExplain.length))
                      "
                      class="space-cell"
                    >
                      <view class="title">需求变更记录</view>
                      <view class="content">
                        <view v-if="item.remarkExplain" style="padding-bottom: 24rpx">{{ item.remarkExplain }}</view>
                        <view v-if="item.voiceAttachmentsExplain && item.voiceAttachmentsExplain.length">
                          <sl-recorder v-model="item.voiceAttachmentsExplain" :multiple="true" text-color="#4378ff" disabled></sl-recorder>
                        </view>
                      </view>
                    </view>
                    <view class="space-cell">
                      <view v-if="showDemandChangeRecord" class="title">效果图</view>
                      <view class="content">
                        <SpaceUpload
                          v-model="spaceItem.pictureAttachments"
                          :ref="'spaceUploadRef' + spaceIndex"
                          @toCaxa="toCaxa(spaceItem.pictureAttachments, spaceIndex)"
                          :maxCount="maxCount"
                          :hasCaxa="hasCaxa"
                          :showCameraBtn="showCameraBtn"
                          :disabled="disabled"
                        ></SpaceUpload>
                      </view>
                    </view>
                    <view class="info">
                      <view v-if="item.lastUpdateDt">最后更新时间：{{ formatDate(item.lastUpdateDt, 'yyyy-MM-dd HH:mm:ss') }}</view>
                      <view>{{ spaceImageTips || '上传图片至少2张：空间效果x1+产品正视效果x1' }}</view>
                    </view>
                    <!-- <view class="space-cell">
                  <view class="title">上传量尺空间/手绘图:</view>
                  <view class="content">
                    <sl-upload v-model="item.handDrawingAttachments"></sl-upload>
                  </view>
                </view>
                <view class="space-cell">
                  <view class="title">备注:</view>
                  <view class="content">
                    <u-textarea v-model="item.remark" placeholder="输入空间备注/客户要求"></u-textarea>
                  </view>
                </view>
                <sl-cell title="语音备注" titleColor="#787d85" titleSize="28rpx" titleWidth="140rpx" padding="24rpx" :border="false">
                  <sl-recorder v-model="item.voiceAttachments" :multiple="true" text-color="#4378ff"></sl-recorder>
                </sl-cell> -->
                  </view>
                </template>
              </sl-collapse>
            </view>
          </view>
        </view>
      </sl-card>
    </view>

    <SpacePopup ref="spacePopupRef" @confirm="onSpaceSelected" />
  </view>
</template>

<script>
import { formatDate } from '@/utils/tools'
import SpaceUpload from '@/pages-standard-process/task/components/spaceUpload/index.vue'
import SpacePopup from '@/pages-standard-process/task/components/space-popup.vue'
import { deepClone } from '@/utils/tools'
import space from '../static/space'

const spaceConfigMap = space.reduce((prev, current) => {
  return { ...prev, [current.spaceType]: current }
}, {})

export default {
  components: { SpaceUpload, SpacePopup },
  props: {
    houseRecord: {
      type: Array,
      default: () => []
    },
    dictionary: {
      type: Object,
      default: () => {}
    },
    orderSimpleInfo: {
      type: Object,
      default: () => ({})
    },
    showDemandChangeRecord: {
      type: Boolean,
      default: false
    },
    maxCount: {
      type: Number,
      default: 10
    },
    hasCaxa: {
      type: Boolean,
      default: true
    },
    spaceImageTips: {
      type: String,
      default: ''
    },
    showCameraBtn: {
      type: Boolean,
      default: true
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      spaceList: [],
      // tipsList: [],
      // spaceSelect: null,
      spaceDefault: space,
      showPicker: false,
      houseImage: [],
      spaceConfigMap,
      checkedOrderId: '',
      toggle: true // 控制默认是展开还是收起
    }
  },
  methods: {
    formatDate,
    biClick() {
      this.$emit('biClick', 'measure_registration')
    },
    collapseToggle(item) {
      item.toggle = !item.toggle
    },
    initData(data = null) {
      if (data.length) {
        this.spaceList = data.map((item) => {
          return {
            ...item,
            toggle: this.toggle
          }
        })
      }
    },
    downImage(list) {
      return new Promise((resolve) => {
        const paths = []
        list.forEach((item) => {
          uni.downloadFile({
            url: item,
            success: (res) => {
              if (res.statusCode === 200) {
                paths.push(res.tempFilePath)
                if (paths.length === list.length) {
                  resolve(paths)
                }
              }
            }
          })
        })
      })
    },
    toCaxa(list, i) {
      if (this.disabled) {
        return
      }
      console.log(list, i)
      this.$jumpTo({
        name: 'caxa-rendering',
        params: {
          index: i
        }
      })
      uni.$on('getCaxaImage', async (data) => {
        console.log('getCaxaImage', data)
        const paths = await this.downImage(data.list)
        console.log('paths', paths)
        const uploadData = paths.map((item) => {
          return {
            thumb: item,
            type: 'image',
            url: item
          }
        })
        const ref = this.$refs['spaceUploadRef' + data.index]
        console.log(ref[0])
        ref[0].afterRead({ file: uploadData })
        uni.$off('getCaxaImage')
      })
    },
    handleConfirm(list) {
      const spaceDefault = deepClone(space)
      const selectList = list.map((item) => {
        const newItem = {
          ...item,
          spaceName: item.label,
          tip: '上传图片至少2张：空间效果x1+产品正视效果x1',
          minCount: 2,
          pictureAttachments: [],
          handDrawingAttachments: [],
          voiceAttachments: [],
          spaceType: '',
          remark: ''
        }
        spaceDefault.forEach((s) => {
          if (item.id === s.spaceType) {
            newItem.tip = s.tip
            newItem.minCount = s.minCount
            newItem.spaceName = s.spaceName || ''
            newItem.spaceType = s.spaceType || ''
            newItem.pictureAttachments = item.pictureAttachments || []
            newItem.handDrawingAttachments = item.handDrawingAttachments || []
            newItem.voiceAttachments = item.voiceAttachments || []
            newItem.remark = item.remark || ''
          }
        })
        return newItem
      })
      this.spaceList = this.spaceList.concat(selectList)
      console.log('selectList', selectList)
      console.log('spaceList', this.spaceList)
    },
    // 显示户型记录选择器
    chooseHouse() {
      if (!this.houseRecord.length) {
        uni.showToast({ title: '当前客户暂无户型记录', icon: 'none' })
        return
      }
      this.showPicker = true
    },
    pickerConfirm({ value }) {
      this.getMeasureScheme(value[0]['id'])
      this.showPicker = false
    },
    getSpaceName(value) {
      const name = this.getUCDictCOTreeListByCode(value)
      return name
    },
    async getUCDictCOTreeListByCode(value) {
      try {
        const { status, data, message } = await this.$http('common/getUCDictCOTreeListByCode', {
          code: 'ROOT_MTDS_space_type_design'
        })
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '品牌品类获取失败')
          return
        }
        let name = ''
        data?.[0]?.children.map((space) => {
          space.children.map((child) => {
            if (child.value === value) {
              name = child.label
              return
            }
          })
          if (name) {
            return
          }
        })
        return name
      } catch (error) {
        throw new Error(error)
      }
    },
    // 处理附件
    handleFile(files = []) {
      console.log(files)
      return files.reduce((cur, next) => {
        const { name, size, suffix, type, ossKey } = next
        const fileName = name ? name : ossKey.split('/').pop()
        cur.push({
          url: ossKey,
          name: fileName,
          size,
          suffix,
          type,
          ossKey
        })
        return cur
      }, [])
    },
    // 获取户型记录详情
    async getMeasureScheme(measureSchemeId) {
      if (!measureSchemeId) {
        uni.showToast({ title: '户型记录不存在', icon: 'none' })
        return
      }
      const { status, data, message } = await this.$http('todoTask/getMeasureSchemeById', { id: measureSchemeId })
      if (!status) {
        this.$Toast(message || '客户户型记录加载失败')
        return
      }
      const previewImgAttachment = data?.previewImgAttachment || null
      ;(data?.spaces || []).reduce(async (ele, item) => {
        // 若有旧数据，渲染旧数据
        const spaceItem = {
          id: '',
          spaceId: '',
          spaceType: item.spaceType,
          spaceName: this.getSpaceName(item.spaceType),
          remark: item.remark,
          pictureAttachments: this.handleFile(item.photoAttachments || []),
          voiceAttachments: this.handleFile(item.voiceAttachments || []),
          handDrawingAttachments: this.handleFile(item.previewImgAttachmen || []),
          orderId: item.orderId
        }
        if (previewImgAttachment) {
          spaceItem.handDrawingAttachments = [...spaceItem.handDrawingAttachments, this.handleFile([previewImgAttachment])]
        }
        this.spaceAdd(spaceItem)
      }, [])
      uni.$emit('setSignIn', {
        measureSignAddress: data.measureSignAddress,
        measureSignDt: data.measureSignDt
      })
    },
    spaceAdd(item, index = null) {
      this.biClick()
      // this.spaceSelect = index
      // this.tipsList = item.tips || []
      const spaceList = {
        parentSpaceType: item.parentSpaceType || '', // 一级空间
        parentSpaceName: item.parentSpaceName || '',
        spaceType: item.spaceType || '', // 二级空间
        spaceName: item.spaceName || '',
        pictureAttachments: item.pictureAttachments || [],
        handDrawingAttachments: item.handDrawingAttachments || [],
        voiceAttachments: item.voiceAttachments || [],
        remark: item.remark || '',
        orderId: item.orderId || this.checkedOrderId || ''
      }
      if (this.checkedOrderId) {
        this.spaceList.forEach((item) => {
          if (item.orderId === this.checkedOrderId) {
            item.spaceList.unshift(spaceList)
          }
        })
      }
      //console.log('spaceAdd---this.spaceList===', this.spaceList, this.checkedOrderId)
      // this.$Toast(`空间${this.spaceList.length}：${item.spaceName}添加成功`)
    },
    spaceDelete(item, spaceIndex) {
      this.biClick()
      this.spaceList.forEach((x) => {
        if (x.orderId === item.orderId) {
          x.spaceList.splice(spaceIndex, 1)
        }
      })
    },
    synchronousMeasuringBook() {
      this.$jumpTo({
        name: 'pages-measuring-index',
        params: {
          customerId: this.orderSimpleInfo?.customerId,
          serviceId: this.orderSimpleInfo?.serviceId,
          // sourceChannel: this.orderSimpleInfo?.sourceChannel,
          jumpFrom: 'eCustomer',
          title: '同步量尺本',
          select: true
        }
      })
    },
    onOpenSelectSpace(item) {
      this.checkedOrderId = item.orderId
      this.$refs.spacePopupRef.open(item.orderId)
    },
    onSpaceSelected(selectedSpace) {
      selectedSpace.forEach(({ spaceCode, spaceName, twoSpaceCode, twoSpaceName }) => {
        this.spaceAdd({
          parentSpaceType: spaceCode,
          parentSpaceName: spaceName,
          spaceType: twoSpaceCode,
          spaceName: twoSpaceName,
          orderId: this.checkedOrderId
        })
      })
    },
    getSpaceConfig(spaceType) {
      return this.spaceConfigMap[spaceType] || { tips: '上传图片至少2张：空间效果x1+产品正视效果x1', min: 2 }
    }
  }
}
</script>

<style lang="scss" scoped>
.space-add {
  width: 144rpx;
  height: 60rpx;
  text-align: center;
  line-height: 60rpx;
  background: #4378ff;
  border-radius: 30rpx;
  color: #fff;
  font-size: 24rpx;
  font-weight: 400;
}
.space-top {
  background: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  .space-title {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10rpx;
    font-size: 30rpx;
    font-weight: 400;
    color: #999;
    .btn {
      color: #4378ff;
      font-size: 28rpx;
    }
  }
  .space-tabs {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    justify-content: space-between;
    margin-top: 14rpx;
    .space-tab {
      width: 20%;
      display: flex;
      align-items: center;
      justify-content: center;
      .tab {
        display: inline-block;
        margin-top: 12rpx;
        text-align: center;
        width: 86%;
        height: 64rpx;
        line-height: 64rpx;
        border-radius: 8rpx;
        font-size: 28rpx;
        font-weight: 400;
        background: #f4f5f8;
        color: #484c54;
      }
      .active {
        color: #4378ff;
        background: #dce9ff;
      }
    }
  }
  .space-tips {
    border-radius: 12rpx;
    background: #edeff2;
    border: 1rpx solid #e2e2e2;
    margin-top: 24rpx;
    padding: 24rpx;
    font-size: 24rpx;
    font-weight: 400;
    color: #333;
    .space-tips-title {
      font-size: 28rpx;
    }
    .space-tips-text {
      margin-top: 12rpx;
    }
  }
}
.space-bottom {
  margin-top: 24rpx;
  .space-detial {
    background: #fff;
    margin-bottom: 24rpx;
    border-radius: 10rpx;
    overflow: hidden;
    .space-detial-title {
      padding: 12rpx 24rpx;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1rpx solid #f1f1f1;
      .title {
        font-size: 32rpx;
        font-weight: 500;
      }
    }
    .space-cell {
      .title {
        padding: 24rpx;
        font-size: 28rpx;
        font-weight: 400;
        color: #787d85;
      }
      .content {
        padding: 12rpx 24rpx;
      }
    }
  }
}
/deep/ .u-textarea {
  background: #edeff2;
}
.btn {
  color: #4378ff;
  font-size: 28rpx;
}

.info {
  padding: 0 24rpx;
  font-size: 24rpx;
  color: #999;
}
.head-title {
  font-size: 33rpx;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  line-height: 48rpx;
  .star {
    color: #fa3534;
    vertical-align: middle;
  }
}
.card-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 10rpx;
  .btn {
    color: #4378ff;
    font-size: 28rpx;
  }
}
.toggle {
  display: flex;
  align-items: center;
  white-space: nowrap;
  margin-left: 15rpx;
  color: #999;
  font-size: 24rpx;
  font-weight: 400;
}
.text {
  margin-right: 8rpx;
}
.add-button {
  width: 110rpx;
  height: 60rpx;
  line-height: 60rpx;
  font-family: PingFangSC-Regular;
  font-weight: 400;
  font-size: 24rpx;
  color: #ffffff;
  border-radius: 30rpx;
  background-color: #4378ff;
}
.head-right {
  display: flex;
  align-items: center;
}
</style>
