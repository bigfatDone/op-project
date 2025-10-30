<template>
  <div class="card target-setting">
    <div class="title">目标值配置</div>
    <div v-for="(item, index) in taskList" :key="index" class="target-list">
      <div class="target-title-row">
        <div class="op-flex target-title">
          指标{{ index + 1 }}：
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
        <div class="add-brand-list">
          <div class="shadow-block">
            <div class="brand-list">
              <div
                v-for="(subItem, subIndex) in item.targetList"
                :key="subIndex"
                class="brand"
                :class="{ active: item.activeClassify === subIndex }"
                @click="chooseClassify(item, subIndex)"
              >
                <!-- <div class="close">
                    <u-icon name="close" size="18" color="#ffffff"></u-icon>
                  </div> -->
                {{ subItem.marketClassifyName }}
              </div>
            </div>
          </div>
          <!-- <div class="add-button">
              <u-icon name="plus" size="32" color="#ffffff"></u-icon>
            </div> -->
        </div>
        <div v-for="(classify, cIndex) in item.targetList[item.activeClassify].targetList" :key="cIndex" class="input-item">
          <div class="label">{{ classify.marketLevel }}单个商场目标值：</div>
          <input
            v-model="classify.targetNumber"
            type="digit"
            placeholder="请输入考核目标，不填写即无需考核"
            placeholder-style="font-size: 19rpx"
          />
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
import { mapGetters } from 'vuex'
import { handlePath } from '@/utils/tools'
import { targetTypeList, marketList } from '@/pages-activity/static/index'
export default {
  name: 'OrgMission',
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
      taskList: [],
      targetTypeList,
      marketList,
      showTargetType: false,
      currentIndex: 0,
      classifyList: [],
      imgList: [
        handlePath('oppeinAI/32lovehome/promotionTools/brand/kpi/up.png', 200, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/kpi/down.png', 200, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/kpi/del.png', 200, true)
      ]
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo'])
  },
  async created() {
    await this.getMarketClassifyList()
    if (this.isAdd) {
      this.addItem()
    }
  },
  methods: {
    init(list) {
      this.taskList = list
      this.taskList.forEach((item) => {
        item.isShow = true
        this.chooseClassify(item, 0)
      })
    },
    getData() {
      const data = this.$deepClone(this.taskList)
      data.forEach((item) => {
        delete item.activeClassify
      })
      return data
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
      const item = {
        targetType: '',
        targetList: [],
        isShow: true
      }
      this.classifyList.forEach((classify) => {
        const subItem = {
          marketClassify: classify.code,
          marketClassifyName: classify.name,
          targetList: []
        }
        this.marketList.forEach((market) => {
          subItem.targetList.push({
            marketLevel: market,
            targetNumber: ''
          })
        })
        item.targetList.push(subItem)
      })
      item.activeClassify = 0
      this.taskList.push(item)
      console.log(this.taskList, 'this.taskList')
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
      this.$forceUpdate()
    },
    async getMarketClassifyList() {
      const { status, data, message } = await this.$http('activity/kpi/getMarketClassifyList', {
        activityId: this.activityInfo.id
      })
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.classifyList = data
    },
    chooseClassify(item, index) {
      this.$set(item, 'activeClassify', index)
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
  .target-list {
    border-bottom: 1px solid #f7f7f7;
    padding-bottom: 46rpx;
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
    .add-brand-list {
      display: flex;
      align-items: flex-end;
      margin-top: 18rpx;
      .add-button {
        width: 74rpx;
        height: 57rpx;
        text-align: center;
        line-height: 57rpx;
        background: #b2b1b1;
        border-radius: 5px;
        flex-shrink: 0;
      }
      .shadow-block {
        position: relative;
        padding-right: 20rpx;
        flex: 1;
        display: flex;
        flex-shrink: 0;
        box-sizing: border-box;
        overflow: hidden;
      }
      .shadow-block::after {
        position: absolute;
        top: 0;
        bottom: 0;
        right: 14rpx;
        width: 20rpx;
        content: '';
        display: block;
        background: #fff;
        box-shadow: -4rpx 0 20rpx 10rpx #fff;
      }
      .brand-list {
        width: 100%;
        overflow: scroll;
        display: flex;
        align-items: flex-end;
        height: 72rpx;
        position: relative;
      }
      .brand.active {
        color: #ffffff;
        background: #ea3e43;
        border: 0;
      }
      .brand {
        flex-shrink: 0;
        .close {
          position: absolute;
          right: -10rpx;
          top: -16rpx;
          width: 34rpx;
          height: 34rpx;
          border-radius: 50%;
          background: #b2b1b1;
          border: 2px solid #ffffff;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        height: 57rpx;
        line-height: 57rpx;
        position: relative;
        padding: 0 34rpx;
        border: 1px solid #8f8f8f;
        background: #f2f3f5;
        font-size: 28rpx;
        color: #8f8f8f;
        border-radius: 5px;
        margin-right: 20rpx;
      }
    }
  }

  .input-item {
    margin-top: 19rpx;
    display: flex;
    align-items: center;
    background: #f2f3f5;
    padding-top: 12rpx;
    padding-bottom: 12rpx;
    padding-left: 23rpx;
    padding-right: 23rpx;
    margin-bottom: 7rpx;
    .label {
      font-size: 26rpx;
    }

    input {
      flex: 1;
      text-align: right;
    }
  }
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
.mission-info {
  padding-top: 18rpx;
  .cell {
    padding: 35rpx 0;
    border-bottom: 1px solid #d4d4d4;
    display: flex;
    justify-content: space-between;
    > span:first-child {
      color: #333333;
      font-weight: bold;
      font-size: 30rpx;
    }
    > div {
      color: #6a6a6a;
    }
  }
  .cell:last-child {
    border-bottom: 0;
  }
}
</style>
