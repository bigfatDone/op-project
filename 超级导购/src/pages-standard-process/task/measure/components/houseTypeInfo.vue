<template>
  <sl-collapse :title="title" toggler>
    <template #content>
      <view class="space-top">
        <u-picker
          :show="showPicker"
          :columns="[houseRecord]"
          @cancel="showPicker = false"
          @confirm="pickerConfirm"
          keyName="label"
        ></u-picker>
        <template v-if="showAttachments">
          <view class="space-title">
            <view>户型图上传:</view>
          </view>
          <view class="op-m-t-10">
            <!-- <sl-upload v-model="attachments"></sl-upload> -->
            <SpaceUpload v-model="attachments" :hasCaxa="false" :disabled="disabled"></SpaceUpload>
          </view>
        </template>
      </view>
    </template>
  </sl-collapse>
</template>

<script>
import SpaceUpload from '@/pages-standard-process/task/components/spaceUpload/index.vue'
export default {
  components: { SpaceUpload },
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
      spaceDefault: [],
      showPicker: false,
      attachments: []
    }
  },
  methods: {
    biClick() {
      this.$emit('biClick', 'measure_registration')
    },
    initData(data = null) {
      if (data.length) {
        this.spaceList = data
      }
      console.log(this.spaceList)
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
          handDrawingAttachments: this.handleFile(item.previewImgAttachmen || [])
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
      this.spaceList.unshift({
        parentSpaceType: item.parentSpaceType || '', // 一级空间
        parentSpaceName: item.parentSpaceName || '',
        spaceType: item.spaceType || '', // 二级空间
        spaceName: item.spaceName || '',
        attachments: item.attachments || [],
        handDrawingAttachments: item.handDrawingAttachments || [],
        voiceAttachments: item.voiceAttachments || [],
        remark: item.remark || '',
        brandName: this.orderSimpleInfo.brandName || [],
        categoryName: this.orderSimpleInfo.categoryName || [],
        orderId: this.orderSimpleInfo.id
      })
      // this.$Toast(`空间${this.spaceList.length}：${item.spaceName}添加成功`)
    },
    spaceDelete(i) {
      this.biClick()
      this.spaceList.splice(i, 1)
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
</style>
