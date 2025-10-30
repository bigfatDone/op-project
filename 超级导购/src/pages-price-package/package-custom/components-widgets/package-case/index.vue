<template>
  <view :class="[setting.marginX ? 'op-p-x-lg' : '']" v-if="renderCaseList.length">
    <view class="package-case op-p-x-lg">
      <div class="package-title op-p-y-lg" v-if="attrs.title" :style="titleStyle">
        {{ attrs.title }}
      </div>
      <div class="package-list op-p-t-lg op-flex op-flex-wrap op-flex-between">
        <template v-for="(item, index) in renderCaseList">
          <div
            class="package-list-item op-relative"
            :class="[listModelClass, index + 1 > perch ? 'op-m-t-lg' : '']"
            :key="item.caseData && item.caseData.id ? item.caseData.id : index"
            @click="jumpToDetail(index)"
            v-if="attrs.collapse === '2' && shrink ? index < perch : true"
          >
            <div v-if="(!attrs.isPack || !attrs.isPack.value) && !isDetail" @click.stop="handleSelect(index)" class="package-custom--add">
              <div class="package-custom--add-bg">
                <sl-icon v-if="item.caseData && selectIds.includes(item.caseData.id)" name="jian" color="red" size="16"></sl-icon>
                <sl-icon v-else name="jia" color="#4378FF" size="16"></sl-icon>
              </div>
            </div>
            <div class="content" :style="{ 'border-radius': perch < 4 ? '16rpx' : '8rpx' }">
              <div class="item-img-box">
                <sl-image-custom
                  height="100%"
                  mode="heightFix"
                  bgColor="f3f3f3"
                  :src="handlePath(item.caseData.coverImage || DEFAULT_NO_DATA_IMAGE, Math.floor(800 / perch))"
                ></sl-image-custom>
              </div>
            </div>
            <div class="op-flex-xy-center op-flex-between">
              <div class="title" :class="{ 'op-nowrap': perch > 1 }" v-if="item.caseData && item.caseData.title">
                {{ item.caseData.title }}
              </div>
            </div>
          </div>
        </template>
        <div
          class="package-list-item hide"
          style="height: 1rpx"
          :class="listModelClass"
          v-for="otherItem in getFlexPerchLength(renderCaseList.length, perch)"
          :key="otherItem"
        />
      </div>
      <view class="op-flex-xy-center op-p-y-lg" @click="handleToggle()" v-if="attrs.collapse === '2'">
        <u-icon
          :label="!shrink ? '收起' : '展开'"
          labelPos="left"
          labelSize="22rpx"
          labelColor="#999"
          space="8rpx"
          :name="!shrink ? 'arrow-up' : 'arrow-down'"
          color="#999"
          size="22rpx"
        ></u-icon>
      </view>
    </view>
  </view>
</template>

<script>
import { handlePath, getFlexPerchLength, objectToStyle } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
const listModel = {
  1: 'oneCols',
  2: 'towCols',
  3: 'threeCols',
  4: 'fourCols',
  5: 'fiveCols'
}
export default {
  name: 'PackageCase',
  props: {
    operationType: {
      type: String,
      default: ''
    },
    // 案例选择列表
    select: {
      type: Array,
      default: () => []
    },
    setting: {
      type: Object,
      default: () => {
        return {}
      }
    },
    attrs: {
      type: Object,
      default: () => {
        return {}
      }
    },
    dataList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE,
      // 真实渲染的案例列表，会异步获取产品数据更新
      renderCaseList: [],
      // 是否折叠
      shrink: this.attrs?.collapse === '2',
      isSingle: this.attrs?.optional === 'single'
    }
  },
  computed: {
    titleStyle() {
      return objectToStyle({
        textAlign: this.attrs.titleTextAlign || 'left',
        fontSize: Number(this.attrs.titleFontSize || 32) + 'rpx'
      })
    },
    perch() {
      return +this.attrs?.listModel || 1
    },
    listModelClass() {
      return listModel[this.perch]
    },
    isDetail() {
      return this.operationType === 'detail'
    },
    // 根据operationType操作类型获取实际案例列表
    caseList() {
      const caseList = this.isDetail ? this.select : this.dataList
      return (caseList || []).reduce((prev, next) => {
        if (next?.caseData?.id) {
          prev.push(next)
        }
        return prev
      }, [])
    },
    caseIds() {
      return (this.caseList || []).map((item) => {
        return item?.caseData?.id
      })
    },
    // 已选数据ids
    selectIds() {
      return (this.select || []).map((item) => {
        return item.caseData.id
      })
    }
  },
  watch: {
    caseIds: {
      immediate: true,
      deep: true,
      handler: function () {
        this.getCaseInfoList()
      }
    }
  },
  methods: {
    handlePath,
    getFlexPerchLength,
    // 收缩
    handleToggle() {
      this.shrink = !this.shrink
    },
    // 选择产品
    handleSelect(index) {
      const item = this.renderCaseList[index]
      if (this.isSingle) {
        this.select.splice(0, this.select.length)
        this.select.push(item)
      } else {
        const curIndex = this.selectIds.indexOf(item.caseData.id)
        if (curIndex > -1) {
          this.select.splice(curIndex, 1)
        } else {
          this.select.push(item)
        }
      }
      this.$emit('input', this.select)
    },
    // 获取线上产品数据进行更新
    async getCaseInfoList() {
      if (!this.caseIds.length) {
        return
      }
      const { status, data: caseList } = await this.$http('material/getCaseInfoList', this.caseIds, { hasToast: false })
      if (!status || !caseList.length) {
        this.renderCaseList = this.caseList
        return
      }
      const caseMapData = (caseList || []).reduce((prev, next) => {
        prev[next.id] = next
        return prev
      }, {})
      this.renderCaseList = this.caseList.reduce((prev, next) => {
        const caseData = next?.caseData || {}
        const caseInfo = caseMapData[caseData.id]
        prev.push({
          caseData: {
            ...caseData,
            title: caseInfo?.name || caseData.title,
            coverImage: caseInfo?.url || caseData.coverImage,
            businessType: caseInfo?.type || 'DESIGN_CASE'
          }
        })
        return prev
      }, [])
    },
    jumpToDetail(index) {
      const { id: caseId, businessType } = this.renderCaseList[index]?.caseData || {}
      if (!caseId) {
        return
      }
      this.$jumpTo({
        name: 'case-info',
        params: {
          caseId,
          businessType: businessType || 'DESIGN_CASE'
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.package-case {
  background-color: #fff;
  border-radius: 16rpx;
}
.package-title {
  font-weight: 500;
  font-size: 32rpx;
  color: #333333;
  border-bottom: 1rpx solid #eee;
}
.package-list {
  border-radius: 16rpx;
  background-color: #fff;
  .package-list-item {
    .content {
      margin-bottom: 16rpx;
      width: 100%;
      background-color: #f3f3f3;
      overflow: hidden;
    }
    .title {
      font-weight: 400;
      font-size: 30rpx;
      color: #333333;
    }
    &.hide {
      border: none;
      background-color: transparent;
    }
    &.oneCols {
      width: 100%;
      .item-img-box {
        height: 500rpx;
      }
    }
    &.towCols {
      width: calc((100% - 16rpx) / 2);
      .item-img-box {
        height: 240rpx;
      }
    }
    &.threeCols {
      width: calc((100% - 32rpx) / 3);
      .item-img-box {
        height: 152rpx;
      }
      .title {
        font-size: 24rpx;
      }
    }
    &.fourCols {
      width: calc((100% - 48rpx) / 4);
      .item-img-box {
        height: 112rpx;
      }
      .title {
        font-size: 24rpx;
      }
    }
    &.fiveCols {
      width: calc((100% - 64rpx) / 5);
      .item-img-box {
        height: 84rpx;
      }
      .title {
        font-size: 24rpx;
      }
    }
  }
}
</style>
