<template>
  <view class="op_height100">
    <sl-navbar :showSearchBtn="false" :autoBack="false" @customBack="customBack"></sl-navbar>
    <view class="top_main">
      <!-- 顶部tabs -->
      <view class="top_tabs op-bg-fff">
        <ul class="top_tabs_ul" v-if="topTabList && topTabList.length">
          <li
            class="top_tabs_li"
            :class="{ active_li: item.checked }"
            v-for="(item, index) in topTabList"
            :key="index"
            @tap="topTabChange(index)"
          >
            <text :class="{ active_text: item.checked, normal_text: !item.checked }">{{ item.name }}</text>
            <view class="op_position_absolute op_zindex9 edited" v-if="item.selected">
              <view class="op_flex_center circle">
                <u-icon name="checkmark" color="#ffffff" size="8"></u-icon>
              </view>
            </view>
          </li>
        </ul>
      </view>
    </view>
    <view class="content_main" v-if="topTabList.length" :style="scrollHeight">
      <view class="op_flex content_main" v-if="leftTabList.length" :style="scrollHeight">
        <!-- 左边tabs-->
        <scroll-view
          scroll-y
          scroll-anchoring
          scroll-with-animation
          :scroll-into-view="scrollViewId1"
          class="op_position_relative op_flex left_tabs"
          :style="scrollHeight"
        >
          <ul class="left_tabs_ul">
            <li
              class="op_position_relative left_tabs_li"
              :class="{ active_li: item.checked, radius_bottom_right: item.isBottomRadius, radius_top_right: item.isTopRadius }"
              :id="'leftTabs' + index"
              v-for="(item, index) in leftTabList"
              :key="index"
              @tap="leftTabChange(index)"
            >
              <view class="op_position_absolute op_zindex9 left_occupy" v-if="item.checked"></view>
              <text :class="{ active_text: item.checked, normal_text: !item.checked }">{{ item.name }}</text>
            </li>
          </ul>
        </scroll-view>
        <!-- 右边scroll -->
        <view class="op_position_relative op_flex1 right_scroll op_overflow_yscroll" :style="scrollHeight">
          <view class="right_scroll_list">
            <!-- 推荐类 -->
            <RecommendRecord
              ref="RecommendRecord"
              pageCallBack="simplifybookguileituijian"
              :list="leftTabList[leftTabKey].children"
              :tagParentId="leftTabList[leftTabKey].id"
              :selectSpaceCode="topTabList[topTabKey].code"
              :selectColumnCode="leftTabList[leftTabKey].code"
              @delete="deleteRecommendRecordItem"
            />
          </view>
        </view>
      </view>
    </view>

    <div class="bottom-panel op-p-lg bottom-btn-safe-padding-bottom">
      <div class="btn" :class="[saveDisabled && 'disabled']" @click="submitClick">开始设计</div>
    </div>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { btnCollector, objectToQuery } from '@/utils/tools'
import { getBoundingClientRect } from '@/utils/uniapi'
import RecommendRecord from '@/pages-measuring/components/recommend-record.vue'
import { Confirm, Modal } from '@/utils/dialog'
import env from '@/utils/env'

export default {
  components: {
    RecommendRecord
  },
  data() {
    return {
      query: {},
      snapshotJsonId: '916412329687166976',
      scrollViewId1: '',
      scrollHeight: 'height:456px;',
      topTabKey: 0,
      topTabList: [],
      leftTabKey: 0,
      leftTabList: [],
      saveIsChange: false,
      disabled: true
      // aiDesignWhite: false
    }
  },
  computed: {
    ...mapGetters(['systemInfo']),
    saveDisabled() {
      // 【关于智能设计中展示的柜类推荐数据和定制柜类的展示内容同步的功能需求】https://www.tapd.cn/42063545/prong/stories/view/1142063545001166982
      return false
      // 厨房-橱柜不需要选择柜类推荐就可以进智能设置页面
      // if (this.topTabCode === 'chufang') {
      //   return false
      // }
      // return this.topTabList.length ? !this.topTabList[this.topTabKey].selected : true
    },
    topTabCode() {
      return this.topTabList && this.topTabList[this.topTabKey] && this.topTabList[this.topTabKey]['code']
    }
  },
  methods: {
    ...mapActions(['getMaketWhiteByBussinessType']),
    async setScrollHeight() {
      const topMain = await getBoundingClientRect('.top_main')
      if (topMain?.height) {
        this.scrollHeight = `height:${this.systemInfo.windowHeight - topMain.height}px;`
      }
      // const bottomBtn = await getBoundingClientRect('.bottom-panel')
      // if (topMain?.height && bottomBtn?.height) {
      //   this.scrollHeight = `height:${this.systemInfo.windowHeight - topMain.height - bottomBtn.height}px;`
      // }
    },
    // 顶部tab切换事件
    async topTabChange(key, leftTabIsChange = false) {
      this.topTabKey = key
      await btnCollector('sale-tool-menu', this.topTabList[this.topTabKey])
      this.topTabList.forEach((item, index) => {
        item.checked = index === key
      })
      if (!leftTabIsChange) {
        this.leftTabKey = this.topTabList[this.topTabKey]?.leftTabKey
      }
      if (this.leftTabList[this.leftTabKey]?.code === 'case_recommend') {
        this.$refs?.recommendCaseRef && this.$refs.recommendCaseRef.initData()
      }
      this.switchLeftTabData()
    },
    // 左侧tab切换事件
    async leftTabChange(key) {
      const menu = this.leftTabList[key]
      await btnCollector('sale-tool-menu', menu)

      this.topTabList[this.topTabKey].leftTabKey = key
      this.leftTabKey = key

      this.leftTabList.forEach((item, index) => {
        item.checked = index === key
        item.isBottomRadius = false
        item.isTopRadius = false
      })
      this.$nextTick(() => {
        this.scrollViewId1 = '#leftTabs' + this.leftTabKey
        if (key === 0) {
          key + 1 < this.leftTabList.length && (this.leftTabList[key + 1].isTopRadius = true)
        } else if (key === this.leftTabList.length - 1) {
          this.leftTabList[key - 1].isBottomRadius = true
        } else {
          this.leftTabList[key - 1].isBottomRadius = true
          key + 1 < this.leftTabList.length && (this.leftTabList[key + 1].isTopRadius = true)
        }
      })
    },
    setTopMenuIsEdit() {
      this.$nextTick(() => {
        this.topTabList[this.topTabKey].children = this.leftTabList
        const selectedList1 = this.leftTabList.filter((x) => x.selected)
        this.topTabList[this.topTabKey].selected = !!selectedList1.length
        this.$forceUpdate()
      })
    },
    // 选中或取消第4级数据时设置第3级数据列表（leftTabList）
    setLeftTabNewChildrenData({ listKey, recordList, isNewVersion }) {
      this.leftTabList[this.leftTabKey].children[listKey].children = recordList
      const selectedList3 = recordList.filter((x) => x.checked)
      this.leftTabList[this.leftTabKey].children[listKey].selected = !!selectedList3.length
      this.$forceUpdate()
      this.$nextTick(() => {
        const selectedList2 = this.leftTabList[this.leftTabKey].children.filter((x) => x.selected)
        this.leftTabList[this.leftTabKey].selected = !!selectedList2.length
        this.$forceUpdate()
        this.setTopMenuIsEdit()
      })
    },
    // 选中或取消第3级数据时设置第2级数据列表（leftTabList）
    async setLeftTabChildrenData({ listKey, recordList, isNewVersion }) {
      this.saveIsChange = true
      this.$nextTick(() => {
        if (this.leftTabList[this.leftTabKey]?.code === 'level_4_kongjianxinxi') {
          this.getDesignList()
        }
      })
      if (isNewVersion) {
        return this.setLeftTabNewChildrenData({ listKey, recordList, isNewVersion })
      }
      this.leftTabList[this.leftTabKey].children = recordList
      const selectedList1 = recordList.filter((x) => x.checked)
      this.leftTabList[this.leftTabKey].selected = !!selectedList1.length
      this.$forceUpdate()
      this.setTopMenuIsEdit()
    },
    // 切换空间对应的左侧数据
    async switchLeftTabData() {
      if (!this.topTabList.length) {
        return
      }
      this.leftTabList = this.topTabList[this.topTabKey].children
      if (this.leftTabList.length) {
        await this.leftTabChange(this.leftTabKey)
      }
    },
    setSaveRecordData(item3, item2, childColumnList = []) {
      const isRecommend = item2?.name?.includes('推荐')
      let selectColumnType = item2?.columnOptionValue?.selectColumnType
      if (selectColumnType !== '1' && isRecommend) {
        selectColumnType = '1'
      }
      return {
        code: item3.code,
        name: item3.name || '',
        serialNo: item3.serialNo,
        columnSelectValue: item3?.columnSelectValue || item3.name || '',
        fillText: item3?.columnOptionValue?.fillText || false,
        childColumnList,
        // 上级选项
        selectColumnType,
        columnType: item2?.columnOptionValue?.columnType || '0'
      }
    },
    // 保存一遍获取ID measuring/measureSave 不会保存内容 导致智能设计取不到数据 所以需要先保存再更新
    measureSave() {
      return new Promise(async (resolve) => {
        const { status, data, message } = await this.$http('measuring/measureSave', {
          id: '',
          customerId: '',
          potentialCustomerId: '',
          customerName: '',
          customerTel: '',
          locationAddress: {
            mapType: '',
            lat: '',
            lng: '',
            locationAddress: '',
            floorName: ''
          },
          measureGaugeColumnList: [],
          snapshotJsonId: '',
          snapshotJson: '',
          type: 2
        })
        if (!status || !data) {
          resolve('')
          return this.$Toast(message || '系统出错，请稍候再试')
        }
        resolve(data)
      })
    },
    // 完成并提交记录
    async submitClick() {
      if (this.saveDisabled) {
        return
      }
      await btnCollector('sale-tool-add-record-ai-design')
      const list = await this.getSelectedList()
      if (!this.query.measuringId) {
        this.query.measuringId = await this.measureSave()
      }
      if (!this.query.measuringId) {
        return
      }
      console.log()
      const { status, data, message } = await this.$http(
        'measuring/measureUpdate',
        {
          id: this.query.measuringId,
          customerId: '',
          potentialCustomerId: '',
          customerName: '',
          customerTel: '',
          locationAddress: {
            mapType: '',
            lat: '',
            lng: '',
            locationAddress: '',
            floorName: ''
          },
          measureGaugeColumnList: list,
          snapshotJsonId: '',
          snapshotJson: this.topTabList,
          type: 2
        },
        {
          loading: true
        }
      )
      if (!status) {
        return this.$Toast(message || '系统出错，请稍候再试')
      }
      if (!this.query.measuringId) {
        this.query.measuringId = data
      }
      this.goToAiDesign()
    },
    getSelectedList() {
      return new Promise((resolve) => {
        const item1List = []
        this.topTabList.forEach((item) => {
          // 1级数据
          if (item.selected) {
            const item2List = []
            item.children.forEach((item2) => {
              // 2级数据
              if (item2.selected) {
                const item3List = []
                item2.children.forEach((item3) => {
                  // 3级数据
                  if (item3?.selected && item3?.children?.length) {
                    // todo new
                    const item4List = []
                    item3.children.forEach((item4) => {
                      // 4级数据
                      if (item4.checked) {
                        item4List.push(this.setSaveRecordData(item4, item3))
                      }
                    })
                    item3List.push(this.setSaveRecordData(item3, item2, item4List))
                  } else if (item3.checked) {
                    item3List.push(this.setSaveRecordData(item3, item2))
                  }
                })
                item2List.push(this.setSaveRecordData(item2, item2, item3List))
              }
            })
            item1List.push(this.setSaveRecordData(item, item, item2List))
          }
        })
        resolve(item1List)
      })
    },
    async goToAiDesign() {
      // 智能设计
      const designParams = {
        sourceApp: 'sale-tool',
        hideHome: 'yes',
        measuringId: this.query.measuringId,
        moduleCode: this.topTabList[this.topTabKey].code
      }
      // if (!this.aiDesignWhite && designParams.moduleCode !== 'chufang') {
      //   this.$Toast('该功能内测中，敬请期待')
      //   return
      // }
      let aiDesignUrl = `${env.aiDesignUrl_1}/#/design/draw-room`
      if (designParams.moduleCode === 'chufang') {
        aiDesignUrl = `${env.aiDesignUrl}/#/design/draw-room`
      }
      if (designParams.moduleCode === 'weishengjian') {
        aiDesignUrl = `${env.aiBathRoomDesignUrl}/#/design/draw-room`
      }

      const h5Url = `${aiDesignUrl}?${objectToQuery(designParams)}`
      this.$jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(`${h5Url}`),
          title: '智能设计',
          opCollectId: 'sale-tool-page-h5-measuring-simplify-book'
        }
      })
    },
    // 获取空间列表数据
    async getFrontTreeList() {
      const resetColumnType = (item2) => {
        const columnTypeList = ['0', '1', '2']
        const isRecommend = item2?.name?.includes('推荐')
        if (!columnTypeList.includes(item2?.columnOptionValue?.columnType)) {
          if (!item2?.columnOptionValue) {
            item2.columnOptionValue = {}
          }
          item2.columnOptionValue.columnType = isRecommend ? '1' : '0'
        }
        return item2
      }
      const responseData = await this.$http(
        'measuring/frontTree',
        {
          module: this.snapshotJsonId
        },
        { loading: false, hasToast: false }
      )
      const list = responseData?.data?.length ? responseData.data : []
      list.forEach((item, index) => {
        // 1级数据
        item.checked = index === this.topTabKey
        item.leftTabKey = this.leftTabKey
        item.selected = false
        item.children.forEach((item2) => {
          // 2级数据
          item2.checked = false
          item2.isBottomRadius = false
          item2.isTopRadius = false
          item2.selected = false
          item2.isShow = false
          // 未配置第2级的 字段类型
          item2 = resetColumnType(item2)
          item2.children.forEach((item3) => {
            // 3级数据
            // 未配置第3级的 字段类型
            item3 = resetColumnType(item3)
            item3.checked = false
            item3.selected = false
            item3.isShow = false
            item3.columnSelectValue = ''
            item3.children.forEach((item4) => {
              // 4级数据
              item4.checked = false
              item4.columnSelectValue = ''
            })
          })
        })
      })
      this.topTabList = list
    },
    // 衣柜推荐回调
    simplifybookguileituijian({ tags, list }) {
      this.saveIsChange = true
      this.topTabList[this.topTabKey].selected = true // 设置应该保存 // 空间1级
      this.topTabList[this.topTabKey].children[this.leftTabKey].selected = true // 设置应该保存 // 2级
      const space = this.$deepClone(
        this.topTabList[this.topTabKey].children[this.leftTabKey].children.filter((c) => c.columnSelectValue !== '') || []
      )
      this.topTabList[this.topTabKey].children[this.leftTabKey].children = []
      list.forEach((x) => {
        space.push({
          columnOptionValue: {
            columnType: '1',
            selectColumnType: '0'
          },
          code: '',
          name: '',
          serialNo: space.length + 1,
          columnSelectValue: JSON.stringify({
            id: x.id,
            title: x.title,
            coverImg: x.coverImg,
            tags: tags.map((t) => ({ code: t.code, name: t.name, typeCode: t.typeCode, typeName: t.typeName }))
          }),
          checked: true, // 设置应该保存 第三级
          fillText: false,
          childColumnList: [],
          selectColumnType: '0',
          columnType: '1'
        })
      })
      this.topTabList[this.topTabKey].children[this.leftTabKey].children = space
    },

    deleteRecommendRecordItem(index) {
      Confirm({
        content: '确定删除此条柜类推荐记录？',
        confirm: () => {
          this.topTabList[this.topTabKey].children[this.leftTabKey].children.splice(index, 1)
          this.$nextTick(async () => {
            // todo
            await this.setLeftTabChildrenData({
              isNewVersion: false,
              recordList: this.topTabList[this.topTabKey].children[this.leftTabKey].children
            })
          })
        }
      })
    },
    // 检测是否白名单商场
    // async checkIsAiDesignWhite() {
    //   this.aiDesignWhite = await this.getMaketWhiteByBussinessType('sale_tool_measure_ai_design')
    // },
    customBack() {
      if (!this.disabled) {
        this.$back()
        return
      }
      Modal({
        title: '温馨提示',
        content: '您还没有进行智能设计，是否确定退出？',
        cancelText: '取消',
        confirmText: '确定',
        confirm: async () => {
          this.$back()
        },
        cancel: () => {}
      })
    }
  },
  async onLoad(query) {
    this.query = query || {}
    if (query?.title) {
      uni.setNavigationBarTitle({
        title: query.title
      })
    }
    // this.checkIsAiDesignWhite()
    await this.getFrontTreeList()
    await this.switchLeftTabData()
    this.$nextTick(async () => {
      await this.setScrollHeight()
    })
    uni.$on('simplifybookguileituijian', this.simplifybookguileituijian)
  },
  onUnload() {
    uni.$off('simplifybookguileituijian', this.simplifybookguileituijian)
  }
}
</script>
<style lang="scss">
@import './static/op_flex.scss';
page {
  height: calc(100vh);
  overflow: hidden;
}
.content_main {
  overflow: hidden;
}
.back_content {
  text-align: center;
  padding: 24rpx;
  font-size: 28rpx;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  line-height: 40rpx;
  color: #333333;
}

.edited {
  top: 0;
  right: 0;
  width: 24rpx;
  height: 24rpx;
  background: #39d48f;
  border-radius: 12rpx;
  .circle {
    width: 24rpx;
    height: 24rpx;
  }
}
.top_tabs_bg1 {
  background: #f5f5f5;
}
.top_tabs_bg2 {
  background: #ffffff;
}
.top_tabs {
  padding: 16rpx 24rpx 17rpx;
  .top_tabs_li {
    position: relative;
    display: inline-block;
    box-sizing: border-box;
    width: 25%;
    height: 64rpx;
    line-height: 64rpx;
    // background: #f5f5f5;
    border-radius: 40rpx;
    margin-bottom: 16rpx;
    text-align: center;
    .active_text {
      font-size: 28rpx;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #4378ff;
      line-height: 40rpx;
    }
    .normal_text {
      font-size: 26rpx;
      font-family: PingFangSC-Regular, PingFang SC;
      font-weight: 400;
      color: #333333;
      line-height: 40rpx;
    }
  }
  .active_li {
    background: #d1deff !important;
  }
}
.left_tabs {
  width: 210rpx;
  .left_tabs_ul {
    background: #f5f5f5 !important;
    text-align: center;
    .left_tabs_li {
      width: 210rpx;
      height: 100rpx;
      line-height: 100rpx;
      background: #f5f5f5;
      .active_text {
        font-size: 28rpx;
        font-family: PingFangSC-Semibold, PingFang SC;
        font-weight: bold;
        color: #4378ff;
      }
      .normal_text {
        font-size: 28rpx;
        font-family: PingFangSC-Regular, PingFang SC;
        font-weight: 400;
        color: #666666;
      }
    }
    .radius_top_right {
      border-top-right-radius: 16rpx;
    }
    .radius_bottom_right {
      border-bottom-right-radius: 16rpx;
    }
    .left_occupy {
      top: 0;
      left: 0;
      width: 8rpx;
      height: 100rpx;
      background: #4378ff;
    }
    .active_li {
      background: #ffffff !important;
    }
  }
}
.right_scroll {
  width: 540rpx;
  background: #ffffff;
  .right_scroll_list {
    padding: 0 0 190rpx 0;
  }
}

.bottom-panel {
  background-color: #fff;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  .btn {
    flex: 1;
    height: 100rpx;
    line-height: 100rpx;
    background: #e89365;
    border-radius: 50rpx;
    color: #ffffff;
    font-size: 36rpx;
    font-family: PingFang SC;
    font-weight: 600;
    background: $main-color;
    text-align: center;
    &.disabled {
      opacity: 0.5;
    }
  }
}
</style>
