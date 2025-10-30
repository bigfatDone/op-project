<template>
  <div class="main">
    <div class="filter">
      <div class="filter-item" :class="{ active: (open && activeIndex === 0) || highlightIndex === 0 }" @click="openFilter(0)">
        <div class="filter-item-text">{{ typeName(curType) }}</div>
        <u-icon
          :name="open && activeIndex === 0 ? 'arrow-up' : 'arrow-down'"
          :color="(open && activeIndex === 0) || highlightIndex === 0 ? '#ee8b43' : '#333'"
          bold
        ></u-icon>
      </div>
      <div
        v-if="isShowAction"
        class="filter-item"
        :class="{ active: (open && activeIndex === 1) || highlightIndex === 1 }"
        @click="openFilter(1)"
      >
        <div class="filter-item-text">行为筛选</div>
        <u-icon
          :name="open && activeIndex === 1 ? 'arrow-up' : 'arrow-down'"
          :color="(open && activeIndex === 1) || highlightIndex === 1 ? '#ee8b43' : '#333'"
          bold
        ></u-icon>
      </div>
    </div>
    <u-transition :show="open" mode="fade-up">
      <div class="content">
        <template v-if="activeIndex === 0">
          <div
            class="type-item"
            v-for="(item, index) in typeList"
            :key="index"
            :class="{ active: curType === item.value }"
            @click="clickType(item, index)"
          >
            {{ item.name }}
          </div>
        </template>
        <template v-else>
          <view class="action-content">
            <scroll-view :scroll-y="true" style="height: calc(100vh - 800rpx)">
              <div v-for="(item, index) in actionList" :key="index">
                <template v-if="item.show">
                  <div class="action-title">{{ item.actionTitle }}</div>
                  <div class="action-list">
                    <div
                      class="action"
                      :class="{ active: isActive(action), hide: !action.show }"
                      v-for="(action, i) in item.list"
                      :key="i"
                      @click="selectAction(action)"
                    >
                      {{ action.name }}
                    </div>
                  </div>
                </template>
              </div>
            </scroll-view>
            <div class="footer">
              <CustomButton
                width="209rpx"
                height="85rpx"
                background="#F6F6F6"
                text-color="#131313"
                radius="16rpx"
                font-size="30rpx"
                margin="0 15rpx"
                @onClick="reset"
              >
                清空
              </CustomButton>
              <CustomButton
                width="450rpx"
                height="85rpx"
                background="#EE8B43"
                text-color="#ffffff"
                radius="16rpx"
                font-size="30rpx"
                margin="0 15rpx"
                @onClick="confirm"
              >
                确认
              </CustomButton>
            </div>
          </view>
        </template>
      </div>
    </u-transition>
  </div>
</template>

<script>
import CustomButton from '@/pages-activity/components/CustomButton'

export default {
  name: 'FilterBar',
  components: {
    CustomButton
  },
  props: {
    actionList: {
      type: Array,
      default: () => []
    },
    activeAction: {
      type: Array,
      default: () => []
    },
    isShowAction: {
      type: Boolean,
      default: true
    },
    typeList: {
      type: Array,
      default: () => {
        return [
          {
            name: '全部客户',
            value: 3
          },
          {
            name: '商场客户',
            value: 2
          },
          {
            name: '本店客户',
            value: 1
          },
          {
            name: '我的客户',
            value: 0
          }
        ]
      }
    }
  },
  data() {
    return {
      open: false,
      activeIndex: 0,
      curType: 0,
      highlightIndex: -1,
      selectedAction: []
    }
  },
  computed: {
    typeName(curType) {
      return (curType) => {
        const res = this.typeList.find((item) => item.value === curType)
        return res.name
      }
    },
    isActive(action) {
      return (action) => {
        const res = this.selectedAction.find((a) => action.name === a.name)
        return !!res
      }
    }
  },
  created() {
    this.selectedAction = this.activeAction
    this.curType = this.typeList[0].value
  },

  methods: {
    openFilter(index) {
      if (this.activeIndex === index) {
        this.open = !this.open
      } else {
        this.activeIndex = index
        this.open = true
      }
    },
    closeFilter() {
      this.open = false
      this.highlightIndex = -1
    },
    highlight(index) {
      this.highlightIndex = index
    },
    clickType(item, index) {
      this.curType = item.value
      this.$emit('customerTypeChange', this.curType)
      this.closeFilter()
    },
    confirm() {
      this.closeFilter()
      this.$emit('actionChange', this.selectedAction)
    },
    reset() {
      this.selectedAction = []
    },
    selectAction(item) {
      const index = this.selectedAction.findIndex((a) => item.name === a.name)
      if (index !== -1) {
        this.selectedAction.splice(index, 1)
      } else {
        this.selectedAction.push(item)
      }
    }
  }
}
</script>

<style scoped lang="scss">
.main {
  position: relative;
  margin-bottom: 20rpx;
  background: #fff;
  .filter {
    display: flex;
    color: #333;
    font-size: 28rpx;
    .filter-item {
      padding: 20rpx 0;
      flex: 1;
      display: flex;
      justify-content: center;
      .filter-item-text {
        margin-right: 10rpx;
      }
    }
    .active {
      color: #ee8b43;
    }
  }
  .content {
    position: absolute;
    left: 0;
    right: 0;
    z-index: 999;
    background: #fff;
  }
}

.slot-content {
  background: #ffffff;
  box-shadow: 0px 12rpx 16rpx 0px rgba(150, 150, 150, 0.19);
}

.action-content {
  background: #ffffff;
  height: calc(100vh - 510rpx);
}

.type-item {
  padding: 30rpx 0;
  font-size: 28rpx;
  text-align: center;
  border-bottom: 1px solid #e6e6e6;
}

.type-item:last-child {
  border-bottom: none;
}

.type-item.active {
  color: #f49712;
}

.footer {
  padding: 37rpx 15rpx;
}

.action-title {
  padding-left: 32rpx;
  font-size: 27rpx;
  font-weight: bold;
  margin-bottom: 21rpx;
}

.action-list {
  display: flex;
  flex-wrap: wrap;
  padding: 0 15rpx;
  margin-bottom: 39rpx;

  .action {
    width: 210rpx;
    height: 70rpx;
    background: #f6f6f6;
    border-radius: 35rpx;
    text-align: center;
    line-height: 70rpx;
    font-size: 27rpx;
    color: #494949;
    margin-bottom: 19rpx;
    margin-left: 15rpx;
    margin-right: 15rpx;
  }

  .action.active {
    color: #ee8b43;
    background: #fef1eb;
  }

  .action.hide {
    display: none;
  }
}
</style>
