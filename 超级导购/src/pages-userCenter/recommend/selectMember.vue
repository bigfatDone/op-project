<template>
  <view class="op_main op_flex op-flex-column op_height100 op-bg-color">
    <LetterList
      ref="letterListRef"
      class="op_col_12 op_height100"
      :letterDataList="letterDataList"
      :letterObjectList="letterObjectList"
      :isHaveTop="true"
      :topHeight="67"
      :isHaveFoot="!!userShowList.length"
      :listIsShow="listIsShow"
      v-if="isLoadEnd"
    >
      <!-- 搜索框 -->
      <view class="op_col_12 op-bg-fff op_padding_rl1 op_border_bottom1_eee" slot="top">
        <view class="op_col_12 op_flex search_box op_border_bottom1_fff">
          <view class="op_flex">
            <i class="iconfont icon-sousuo"></i>
          </view>
          <input
            class="op_flex1 op-color-999"
            placeholder-class="op-color-999"
            type="text"
            :value="searchTxt"
            placeholder="请输入人员姓名"
            :maxlength="100"
            @input="inputEdit"
            @blur="inputEdit"
            @confirm="inputEdit"
          />
          <view class="op_flex op_flex_center op_margin_left05 op-color-fff search_button" @tap="toSearch()">
            <text>搜索</text>
          </view>
        </view>
      </view>

      <!-- 中间列表 -->
      <view class="op_col_12" slot="list">
        <ul class="op_col_12" v-if="letterDataList.length">
          <li :id="letterTitle" class="op_col_12" v-for="(letterTitle, letterIndex) in letterDataList" :key="letterIndex">
            <view class="op_col_12" v-if="letterObjectList[letterTitle] && letterObjectList[letterTitle].length">
              <view class="op_col_12 op_padding05 op-bg-color op-color-333">{{ letterTitle }}</view>
              <ul class="op_col_12 op_padding_rl05 op-bg-fff">
                <li
                  class="op_col_12 op_flex op_padding_tb05"
                  :class="{ op_border_bottom1_eee: index2 < letterObjectList[letterTitle].length - 1 }"
                  v-for="(item2, index2) in letterObjectList[letterTitle]"
                  :key="index2"
                >
                  <checkbox-group class="op_flex" @change="checkboxChange($event, letterTitle, index2)">
                    <checkbox color="#4477bc" :value="item2.value" :checked="item2.checked" />
                  </checkbox-group>
                  <view class="op_flex1 letter_title" @tap="selectUser(letterTitle, index2)">{{ item2.name }}</view>
                </li>
              </ul>
            </view>
          </li>
        </ul>
        <NoData desc="这里没有数据了哦" :isLoading="false" v-else />
      </view>

      <!-- 底部按钮 -->
      <view
        class="op_col_12 op_height_line2 op_border_radius05 op-bg-color-wxwork op-color-fff op_text_center"
        @tap="submitReassign()"
        slot="foot"
      >
        提交
      </view>
    </LetterList>
    <NoData :desc="!isLoadEnd ? '数据加载中..' : '暂无数据'" :isLoading="!isLoadEnd" v-else />
  </view>
</template>

<script>
import CommonMixin from '../static/mixins/CommonMixin'
import LetterList from '../components/LetterList'
import NoData from '../components/NoData'

import { convertToPinyin } from '../static/plugins/pinyin-code'

export default {
  components: {
    LetterList,
    NoData
  },
  mixins: [CommonMixin],
  data() {
    return {
      isLoadEnd: false,
      listIsShow: false,
      query: null,
      searchTxt: '',
      letterDataList: [],
      letterObjectListCopy: {},
      letterObjectList: {},
      userList: [],
      userShowList: [],
      isMultiSelect: false
    }
  },
  computed: {},
  methods: {
    // 搜索框变化
    inputEdit(e) {
      this.searchTxt = e.detail.value
      this.$forceUpdate()
      this.$nextTick(() => {
        if (!this.searchTxt) {
          this.userShowList = JSON.parse(JSON.stringify(this.userList))
          this.resetDataList(this.userShowList)
        }
      })
    },
    // 搜索
    toSearch() {
      const newList = []
      this.userList.forEach((item) => {
        if (item.name.includes(this.searchTxt)) {
          newList.push(item)
        }
      })
      this.userShowList = newList
      this.resetDataList(this.userShowList)
    },
    // 重置字母表数据列表
    resetDataList(list) {
      this.letterDataList = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
      this.letterDataList.forEach((letterItem) => {
        this.letterObjectList[letterItem] = [
          // 格式
          // {
          // letter: '',
          //   id: '',
          //   name: '这里是' + item,
          //   value: index,
          //   checked: false
          // }
        ]
        list.forEach((userItem, userIndex) => {
          let namePinyin = convertToPinyin(userItem.name)
          namePinyin = namePinyin.substr(0, 1).toUpperCase()
          if (namePinyin === letterItem) {
            this.letterObjectList[letterItem].push({
              letter: letterItem,
              id: userItem.id,
              name: `${userItem.name}-${userItem.shopName}-${userItem.positionName}`,
              value: userIndex, // todo userItem.id
              checked: false
            })
          }
        })
      })
      this.$forceUpdate()
      for (const key in this.letterObjectList) {
        if (Object.hasOwnProperty.call(this.letterObjectList, key)) {
          const element = this.letterObjectList[key]
          if (!element.length) {
            const targetIndex = this.letterDataList.indexOf(key)
            this.letterDataList.splice(targetIndex, 1)
          }
        }
      }
      this.$forceUpdate()
    },
    // 重置已选
    async resetSelected(letterTitle, index2, checked) {
      // 只单选
      if (!this.isMultiSelect) {
        await this.resetDataList(this.userShowList)
      }
      this.letterObjectList[letterTitle][index2].checked = checked
      this.$forceUpdate()
    },
    // 选择框变化
    checkboxChange(e, letterTitle, index2) {
      const checked = !!e?.detail?.value?.length
      this.resetSelected(letterTitle, index2, checked)
    },
    // 选择人员
    async selectUser(letterTitle, index2) {
      const checked = !this.letterObjectList[letterTitle][index2].checked
      this.resetSelected(letterTitle, index2, checked)
    },
    // 检测是否已选
    async checkIsSelected() {
      return new Promise((resolve) => {
        const newList = []
        for (const key in this.letterObjectList) {
          if (Object.hasOwnProperty.call(this.letterObjectList, key)) {
            const oldList = this.letterObjectList[key]
            if (oldList.length) {
              oldList.forEach((item) => {
                if (item.checked) {
                  newList.push(item)
                }
              })
            }
          }
        }
        resolve(newList)
      })
    },
    // 提交分配报备
    async submitReassign() {
      const selectedList = await this.checkIsSelected()
      if (!selectedList.length) {
        return uni.showToast({
          title: '请选择人员',
          icon: 'none'
        })
      }
      const responseData = await this.$uniAjax(
        'userCenter/reportReassign',
        {
          reportIds: [this?.query?.ids],
          processorId: selectedList[0].id
        },
        { loading: true, hasToast: false }
      )
      uni.showModal({
        title: '温馨提示',
        content: responseData?.status ? '提交成功' : responseData.message,
        showCancel: false,
        confirmText: '好的',
        complete: () => {
          if (responseData?.status) {
            uni.setStorageSync('recommendListIsUpdate', 1)
            uni.navigateBack()
          }
        }
      })
    },
    // 获取分配人员列表
    async getList() {
      if (!this?.query?.ids) {
        this.userList = []
        this.listIsShow = true
        return
      }
      this.listIsShow = false
      // ids:多个逗号分隔
      const responseData = await this.$uniAjax(
        'userCenter/reportAssignee',
        {
          ids: this?.query?.ids
        },
        { loading: true, hasToast: false }
      )
      const list = responseData?.data?.length ? responseData.data : []
      list.forEach((item) => {
        item.checked = false
      })
      this.userList = list
      // todo 测试数据
      // this.userList = [
      //   {
      //     id: '',
      //     name: '梁先生',
      //     shopName: '大星店',
      //     positionName: '导购'
      //   }
      // ]

      this.userShowList = JSON.parse(JSON.stringify(this.userList))
      this.$forceUpdate()
      await this.resetDataList(this.userShowList)
      this.$nextTick(() => {
        this.listIsShow = true
      })
    },
    async initStart() {
      await this.getList()
      this.isLoadEnd = true
    }
  },
  onLoad(query) {
    this.query = query || null
    this.isMultiSelect = query?.isMultiSelect === 'yes'
  },
  async onShow() {
    this.initStart()
  },
  async onPullDownRefresh() {
    setTimeout(() => {
      uni.stopPullDownRefresh()
    }, 300)
    this.isLoadEnd = false
    this.initStart()
  }
}
</script>
<style lang="scss">
@import '../scss/iconfont.css';
@import '../scss/base_reset.css';
@import '../scss/op_flex.scss';
@import '../scss/op_base.scss';

.search_box {
  height: 74rpx;
  border-radius: 37rpx;
  border: 2rpx solid #c4d5ff;
  margin: 24rpx 0;
  .icon-sousuo {
    width: 31rpx;
    height: 31rpx;
    margin: 20rpx;
    color: #999999;
  }
  input {
    height: 70rpx;
    line-height: 70rpx;
    font-size: 24rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #191919;
    line-height: 33rpx;
  }
  .search_button {
    width: 120rpx;
    height: 70rpx;
    background: linear-gradient(90deg, #6c95ff 0%, #4378ff 100%);
    border-radius: 35rpx;
    border: 4rpx solid #c4d5ff;
    text {
      font-size: 28rpx;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      line-height: 40rpx;
    }
  }
}

.letter_title {
  font-size: 28rpx;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 500;
  color: #333333;
}
</style>
