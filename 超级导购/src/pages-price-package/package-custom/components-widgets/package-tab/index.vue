<template>
  <view :class="[setting.marginX ? 'op-p-x-lg' : '']">
    <view class="package-tab">
      <sl-u-tabs
        :list="tabList"
        keyName="label"
        :scrollStyle="scrollStyle[tabStyle]"
        :navStyle="navStyle[tabStyle]"
        :itemStyle="itemStyle[tabStyle]"
        :activeItemStyle="activeItemStyle[tabStyle]"
        :inactiveStyle="inactiveStyle[tabStyle]"
        :activeStyle="activeStyle[tabStyle]"
        :lineColor="lineColor[tabStyle]"
        :showLink="showLink[tabStyle]"
        :current="currentTabIndex"
        @click="handleClickTabs"
        :is-scroll="true"
      ></sl-u-tabs>

      <view :class="[setting.paddingX ? 'op-p-lg' : '', tabStyle]">
        <view v-for="(item, index) in children" :key="index">
          <view v-show="item.id === currentTabId">
            <PackageRender
              v-for="(cItem, cIndex) in item.children"
              :key="cItem.id"
              :item="cItem"
              @onRenderInput="onRenderInput($event, cIndex, index)"
              :operationType="operationType"
            ></PackageRender>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import PackageRender from '../render.vue'
export default {
  name: 'PackageTab',
  components: {
    PackageRender
  },
  props: {
    operationType: {
      type: String,
      default: ''
    },
    setting: {
      type: Object,
      default: () => {
        return {}
      }
    },
    attrs: {
      type: Object,
      default: () => ({})
    },
    tabList: {
      type: Array,
      default: () => []
    },
    children: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      currentTabIndex: 0,
      scrollStyle: {
        'border-line': { background: '#fff' },
        button: {
          // background: '#f5f5f5'
        }
      },
      navStyle: {
        'border-line': { padding: '0 6px', height: '100rpx', background: '#fff' },
        button: {
          height: '110rpx',
          'align-items': 'center'
        }
      },
      itemStyle: {
        'border-line': { padding: '0 12px', height: '100rpx' },
        button: {
          height: '42rpx',
          padding: '12rpx 24rpx',
          background: '#f5f5f5',
          'border-radius': '66rpx',
          'margin-right': '22rpx'
        }
      },
      activeItemStyle: {
        'border-line': { fontSize: '34rpx', fontWeight: 500, color: '#1677FF' },
        button: { fontSize: '34rpx', fontWeight: 500, background: '#1677FF' }
      },
      inactiveStyle: {
        'border-line': { fontSize: '34rpx', fontWeight: 400, color: '#333' },
        button: { fontSize: '30rpx', fontWeight: 400, color: '#333' }
      },
      activeStyle: {
        'border-line': { fontSize: '34rpx', fontWeight: 500, color: '#1677FF' },
        button: { fontSize: '30rpx', fontWeight: 500, color: '#fff' }
      },
      lineColor: {
        'border-line': '#1677FF',
        button: 'transparent'
      },
      showLink: {
        'border-line': true,
        button: false
      }
    }
  },
  computed: {
    tabStyle() {
      const model = this?.attrs?.model
      return model && this.navStyle[model] ? model : 'border-line'
    },
    currentTabId() {
      return this.tabList[this.currentTabIndex].id
    }
  },
  methods: {
    handleClickTabs(e) {
      this.currentTabIndex = e.index
    },
    onRenderInput(data, cIndex, index) {
      this.children[index].children[cIndex] = data
      this.$emit('input', this.children)
    }
  }
}
</script>

<style lang="scss" scoped></style>
