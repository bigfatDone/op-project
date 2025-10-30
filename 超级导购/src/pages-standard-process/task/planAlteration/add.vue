<template>
  <view class="plan-alteration__add op-flex-column op-flex">
    <view class="form-container op-flex-1">
      <view class="op-card info">
        <view class="cell-group op-flex-y-center op-flex-between">
          <view class="cell-title">当前任务节点</view>
          <view class="cell-content op-flex-1">
            <view class="op-text-right cell-content-right">{{ query.taskName }}</view>
          </view>
        </view>
        <u-line color="#f2f2f2" />
        <view class="cell-group op-flex-y-center op-flex-between">
          <view class="cell-title">品牌品类</view>
          <view class="cell-content op-flex-1">
            <view class="op-text-right cell-content-right">
              {{
                getDictCodeName('ROOT_brand', 'ROOT_brand_' + query.brand) +
                getDictCodeName('ROOT_category', 'ROOT_category_' + query.category)
              }}
            </view>
          </view>
        </view>
        <view style="width: 180rpx; margin: 10rpx 0">
          <u-button
            icon="plus"
            type="primary"
            :plain="true"
            :hairline="true"
            text="添加空间"
            iconColor="#3c9cff"
            shape="circle"
            size="mini"
            @click="addRoom"
          ></u-button>
        </view>

        <view class="alteration-room">
          <view class="space-content" v-if="spaceListForm && spaceListForm.length">
            <view v-for="(item, index) in spaceListForm" :key="index" class="cell-space-item">
              {{ item.twoSpaceName }}
              <view class="right-close-icon" @click.stop="deleteRoom(index)">
                <sl-icon name="jian" color="#999999" size="17"></sl-icon>
              </view>
            </view>
          </view>
          <view>
            <view class="info">
              <SpaceUpload v-model="query.picAttachments" :hasCaxa="false"></SpaceUpload>
            </view>
            <view class="info">
              <u--textarea v-model="query.remark" disabledColor="transparent" placeholder="请输入备注"></u--textarea>
            </view>
            <view class="cell-group op-flex-y-center op-flex-between">
              <view class="cell-title">语音备注</view>
              <view class="cell-content">
                <view class="cell-content-right">
                  <sl-recorder :multiple="true" v-model="query.voiceAttachments"></sl-recorder>
                </view>
              </view>
            </view>
          </view>

          <!-- <view v-for="(item, index) in spaceListForm" :key="index">
            <view class="cell-group op-flex-y-center op-flex-between">
              <view class="cell-title">空间: {{ item.label + (item.num || '') }}</view>
              <view class="cell-content">
                <view class="cell-content-right">
                  <view class="op-flex op-flex-end">
                    <u-icon name="trash" color="#3278ff" @click="deleteRoom(index)"></u-icon>
                    <view style="margin-left: 40rpx" @click="handleShow(item)">{{ item.show ? '收起' : '展开' }}</view>
                    <u-icon :name="item.show ? 'arrow-up' : 'arrow-down'"></u-icon>
                  </view>
                </view>
              </view>
            </view>
            <view v-show="item.show">
              <view class="info">
                <SpaceUpload v-model="item.picAttachments" :hasCaxa="false"></SpaceUpload>
              </view>
              <view class="info">
                <u--textarea v-model="item.remark" disabledColor="transparent" placeholder="请输入备注"></u--textarea>
              </view>
              <view class="cell-group op-flex-y-center op-flex-between">
                <view class="cell-title">语音备注</view>
                <view class="cell-content">
                  <view class="cell-content-right">
                    <sl-recorder :multiple="true" v-model="item.voiceAttachments"></sl-recorder>
                  </view>
                </view>
              </view>
            </view>
          </view> -->
        </view>
      </view>
    </view>
    <view class="form-footer">
      <u-button type="primary" shape="circle" text="保存" @click="saveSpace"></u-button>
    </view>
    <spacePopup ref="spacePopupRef" @confirm="handleConfirm"></spacePopup>
  </view>
</template>

<script>
import spacePopup from '../components/space-popup'
import { mapActions, mapGetters } from 'vuex'
import SpaceUpload from '@/pages-standard-process/task/components/spaceUpload/index.vue'
export default {
  components: {
    spacePopup,
    SpaceUpload
  },
  data() {
    return {
      form: {
        spaceCode: '',
        spaceName: '',
        twoSpaceCode: '',
        twoSpaceName: '',
        picAttachments: [],
        remark: '',
        voiceAttachments: []
      },
      spaceListForm: [],
      picAttachments: [],
      voiceAttachments: [],
      remark: '',
      query: {
        serviceId: '',
        orderId: '',
        taskName: '',
        brand: '',
        category: '',
        source: '',
        remark: '',
        content: '',
        picAttachments: [],
        voiceAttachments: []
      },
      operateType: 'edit'
    }
  },
  computed: {
    ...mapGetters(['getDictCodeName'])
  },
  watch: {},
  methods: {
    ...mapActions(['selectDictMapByCon']),
    addCheckAll(val) {
      this.roomList.forEach((item) => (item.checked = val))
    },
    addRoom() {
      this.$refs.spacePopupRef.open(this.query?.orderId)
    },
    deleteRoom(index) {
      this.spaceListForm.splice(index, 1)
    },
    handleShow(item) {
      item.show = !item.show
    },
    handleConfirm(list) {
      const selectList = JSON.parse(JSON.stringify(list))
      selectList.forEach((item) => {
        item.spaceCode = item.spaceCode
        item.spaceName = item.spaceName
        item.twoSpaceCode = item.twoSpaceCode
        item.twoSpaceName = item.twoSpaceName
      })
      this.spaceListForm = this.spaceListForm.concat(selectList)
      this.handleSpaceName()
    },
    // 计算重复出现的次数
    handleSpaceName() {
      const originalList = JSON.parse(JSON.stringify(this.spaceListForm))
      const maps = new Map()
      const roomList = originalList.filter((a) => !maps.has(a.twoSpaceCode) && maps.set(a.twoSpaceCode, 1))

      // 剔除只出现一次的子
      const list = JSON.parse(JSON.stringify(roomList))
      for (let x = 0; x < roomList.length; x++) {
        // 表示出现的次数 只出现1次的可以剔除了
        let num = 0
        for (let y = 0; y < originalList.length; y++) {
          if (originalList[y].twoSpaceCode === roomList[x].twoSpaceCode) {
            num += 1
          }
        }
        if (num === 1) {
          // 只重复1次 获取下标 然后移除
          const index = list.findIndex((item) => {
            return item.twoSpaceCode === roomList[x].twoSpaceCode
          })
          list.splice(index, 1)
        }
      }

      // 然后创建变量为0 出现一次就+1  下一次大循环的时候清空
      for (let x = 0; x < list.length; x++) {
        let num = 0
        for (let y = 0; y < originalList.length; y++) {
          if (originalList[y].twoSpaceCode === list[x].twoSpaceCode) {
            num += 1
            originalList[y].num = num
          }
        }
      }
      this.spaceListForm = originalList
    },
    // 必填一个字段
    checkValue(obj) {
      const status = Object.keys(obj).some((key) => {
        return obj[key] && obj[key].length
      })
      return status
    },
    validateParams() {
      let result = true
      if (!this.spaceListForm.length) {
        this.$Toast('请选择空间')
        result = false
      } else if (!this.query.remark && !this.query.voiceAttachments) {
        this.$Toast('请填写备注内容')
        result = false
      }
      return result
    },
    async saveSpace() {
      const params = {
        ...this.query,
        spaceDemandChangeCmdList: []
      }
      delete params.taskName
      /* if (this.checkValue(this.form)) {
        if (this.spaceListForm.length) {
          this.spaceListForm.unshift(this.form)
          params.remark = this.form.remark
          params.voiceAttachments = thia.form.voiceAttachments
          params.spaceDemandChangeCmdList = this.spaceListForm
        } else {
          params.spaceDemandChangeCmdList.push(this.form)
        }
      } else if (this.spaceListForm.length) {
        params.spaceDemandChangeCmdList = this.spaceListForm
      } else {
        return this.$Toast('请填写变更记录！')
      } */
      // 参数校验：空间必填；备注和语音备注二选一
      if (!this.validateParams()) {
        return
      }
      params.spaceDemandChangeCmdList = this.spaceListForm
      if (params.spaceDemandChangeCmdList && params.spaceDemandChangeCmdList.length) {
        params.spaceDemandChangeCmdList.forEach((item) => {
          delete item.show
          delete item.checked
          delete item.id
          delete item.label
        })
      }
      const { status, message } = await this.$http('standardProcess/savePlanAlteration', params)
      if (!status) {
        this.$Toast(message || '保存失败！')
      } else {
        this.$Toast('保存成功！')
        uni.$emit('fresh_demand_list')
        setTimeout(() => {
          uni.navigateBack()
        }, 1000)
      }
    }
  },
  async onLoad(query) {
    this.query = query
    // 批量获取字典
    await this.selectDictMapByCon({
      dictTypeList: ['ROOT_brand', 'ROOT_category'],
      restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
    })
  },
  onUnload() {
    uni.$emit('refresh')
  }
}
</script>
<style lang="scss" scoped>
.plan-alteration__add {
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
  .alteration-room {
    margin: 25rpx 0rpx;
  }
  .space-content {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
  }
  .cell-space-item {
    width: 146rpx;
    height: 60rpx;
    line-height: 60rpx;
    margin: 0 20rpx 16rpx 0;
    text-align: center;
    font-size: 24rpx;
    font-weight: 400;
    white-space: nowrap;
    border-radius: 17rpx;
    position: relative;
    background: #d1deff;
    color: #4378ff;
    .right-close-icon {
      position: absolute;
      right: -3rpx;
      top: -5rpx;
    }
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
  .form-container {
    overflow: scroll;
  }
  .form-footer {
    padding: 30rpx 60rpx;
  }
}
.pic-upload {
  padding: 20rpx;
  background: #f2f3f5;
  border-radius: 12px;
  .upload-type {
    padding: 12rpx 20rpx;
    background: #ffffff;
    border-radius: 8px;
    span {
      margin-left: 6rpx;
    }
  }
}
</style>
