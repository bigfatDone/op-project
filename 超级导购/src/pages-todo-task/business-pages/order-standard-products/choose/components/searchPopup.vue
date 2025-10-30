<template>
  <view class="order-standard-products__search-popup">
    <u-popup :show="showPopup" :closeOnClickOverlay="false" @close="close" round="20" mode="right">
      <view class="search-popup" :style="{ height: listBoxHeight }">
        <u-collapse ref="collapse" :border="false" :value="['0', '1', '2', '3', '4']">
          <u-collapse-item :border="false" :title="item.name" :name="index" v-for="(item, index) in classifyList" :key="index">
            <view class="search-options op-flex-xy-center op-flex-between op-flex-wrap">
              <view
                v-for="(item1, index1) in item.children"
                :key="index1"
                class="option"
                :class="{ active: item1.checked }"
                :style="{ fontSize: calculateFontSize(item1.name) }"
                @click="handleSelectClassify(item1, index, index1)"
              >
                {{ item1.name }}
              </view>
              <!-- 用来占位的 -->
              <view class="option hide" v-for="otherItem in getFlexPerchLength(item.children.length, 3)" :key="otherItem"></view>
            </view>
          </u-collapse-item>
        </u-collapse>
        <view class="search-handle op-flex-xy-center op-flex-between">
          <view class="button reset-button" @click="reset">重置</view>
          <view class="button confirm-button" @click="confirm">确定</view>
        </view>
      </view>
    </u-popup>
  </view>
</template>
<script>
import { getFlexPerchLength } from '@/utils/tools'
export default {
  props: {
    params: {
      type: Object,
      default: () => {
        return {}
      }
    }
  },
  data() {
    return {
      showPopup: false,
      listBoxHeight: 'calc(100vh - 322rpx)',
      followList: [
        { label: '待跟进', value: true },
        { label: '超时跟进', value: false }
      ],
      classifyParams: null,
      // 筛选面板数据
      classifyList: [],
      classifyListCopy: [],
      // 当前选择数据
      selectClassify: []
    }
  },
  computed: {},
  watch: {
    params(val) {
      this.classifyParams = val
    }
  },
  mounted() {
    this.getClassifyList('classify1', '')
  },
  methods: {
    getFlexPerchLength,
    show() {
      this.showPopup = true
    },
    close() {
      this.showPopup = false
    },
    // 查询目录联动的接口。本方法直接查询所有一二级目录，如木有二级目录，虚拟一个二级目录供点击
    async getClassifyList(classify, classify1) {
      try {
        const params = {
          classify,
          commodityEsQry: {
            ...this.params,
            attributeCon: classify === 'classify2' ? [{ attributeCode: 'classify1', attributeValues: [classify1], searchType: 'EQ' }] : []
          }
        }
        const { status, message, data } = await this.$http('todoTask/getClassifyList', params)
        if (!status) {
          this.$Toast(message || '查询目录联动失败')
          return
        }
        if (classify === 'classify1') {
          this.classifyList = await (data || []).reduce(async (prev, next) => {
            if (next) {
              const classifyChildren = await this.getClassifyList('classify2', next)
              prev = await prev
              prev.push({
                name: next,
                classify: 'classify1',
                checked: false,
                children: classifyChildren
              })
            }
            return prev
          }, Promise.resolve([]))
          this.classifyListCopy = this.$deepClone(this.classifyList)
        } else if (classify === 'classify2') {
          const classify1List = data && data.length ? data : [classify1]
          return classify1List.reduce((prev, next) => {
            const classify1Data = {
              name: next,
              classify1,
              classify,
              checked: false
            }
            if (next === classify1) {
              classify1Data['virtual'] = true
            }
            prev.push(classify1Data)
            return prev
          }, [])
        }
      } catch (error) {
        console.error('getClassifyList', error)
        return []
      }
    },
    // 选择筛选面板数据
    handleSelectClassify(item, index, index1) {
      const checked = !item.checked
      // 这里是取消全部选择的逻辑 达到单选的效果
      this.classifyList = this.$deepClone(this.classifyListCopy)
      this.$set(this.classifyList[index].children[index1], 'checked', checked)
      if (!checked) {
        this.selectClassify = []
        return
      }
      this.selectClassify = this.$deepClone(item)
      if (item.virtual) {
        this.selectClassify = [{ attributeCode: 'classify1', attributeValues: [item.classify1], searchType: 'EQ' }]
      } else {
        this.selectClassify = item.virtual
          ? [{ attributeCode: 'classify1', attributeValues: [item.classify1], searchType: 'EQ' }]
          : [
              { attributeCode: 'classify1', attributeValues: [item.classify1], searchType: 'EQ' },
              { attributeCode: 'classify2', attributeValues: [item.name], searchType: 'EQ' }
            ]
      }
    },
    // 重置参数
    reset() {
      this.classifyList = this.$deepClone(this.classifyListCopy)
      this.selectClassify = []
      this.$emit('confirm', [])
      this.close()
    },
    // 确认选择
    confirm() {
      this.$emit('confirm', this.selectClassify)
      this.close()
    },
    // 根据字数计算字体大小
    calculateFontSize(str) {
      let fontSize = '22rpx'
      if (str && str.length > 5) {
        fontSize = '20rpx'
      }
      if (str && str.length > 6) {
        fontSize = '18rpx'
      }
      return fontSize
    }
  }
}
</script>
<style lang="scss" scoped>
.order-standard-products__search-popup {
  .search-popup {
    width: 560rpx;
    padding: 24rpx 0 100rpx 0;
    background: #fff;
    overflow-y: auto;
    .search-options {
      .option {
        background-color: #f1f3f5;
        text-align: center;
        padding: 10rpx 0;
        font-size: 24rpx;
        font-weight: 400;
        width: calc(100% / 3 - 8rpx);
        margin-bottom: 12rpx;
        border-radius: 40rpx;
        &.hide {
          background-color: transparent;
        }
      }
      .active {
        background-color: #c6d6ff;
        color: #4367ff;
      }
    }

    .search-handle {
      width: 100%;
      position: absolute;
      left: 0;
      bottom: 10rpx;
      padding: 12rpx 24rpx;
      background: #fff;
      box-sizing: border-box;
      font-size: 28rpx;
      .button {
        flex: 1;
        color: #fff;
        text-align: center;
        line-height: 60rpx;
      }
      .confirm-button {
        background-color: #4367ff;
        border: 1rpx solid #4367ff;
        color: #fff;
        border-top-right-radius: 60rpx;
        border-bottom-right-radius: 60rpx;
      }
      .reset-button {
        background-color: #fff;
        border: 1rpx solid #4367ff;
        color: #4367ff;
        border-top-left-radius: 60rpx;
        border-bottom-left-radius: 60rpx;
      }
    }
  }
}
</style>
