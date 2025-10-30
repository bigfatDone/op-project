<template>
  <view>
    <u-popup :show="showScreen" :closeOnClickOverlay="true" @close="closeScreen" round="20" mode="bottom">
      <view class="screen_header">
        <view></view>
        <view>全部筛选</view>
        <view><i class="iconfont icon-close" @click="closeScreen" /></view>
      </view>
      <view class="screen_all" :style="{ height: listBoxHeight }">
        <u-collapse ref="collapse" :border="false" :value="['1', '2', '3']">
          <u-collapse-item :border="false" title="客户范围" name="2">
            <view class="screen_options">
              <view class="screen_option" v-for="(item, index) in userScopeList" :key="index">
                <view class="option" :class="{ active: item.value === params.scope }" @click="checkedOptions('radio', 'scope', item.value)">
                  {{ item.label }}
                </view>
              </view>
            </view>
          </u-collapse-item>
        </u-collapse>
        <view class="screen_handle">
          <view class="button reset_button" @click="reset">重置</view>
          <view class="button confirm_button" @click="confirm">确定</view>
        </view>
      </view>
    </u-popup>
  </view>
</template>
<script>
export default {
  props: {
    userScopeObj: {
      type: Object,
      default: () => {}
    },
    type: {
      type: String,
      default: 'serviceNo'
    }
  },
  data() {
    return {
      showScreen: false,
      listBoxHeight: 'calc(100vh - 450rpx)',
      params: {
        scope: ''
      }
    }
  },
  computed: {
    userScopeList() {
      return (this.userScopeObj[this.type] || [])
        .sort((a, b) => {
          return a.sort - b.sort
        })
        .reduce((ele, item) => {
          ele.push({
            label: item.name,
            value: item.scope,
            id: item.menuId || '',
            checked: false
          })
          return ele
        }, [])
    }
  },
  methods: {
    show(params) {
      Object.keys(this.params).forEach((key) => {
        params[key] && (this.params[key] = params[key])
      })
      this.showScreen = true
    },
    closeScreen() {
      this.showScreen = false
    },
    checkedOptions(type, key, value) {
      // 单个按钮选择
      if (type === 'checkOne') {
        if (!this.params[key]) {
          this.params[key] = 1
        } else {
          this.params[key] = ''
        }
      }
      // 单选
      if (type === 'radio') {
        this.params[key] = value
        /* if (this.params[key] === value) {
          this.params[key] = ''
        } else {
          this.params[key] = value
        } */
      }
      if (type === 'checkbox') {
        if (this.params[key].includes(value)) {
          const param = JSON.parse(JSON.stringify(this.params[key]))
          let i = ''
          param.forEach((item, index) => {
            if (item === value) {
              i = index
            }
          })
          this.params[key].splice(i, 1)
        } else {
          this.params[key].push(value)
        }
      }
    },
    reset() {
      this.params = {
        isPayed: '',
        isArrears: '',
        scope: 'self',
        isFollow: '',
        customerStatusList: [],
        sourceChannelList: ''
      }
      // this.$emit('reset', this.params)
    },
    confirm() {
      this.showScreen = false
      this.$emit('confirm', this.params)
    }
  }
}
</script>
<style lang="scss" scoped>
@mixin flexType($align: center, $content: center) {
  display: flex;
  align-items: $align;
  justify-content: $content;
}
@mixin boxMain($fs: 28rpx, $mt: 24rpx, $pd: 24rpx) {
  color: #333;
  padding: 0 $pd;
  margin-top: $mt;
  box-sizing: border-box;
  font-size: $fs;
}
.screen_header {
  @include flexType(center, space-between);
  padding: 24rpx;
}
.screen_all {
  padding: 24rpx 24rpx 100rpx 24rpx;
  background: #fff;
  overflow-y: auto;
  .screen_options {
    @include flexType(center, flex-start);
    flex-wrap: wrap;
    .screen_option {
      width: 33.3333%;
      .option {
        background: #efefef;
        border-radius: 40rpx;
        text-align: center;
        width: 180rpx;
        line-height: 70rpx;
        margin-top: 12rpx;
      }
    }
    .active {
      background: #fff3e7;
      color: #4367ff;
    }
  }
  .screen_handle {
    @include flexType(center, space-between);
    width: 100%;
    position: absolute;
    left: 0;
    bottom: 0;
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
    .confirm_button {
      background: #4367ff;
      border-top-right-radius: 10rpx;
      border-bottom-right-radius: 10rpx;
    }
    .reset_button {
      background: $invalid_color;
      border-top-left-radius: 10rpx;
      border-bottom-left-radius: 10rpx;
    }
  }
}
</style>
