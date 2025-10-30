<template>
  <view>
    <view v-if="spaceList && spaceList.length"></view>
    <sl-card v-for="(item, index) in spaceList" :key="index">
      <view slot="title" class="op-flex card-title">
        <view class="head-title op-m-r-10">
          空间信息 - {{ item.brandName && item.categoryName ? item.brandName + item.categoryName : '' }}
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
                  <view class="space-cell">
                    <view class="title">
                      <view>现场照片:</view>
                      <view>
                        <!-- <view class="btn" @click="measuringTakephoto(item.attachments)">量尺标注</view> -->
                        <!-- <view
                          v-if="isFuchi && !disabled"
                          class="btn"
                          @click="getChuchiImage(item.orderId, spaceItem.attachments, spaceItem.spaceType)"
                        >
                          引用初尺照片
                        </view> -->
                      </view>
                    </view>
                    <view class="content">
                      <!-- <sl-upload v-model="item.attachments"></sl-upload> -->
                      <!-- 兼容旧数据查看，如果是查看状态并且有旧数据没有新数据，则显示旧数据 -->
                      <SpaceUpload
                        v-if="disabled && spaceItem.attachments.length && (!spaceItem.scenePhotos || !spaceItem.scenePhotos.length)"
                        v-model="spaceItem.attachments"
                        :customUploadBtn="isFuchi ? '选择渲染图' : ''"
                        :hasCaxa="false"
                        :multiple="true"
                        :disabled="disabled"
                        :showCameraBtn="false"
                        accept="media"
                      ></SpaceUpload>
                      <SpaceUpload
                        v-else
                        v-model="spaceItem.scenePhotos"
                        :ref="'spaceUploadRef' + spaceIndex"
                        :customUploadBtn="isFuchi ? '选择渲染图' : ''"
                        @customUploadBtnClick="
                          customUploadBtnClick(item, spaceItem.scenePhotos, spaceItem.spaceType, {
                            spaceItem: spaceItem,
                            type: 'scenePhotos'
                          })
                        "
                        :hasCaxa="false"
                        :multiple="true"
                        :disabled="disabled"
                        :showCameraBtn="false"
                        accept="media"
                        :maxCount="30"
                      ></SpaceUpload>
                    </view>
                  </view>
                  <view class="space-cell">
                    <view class="title">
                      <view>量尺标注:</view>
                      <view>
                        <u-button
                          v-if="isFuchi && !disabled"
                          class="btn"
                          :plain="true"
                          type="primary"
                          shape="circle"
                          size="small"
                          @click="getChuchiImage(item.orderId, spaceItem.measureMarkPictures, spaceItem.spaceType)"
                        >
                          引用初尺项目
                        </u-button>
                      </view>
                    </view>
                    <view class="content">
                      <!-- <sl-upload v-model="item.handDrawingAttachments"></sl-upload> -->
                      <!-- 兼容旧数据查看，如果是查看状态并且有旧数据没有新数据，则显示旧数据 -->
                      <SpaceUpload
                        v-if="
                          disabled &&
                          spaceItem.handDrawingAttachments.length &&
                          (!spaceItem.measureMarkPictures || !spaceItem.measureMarkPictures.length)
                        "
                        v-model="spaceItem.handDrawingAttachments"
                        :hasCaxa="false"
                        :disabled="disabled"
                      ></SpaceUpload>
                      <SpaceUpload
                        v-else
                        v-model="spaceItem.measureMarkPictures"
                        :hasCaxa="false"
                        :disabled="disabled"
                        :editable="!disabled"
                        :maxCount="30"
                        :multiple="false"
                        @on-uploaded="
                          customFileOperate($event, spaceItem.measureMarkPictures, { spaceItem: spaceItem, type: 'measureMarkPictures' })
                        "
                        @edit="handleEdit($event, spaceItem.measureMarkPictures, { spaceItem: spaceItem, type: 'measureMarkPictures' })"
                      ></SpaceUpload>
                    </view>
                  </view>
                  <view class="space-cell">
                    <view class="title">备注:</view>
                    <view class="content">
                      <u-textarea v-model="spaceItem.remark" placeholder="输入空间备注/客户要求" :disabled="disabled"></u-textarea>
                    </view>
                  </view>
                  <sl-cell title="语音备注" titleColor="#787d85" titleSize="28rpx" titleWidth="140rpx" padding="24rpx" :border="false">
                    <sl-recorder
                      v-model="spaceItem.voiceAttachments"
                      :multiple="true"
                      text-color="#4378ff"
                      :disabled="disabled"
                    ></sl-recorder>
                  </sl-cell>
                </view>
              </template>
            </sl-collapse>
          </view>
        </view>
      </view>
    </sl-card>
    <SpacePopup ref="spacePopupRef" @confirm="onSpaceSelected" />
  </view>
</template>

<script>
import space from '../static/space'
import SpaceUpload from '@/pages-standard-process/task/components/spaceUpload/index.vue'
import SpacePopup from '@/pages-standard-process/task/components/space-popup'
import { handlePathV2 } from '@/utils/tools'
export default {
  components: { SpacePopup, SpaceUpload },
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
    title: {
      type: String,
      default: ''
    },
    standardTaskCode: {
      type: String,
      default: ''
    },
    showAttachments: {
      type: Boolean,
      default: false
    },
    isFuchi: {
      type: Boolean,
      default: false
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
      attachments: [],
      checkedOrderId: '',
      toggle: true, // 控制默认是展开还是收起
      takephotoMarkCallbackList: []
    }
  },
  methods: {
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
    customUploadBtnClick(item, attachments, spaceType, spaceItemObj) {
      if (this.disabled) {
        return
      }
      this.$jumpTo({
        name: 'plan-rendering',
        params: {
          orderId: item.orderId,
          standardTaskCode: this.standardTaskCode,
          spaceType
        }
      })
      uni.$on('plan-rendering-select', ({ list }) => {
        console.log('plan-rendering-select', list)
        uni.showLoading({
          title: '加载中...',
          mask: true
        })
        // 选择完渲染图跳转到标注页面
        uni.downloadFile({
          url: handlePathV2({ path: list[0]['ossKey'] }),
          success: (res) => {
            uni.hideLoading()
            if (res.statusCode === 200) {
              this.measuringTakephoto(res.tempFilePath, attachments, undefined, spaceItemObj)
              uni.$off('plan-rendering-select')
            }
          },
          fail: (err) => {
            this.$Toast('图片下载失败')
            uni.hideLoading()
          }
        })
        // this.measuringTakephoto(list[0], attachments)
        // uni.$off('plan-rendering-select')
        /* if (list && list.length) {
          attachments.push(...list.map(({ id, ...item }) => item))
          this.$forceUpdate()
          return
        }
        uni.$off('plan-rendering-select') */
      })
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
        this.spaceList = data?.[0]?.children.map((space) => {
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
          attachments: this.handleFile(item.photoAttachments || []),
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
        attachments: item.attachments || [],
        handDrawingAttachments: item.handDrawingAttachments || [],
        voiceAttachments: item.voiceAttachments || [],
        remark: item.remark || '',
        orderId: item.orderId || this.checkedOrderId || '',
        scenePhotos: item.scenePhotos || [],
        measureMarkPictures: item.measureMarkPictures || []
      }
      if (this.checkedOrderId) {
        this.spaceList.forEach((item) => {
          if (item.orderId === this.checkedOrderId) {
            item.spaceList.unshift(spaceList)
          }
        })
      }
      console.log('spaceAdd-this.spaceList=', this.spaceList, this.checkedOrderId)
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
    // 获取量尺信息
    async getOrderMeasureInfo(orderId) {
      const { status, data, message } = await this.$http('todoTask/getOrderMeasureInfo', {
        orderId: orderId,
        measureType: 't_chuchi'
      })
      if (!status) {
        this.$Toast(message || '量尺信息加载失败')
        return []
      }
      return data?.spaces || []
    },
    async getChuchiImage(orderId, imageList, spaceType) {
      const spaces = await this.getOrderMeasureInfo(orderId)
      const space = spaces.find((item) => {
        return item.spaceType === spaceType
      })
      const attachments = space?.measureMarkPictures
      if (attachments && attachments.length) {
        imageList.push(...attachments.map(({ id, ...item }) => item))
        this.$forceUpdate()
        return
      }
      this.$Toast('初尺中未上传照片')
    },
    measuringTakephoto(tempFilePath, imageList, editIndex, { spaceItem, type }) {
      const number = Math.random()
      const callbackName = 'takephotoMarkCallback' + number
      this.takephotoMarkCallbackList.push({ callbackName: callbackName })
      uni.setStorageSync('takephotoMarkCallbackList', this.takephotoMarkCallbackList)
      const isEdit = editIndex !== undefined
      if (isEdit) {
        uni.setStorageSync('takephotoMarkEdit', JSON.parse(imageList[editIndex].extend.extend))
      }
      const pageParams = { fromPage: 'measuring-book', tempFilePath, isDrawDate: 1, callbackName: callbackName }
      if (isEdit) {
        pageParams.isEdit = isEdit
      }
      this.$jumpTo({
        name: 'pages-measuring-takephoto',
        params: pageParams
      })

      uni.$on(callbackName, (file) => {
        if (!file) {
          return
        }
        // 自动保存功能保存后会重新拉取数据，需重新判断是更新了哪条数据
        let editSpaceItem = null
        this.spaceList.find((item) => {
          return item.spaceList.find((sItem) => {
            if (sItem.brand === spaceItem.brand && sItem.category === spaceItem.category && sItem.spaceName === spaceItem.spaceName) {
              editSpaceItem = sItem
              return true
            }
          })
        })
        if (!editSpaceItem) {
          this.$Toast('数据异常，未成功保存')
          return
        }

        const imageList = editSpaceItem[type]
        if (file.updateExtend) {
          imageList[editIndex].extend = file.extend
        } else {
          if (isEdit) {
            imageList[editIndex] = file.file
          } else {
            imageList.push(file.file)
          }
          this.$forceUpdate()
          uni.$off(file.callbackName)
        }
        if (file.saveNow) {
          this.$emit('save')
        }
      })
    },
    customFileOperate(tempFileList, imageList, spaceItemObj) {
      console.log(tempFileList, imageList, 'customFileOperate')
      const lastItem = imageList[imageList.length - 1]
      lastItem.extend = {
        extend: JSON.stringify({ paintingRecord: [], originOssKey: lastItem.ossKey })
      }
      this.handleEdit(
        {
          file: lastItem,
          index: imageList.length - 1
        },
        imageList,
        spaceItemObj
      )
    },
    handleEdit(item, imageList, spaceItemObj) {
      const { file, index } = item
      const extend = file.extend?.extend ? JSON.parse(file.extend.extend) : null
      if (extend) {
        uni.downloadFile({
          url: handlePathV2({ path: extend.originOssKey }),
          success: (res) => {
            uni.hideLoading()
            if (res.statusCode === 200) {
              this.measuringTakephoto(res.tempFilePath, imageList, index, spaceItemObj)
            }
          },
          fail: (err) => {
            this.$Toast('图片下载失败')
            uni.hideLoading()
          }
        })
      } else {
        this.$Toast('图片不存在原始备份，无法编辑')
      }
    }
  }
}
</script>

<style lang="scss" scoped>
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
        display: flex;
        justify-content: space-between;
        align-items: center;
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
.btn {
  color: #4378ff;
  font-size: 28rpx;
  margin-left: 12rpx;
}
/deep/ .u-textarea {
  background: #edeff2;
}
.head-title {
  font-size: 33rpx;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  line-height: 48rpx;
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
  width: 120rpx;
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
