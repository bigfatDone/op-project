<template>
  <view v-if="isLoadEnd">
    <view class="op-technique-head">
      <scroll-view scroll-x>
        <view class="part-select">
          <view
            v-for="(item, index) in partSelectList"
            class="part-select-item"
            :key="index"
            @tap="currentIdx = index"
            :class="{ active: currentIdx === index }"
          >
            <sl-image width="100%" height="200rpx" bg-color="d8d8d8" radius="8rpx" :src="handlePath(item.coverFile)">
              <view slot="error" style="font-size: 24rpx">欧派家居集团</view>
            </sl-image>
            <view class="part-select-item-text" :class="{ active: currentIdx === index }">{{ item.title }}</view>
          </view>
        </view>
      </scroll-view>
    </view>
    <view class="container">
      <view class="banner">
        <u-swiper
          :list="partSelectList[currentIdx] && partSelectList[currentIdx].banner"
          height="200"
          mode="number"
          indicator-pos="topRight"
        ></u-swiper>
      </view>
      <!-- 配置 -->
      <view class="part" v-for="(form, idx) in currentData" :key="idx">
        <view class="part-title">{{ form.title }}</view>
        <u-line color="#dfdfdf" />
        <!-- 数组类型 -->
        <view
          :class="'part-' + form.class"
          v-if="form.valueType === 'array' && form.value.length > 0"
          class="op-flex-xy-center op-flex-wrap op-flex-between"
        >
          <view v-for="(item, index) in form.value" :key="index" class="part-craft-item op-flex-xy-center">
            {{ item.label }}
          </view>
        </view>
        <!-- 聚合类型 -->
        <view :class="'part-' + form.class" v-if="form.valueType === 'polymerization'">
          <view v-for="(item, index) in form.value" :key="form[index]">
            <view :class="'part-' + form.class + '-group'">
              <view class="part-cell-label">{{ item.label }}</view>
              <view class="part-cell-value">{{ item.value }}</view>
            </view>
            <u-line color="#dfdfdf" />
          </view>
        </view>
        <!-- 字符串类型 -->
        <view :class="'part-' + form.class" v-if="form.valueType === 'string'">
          {{ form.value }}
        </view>
      </view>
      <!-- 待补充 -->
      <!-- <view class="part">
          <view class="part-title">相关出处</view>
          <u-line color="#dfdfdf" />
          <u-row :gutter="10" class="part-other" align="top">
            <template v-for="i in 2">
              <u-col span="6" class="part-other-item" :key="i">
                <sl-image
                  width="100%"
                  height="250rpx"
                  bg-color="d8d8d8"
                  border-radius="8rpx"
                  :src="handlePath(imageTest)"
                >
                  <view slot="error" style="font-size: 24rpx">欧派家居集团</view>
                </sl-image>
                <view class="part-other-title">案例名称案例名称案例名称案例名称</view>
              </u-col>
            </template>
          </u-row>
        </view> -->
      <view class="part" v-if="relationInfoList && relationInfoList.length">
        <view class="part-title">猜你喜欢</view>
        <u-line color="#dfdfdf" />
        <view class="op-flex-xy-center op-flex-wrap op-flex-between op-m-t-lg">
          <template v-for="(item, index) in relationInfoList">
            <view :key="index" style="width: calc(50% - 6rpx)">
              <CaseItem :item="item" source="relatedDetail" v-if="index <= 3"></CaseItem>
            </view>
          </template>
        </view>
      </view>
    </view>
    <u-divider bg-color="#f5f5f5" height="80">我是有底线的</u-divider>
  </view>
</template>

<script>
import { Toast } from '@/utils/dialog'
import { handlePath } from '@/utils/tools'
import CaseItem from '../components/case-item/index.vue'

export default {
  components: { CaseItem },
  data() {
    return {
      pageInfo: { title: '' },
      isIndex: '',
      groupCode: '',
      code: '',
      codeName: '',
      isLoadEnd: 0,
      dataList: [],
      currentIdx: 0,
      formList: [
        {
          title: '饰面',
          class: 'craft',
          valueKey: 'overcoating',
          dataKey: 'label',
          valueType: 'array',
          value: []
        },
        {
          title: '属性面板',
          class: 'desc',
          valueKey: 'instraction',
          valueType: 'string',
          value: ''
        },
        {
          title: '基础信息',
          class: 'cell',
          valueKey: ['xyName', 'codeId', 'oldCode'],
          valueType: 'polymerization',
          value: [
            { label: '名称', value: '' },
            { label: '编码', value: '' },
            { label: '旧编码', value: '' }
          ]
        },
        {
          title: '备注',
          class: 'desc',
          valueKey: 'remarks',
          valueType: 'string',
          value: ''
        }
      ],
      relationInfoList: []
    }
  },
  computed: {
    partSelectList() {
      return this.dataList.map((item) => {
        return {
          id: item.id,
          title: item.title,
          coverFile: item.coverFileList && item.coverFileList[0] ? item.coverFileList[0].path : '',
          banner: item.coverFileList && item.coverFileList[0] ? item.coverFileList.map((i) => handlePath(i.path)) : []
        }
      })
    },
    currentData() {
      const current = this.dataList[this.currentIdx] || null
      return current != null ? this.formTransfer(current.extendValue) : {}
    }
  },
  methods: {
    handlePath: handlePath,
    async initStart() {
      this.pageInfo.title = this.codeName
      uni.showLoading({ mask: true })
      await this.getTagDetail()
      await this.getRelationInfoList()
      this.isLoadEnd = 1
      uni.hideLoading()
    },
    // 获取标签详情
    async getTagDetail() {
      const { status, data, message } = await this.$http('case/getTagDetail', { groupCode: this.groupCode, code: this.code })
      if (!status) {
        Toast(message)
        return
      }
      this.dataList = data || []
      this.currentIdx = 0
    },
    // 获取相关案例
    async getRelationInfoList() {
      const params = {
        pageNo: 1,
        caseTags: [{ groupCode: this.groupCode, code: this.code }],
        pageSize: 20
      }
      const { status, data, message } = await this.$http('case/getCasePage', params)
      if (!status) {
        Toast(message)
        return
      }
      const records = data?.records || []
      this.relationInfoList = records
    },
    // 解析JSON数据 填充到formList
    formTransfer(json) {
      const data = JSON.parse(json)
      const res = this.formList.map((item) => {
        const form = Object.assign({}, item)
        if (item.valueType === 'array') {
          if (item.valueKey === 'overcoating') {
            form.value = JSON.parse(data[item.valueKey])
          }
        }
        if (item.valueType === 'polymerization') {
          item.valueKey.forEach((attr, idx) => {
            if (attr === 'codeId') {
              form.value[idx]['value'] = JSON.parse(data[attr]).label || ''
            } else {
              form.value[idx]['value'] = data[attr] || ''
            }
          })
        }
        if (item.valueType === 'string') {
          form.value = data[item.valueKey]
        }
        return form
      })
      return res
    }
  },
  onLoad(options) {
    this.isIndex = options.isIndex
    this.groupCode = options.groupCode
    this.code = options.code
    this.codeName = options.codeName
    this.initStart()
  }
}
</script>

<style lang="scss" scoped>
.op-technique-head {
  padding: 24rpx;
}

.part-select {
  white-space: nowrap;
  &-item {
    width: 280rpx;
    display: inline-block;
    margin-right: 16rpx;
    border-radius: 16rpx;
    background: #fff;
    overflow: hidden;
    box-shadow: 0px 0px 16rpx 0px rgba(183, 183, 183, 0.5);
    &.active {
      background-color: #e2e8ff;
      border: 1px solid #4367ff;
    }
    &-text {
      padding: 6rpx;
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
      font-size: 28rpx;
      font-weight: 600;
      color: #333;
      text-align: center;
      &.active {
        color: #4367ff;
      }
    }
    &:last-child {
      margin-right: 0;
    }
  }
}
.container {
  padding: 24rpx 24rpx 0;
}
.mian-image {
  img {
    display: block;
    width: 100%;
  }
}
.part {
  padding: 24rpx;
  border-radius: 12rpx;
  background: #fff;
  line-height: 1.5;
  margin: 16rpx 0;
  &-title {
    font-size: 30rpx;
    font-weight: bold;
    padding-bottom: 24rpx;
    color: #333333;
    font-weight: 500;
    &-text {
      font-size: 36rpx;
      box-shadow: inset 0 -20px 10px -10px #ffe3be;
    }
  }
  &-desc {
    padding: 24rpx 0 0;
    font-size: 24rpx;
    color: #333333;
    font-weight: 400;
  }
  &-cell {
    line-height: 1.5;
    font-size: 28rpx;
    color: #333333;
    font-weight: 400;
    &-group {
      padding: 16rpx 0;
      display: flex;
      justify-content: space-between;
    }
    &:last-child {
      border: none;
    }
    &-value {
      text-align: right;
      flex: 1;
      flex-grow: 1;
    }
  }
  &-other {
    padding: 24rpx 0 0;
    &-item {
      width: calc(50% - 6rpx);
      margin-top: 24rpx;
      &:nth-child(1) {
        margin-top: 0;
      }
      &:nth-child(2) {
        margin-top: 0;
      }
    }
    &-title {
      margin-top: 24rpx;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      // margin-bottom: 24rpx;
    }
  }
  &-craft {
    padding: 24rpx 0 0;
    &-item {
      width: calc(50% - 6rpx);
      background-color: #e2e8ff;
      color: #4367ff;
      border-radius: 4rpx;
      font-size: 26rpx;
      font-weight: 400;
      margin-top: 12rpx;
      padding: 6rpx 0;
      &:nth-child(1) {
        margin-top: 0;
      }
      &:nth-child(2) {
        margin-top: 0;
      }
    }
  }
  &-more {
    border-top: 1rpx solid #dfdfdf;
    padding-top: 16rpx;
    text-align: center;
    color: #999999;
    font-size: 24rpx;
  }
  &-label {
    padding-bottom: 12rpx;
    &-item {
      display: inline-block;
      vertical-align: middle;
      padding: 6rpx 12rpx;
      font-size: 28rpx;
      color: #ff7f26;
      background: #ffe7cc;
      border-radius: 8rpx;
      margin: 12rpx 8rpx 0 0;
    }
  }
  img {
    width: 100%;
  }
}
</style>
