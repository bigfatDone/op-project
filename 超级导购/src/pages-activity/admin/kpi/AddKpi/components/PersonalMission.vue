<template>
  <div class="card target-setting">
    <div class="title">目标值配置</div>
    <div v-for="(item, index) in taskList" :key="index" class="target-list">
      <div class="target-title-row">
        <div class="op-flex target-title">
          <span>指标{{ index + 1 }}：</span>
          <span @click="showTargetTypeFun(index)" class="op-flex-xy-center">
            {{ item.targetType ? getTargetTypeName(item.targetType) : '请选择指标' }}
            <u-icon name="arrow-down" color="#131313"></u-icon>
          </span>
        </div>
        <div>
          <div class="op-flex-xy-center list-button gray" @click="toggleItem(item)">
            <img :src="item.isShow ? imgList[0] : imgList[1]" />
            {{ item.isShow ? '收起' : '展开' }}
          </div>
          <div v-if="!isUnderway" class="op-flex-xy-center list-button red" @click="delItem(index)">
            <img :src="imgList[2]" />
            删除
          </div>
        </div>
      </div>
      <div v-show="item.isShow">
        <div class="input-item">
          <div class="label">单人目标值：</div>
          <u-input v-model="taskList[index].targetNumber" type="digit" placeholder="请填写" fontSize="28rpx" border="none"></u-input>
        </div>
      </div>
    </div>
    <div v-if="!isUnderway" class="button-row" @click="addItem">
      <span class="add-btn">+</span>
      <span>新增指标</span>
    </div>
    <u-picker
      :show="showTargetType"
      :columns="[targetTypeList]"
      keyName="label"
      @confirm="changeTargetType"
      :closeOnClickOverlay="true"
      @close="showTargetType = false"
      @cancel="showTargetType = false"
    ></u-picker>
  </div>
</template>

<script>
import { handlePath } from '@/utils/tools'
import { targetTypeList } from '@/pages-activity/static/index'
export default {
  name: 'PersonalMission',
  props: {
    isAdd: {
      type: Boolean,
      default: false
    },
    isUnderway: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      targetTypeList,
      taskList: [],
      showTargetType: false,
      currentIndex: 0,
      imgList: [
        handlePath('oppeinAI/32lovehome/promotionTools/brand/kpi/up.png', 200, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/kpi/down.png', 200, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/kpi/del.png', 200, true)
      ]
    }
  },
  created() {
    if (this.isAdd) {
      this.addItem()
    }
  },
  methods: {
    init(list) {
      this.taskList = list
      this.taskList.forEach((item) => {
        item.isShow = true
      })
    },
    getData() {
      return this.taskList
    },
    getTargetTypeName(type) {
      const res = this.targetTypeList.find((item) => item.value === type)
      return res ? res.label : ''
    },
    showTargetTypeFun(index) {
      this.currentIndex = index
      this.showTargetType = true
    },
    changeTargetType({ value }) {
      this.taskList[this.currentIndex].targetType = value[0].value
      this.showTargetType = false
    },
    addItem() {
      if (this.taskList.length === 3) {
        this.$Toast('每个阶段只可选择1-3个指标哦~')
        return
      }
      this.taskList.push({
        targetType: '',
        targetNumber: '',
        isShow: true
      })
    },
    delItem(index) {
      if (this.taskList.length === 1) {
        this.$Toast('每个阶段只可选择1-3个指标哦~')
        return
      }
      this.taskList.splice(index, 1)
    },
    toggleItem(item) {
      this.$set(item, 'isShow', !item.isShow)
    }
  }
}
</script>

<style scoped lang="scss">
.card {
  margin-left: 30rpx;
  margin-right: 30rpx;
  background: #ffffff;
  border-radius: 24rpx;
  padding: 0 30rpx;
  margin-bottom: 24rpx;
}
.target-setting {
  padding-top: 37rpx;
  .title {
    font-size: 35rpx;
    font-weight: bold;
  }
  .target-title-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 32rpx;

    > div:last-child {
      display: flex;
      .list-button {
        width: 100rpx;
        height: 43rpx;
        line-height: 43rpx;
        border-radius: 5rpx;
        text-align: center;
        color: #ffffff;
        font-size: 26rpx;
        margin-right: 10rpx;
      }
      .list-button:last-child {
        margin-right: 0;
      }
      .gray {
        background: #999999;
      }
      .red {
        background: #ea3e43;
      }
    }
    .target-title {
      font-size: 29rpx;
      > span {
        margin-right: 10rpx;
      }
    }
    .list-button {
      img {
        margin-right: 8rpx;
        width: 20rpx;
        height: 21rpx;
      }
    }
  }
  .input-item {
    margin-top: 19rpx;
    display: flex;
    align-items: center;
    background: #f2f3f5;
    padding-top: 16rpx;
    padding-bottom: 16rpx;
    padding-left: 23rpx;
    padding-right: 23rpx;
    .label {
      font-size: 26rpx;
    }

    input {
      flex: 1;
      text-align: right;
    }
  }
}
.target-list {
  padding-bottom: 25rpx;
  border-bottom: 1px solid #f7f7f7;
}
.button-row {
  display: flex;
  align-items: center;
  justify-content: center;
  padding-top: 20rpx;
  padding-bottom: 20rpx;
  color: #f49712;
  font-size: 29rpx;
  .add-btn {
    width: 29rpx;
    height: 29rpx;
    text-align: center;
    line-height: 29rpx;
    font-weight: bold;
    color: #f49712;
    font-size: 38rpx;
    border: 1px solid #f49712;
    margin-right: 19rpx;
  }
}
</style>
