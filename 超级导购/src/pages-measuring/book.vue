<template>
  <view>
    <!-- 返回按钮提示end -->
    <view class="top_main">
      <view class="top_box">
        <view class="top_menu">
          <sl-navbar :showSearchBtn="false" type="dark" :autoBack="false" @customBack="customBack"></sl-navbar>
          <!-- 顶部菜单 -->
          <ul class="op_flex top_menu_ul">
            <li class="op_flex1" v-for="(item, index) in topMenuList" :key="index" @tap="topMenuClick(item)">
              <view class="">
                <view class="op_flex_center">
                  <view class="menu_img op_flex_center">
                    <view class="menu_img2 op_position_relative op_flex_center">
                      <img :src="handlePath(mainDir + item.img)" />
                      <view class="op_position_absolute op_zindex9 edited" v-if="item.isEdited">
                        <view class="op_flex_center circle">
                          <u-icon name="checkmark" color="#ffffff" size="8"></u-icon>
                        </view>
                      </view>
                    </view>
                  </view>
                </view>
                <view class="op_flex_center menu_name">
                  <text class="title">{{ item.name }}</text>
                </view>
              </view>
            </li>
            <li class="op_position_absolute op_zindex999 auto_save_main" v-if="autoSaveTime">
              <view class="auto_save_box op_flex_center">
                <text>系统于{{ autoSaveTime }} 自动保存数据</text>
              </view>
            </li>
          </ul>
        </view>
      </view>
      <!-- 顶部tabs -->
      <view class="top_tabs" :class="{ top_tabs_bg1: !isLoadEnd, top_tabs_bg2: isLoadEnd }">
        <ul class="top_tabs_ul" v-if="topTabList">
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
            <!-- 地图标注 -->
            <template v-if="leftTabList[leftTabKey].code === 'paizhaobiaozhu'">
              <div class="op-p-x-lg op-m-b-sm" v-for="(item, index) in leftTabList[leftTabKey].children" :key="index">
                <div class="image-panel">
                  <sl-image-custom
                    :lazyLoad="true"
                    :showError="false"
                    :showLoading="false"
                    :src="item.columnSelectValue"
                    bgColor="transparent"
                    width="100%"
                    mode="widthFix"
                  ></sl-image-custom>
                  <div class="delote-btn op-flex-xy-center" @click="deleteTakephotoMarkItem(index)">
                    <u-icon name="trash" color="#fff" size="30rpx"></u-icon>
                  </div>
                </div>
                <view class="op-m-t-20">
                  <u-checkbox-group v-model="item.show">
                    <u-checkbox name="1" label="是否展示给客户查看"></u-checkbox>
                  </u-checkbox-group>
                </view>
              </div>
            </template>
            <!-- 案例推荐 -->
            <template v-else-if="leftTabList[leftTabKey].code === 'case_recommend'">
              <RecommendCase
                ref="recommendCaseRef"
                :measureData="measureInfo"
                :measuringId="query.measuringId"
                :topTabItemInfo="topTabList[topTabKey]"
                :leftTabItemInfo="leftTabList[leftTabKey]"
              ></RecommendCase>
            </template>
            <template v-else-if="leftTabList[leftTabKey].columnOptionValue.columnType === '0'">
              <!-- 4级普通类 -->
              <template v-if="leftTabList[leftTabKey].code.includes('level_4')">
                <view class="" v-for="(newItem, newIndex) in leftTabList[leftTabKey].children" :key="newIndex">
                  <SelectRecord
                    ref="selectRecordListRef"
                    class=""
                    :title="newItem.name"
                    :list="newItem.children"
                    :listKey="newIndex"
                    :listIsShow="newItem.isShow"
                    :buttonIsShow="leftTabList[leftTabKey].code === 'level_4_kongjianxinxi'"
                    :isNewVersion="true"
                    :selectColumnType="newItem.columnOptionValue.selectColumnType"
                    @setLeftTabChildrenData="setLeftTabChildrenData"
                    @setIsShow="setIsShow"
                  />
                </view>
                <!-- 精品案例推荐 -->
                <view v-if="leftTabList[leftTabKey].code === 'level_4_kongjianxinxi'" class="kongjianxinxi__case">
                  <view class="case-group">
                    <view class="case-group__title">
                      <span class="case-group__title-text">精品案例推荐</span>
                    </view>
                    <view class="op-m-t-lg">
                      <view class="op-flex-x-center op-flex-wrap op-flex-between" v-if="designCaseList.length">
                        <template v-for="(item, index) in designCaseList">
                          <view :key="index" style="width: calc(50% - 12rpx)">
                            <CaseItem :item="item" source="measuringCase" :detailParams="caseItemDetailParams" :process="720"></CaseItem>
                          </view>
                        </template>
                      </view>
                      <view v-else-if="!loadingConfig.design" class="case-group__no-data-tips">暂无匹配数据</view>
                    </view>
                    <view class="case-group__more" @click="jumpToGroupCase">查看更多精品案例 &gt;</view>
                    <sl-loading v-model="loadingConfig.design" scale="0.8"></sl-loading>
                  </view>
                </view>
              </template>
              <template v-else>
                <!-- 3级普通类 -->
                <SelectRecord
                  ref="selectRecordRef"
                  class=""
                  :isNewVersion="false"
                  :selectColumnType="leftTabList[leftTabKey].columnOptionValue.selectColumnType"
                  :listIsShow="leftTabList[leftTabKey].isShow"
                  :buttonIsShow="leftTabList[leftTabKey].code === 'level_4_kongjianxinxi'"
                  @setLeftTabChildrenData="setLeftTabChildrenData"
                  @setIsShow="setIsShow"
                />
              </template>
            </template>
            <view :key="currentLeftData.code" v-else>
              <!-- 推荐类 -->
              <RecommendRecord
                ref="RecommendRecord"
                pageCallBack="liangchibenguileituijian"
                :list="currentLeftData.children"
                :tagParentId="currentLeftData.id"
                :selectSpaceCode="currentTopData.code"
                :selectColumnCode="currentLeftData.code"
                @delete="deleteRecommendRecordItem"
              />
            </view>
            <!-- 完成并提交记录start -->
            <view
              class="op_position_fixed op_zindex999 op_width100 foot_button"
              v-if="
                leftTabList[leftTabKey].children.length ||
                leftTabList[leftTabKey].columnOptionValue.columnType === '1' ||
                leftTabList[leftTabKey].code === 'case_recommend'
              "
              @tap="addRecord"
            >
              <view class="title">
                <text>完成并提交记录</text>
              </view>
            </view>
            <!-- 完成并提交记录end -->
            <NoData :isLoadEnd="isLoadEnd" v-else />
          </view>
        </view>
      </view>
      <NoData :isLoadEnd="isLoadEnd" v-else />
    </view>
    <NoData :isLoadEnd="isLoadEnd" v-else />
    <!-- 确认 -->
    <add-record-confirm
      ref="addRecordConfirmRef"
      :measuringId="query.measuringId || ''"
      :jumpFrom="query.jumpFrom || ''"
      :invitationTimeJson="invitationTimeJson"
      :showInviteJson="true"
      fromType="book"
      title="记录保存"
      @addRecordCallback="addRecordCallback"
      @resetAutoSaveTimer="resetAutoSaveTimer"
    />
    <TakephotoCallbackDialog
      ref="TakephotoCallbackDialog"
      :spaceList="topTabList"
      @submit="TakephotoCallbackDialogSubmit"
    ></TakephotoCallbackDialog>
  </view>
</template>

<script>
import { mapActions } from 'vuex'
import { queryToObject, handlePath, formatDate, objectToQuery } from '@/utils/tools'
import { Confirm, Modal } from '@/utils/dialog'
import CommonMixin from '@/pages-measuring/static/mixins/CommonMixin'
import AddRecordConfirm from '@/pages-measuring/components/add-record-confirm.vue'
import SelectRecord from '@/pages-measuring/components/select-record.vue'
import RecommendRecord from '@/pages-measuring/components/recommend-record.vue'
import RecommendCase from '@/pages-measuring/components/recommend-case.vue'
import TakephotoCallbackDialog from '@/pages-measuring/components/takephotoCallbackDialog.vue'
import NoData from '@/pages-measuring/components/no-data.vue'
import CaseItem from '@/components/business/case-scroll-list/item.vue'
import env from '@/utils/env'

const GROUP_CASE_TAGS_FROM_MEASURING = 'GROUP_CASE_TAGS_FROM_MEASURING'

export default {
  components: {
    AddRecordConfirm,
    SelectRecord,
    RecommendRecord,
    RecommendCase,
    TakephotoCallbackDialog,
    NoData,
    CaseItem
  },
  mixins: [CommonMixin],
  data() {
    return {
      query: {},
      isLoadEnd: false,
      snapshotJsonId: '863818335602245632',
      scrollViewId1: '',
      scrollHeight: 'height:456px;',
      mainDir: 'MTDS/sale-tool-frontend/pages-measuring/',
      topMenuList: [
        // {
        //   name: '量尺记录',
        //   img: 'topMenu-01.png',
        //   isEdited: false,
        //   url: 'pages-measuring-index',
        //   urlQuery: {
        //     isHaveAdd: 'no'
        //   }
        // },
        {
          name: '基础信息',
          img: 'topMenu-02.png',
          isEdited: false,
          url: 'pages-measuring-familyInfo',
          urlQuery: {}
        },
        {
          name: '资料查询',
          img: 'topMenu-03.png',
          isEdited: false,
          url: 'overall-search',
          urlQuery: {
            type: 'MEASURE_GAUGE'
          }
        },
        {
          name: '拍照标注',
          img: 'topMenu-04.png',
          isEdited: false,
          url: 'pages-measuring-takephoto',
          urlQuery: {
            // 拍照标注使用同一页，标记入口不同使用不同的保存逻辑。
            fromPage: 'measuring-book'
          }
        }
      ],
      topTabKey: 0,
      topTabList: [],
      leftTabKey: 0,
      leftTabList: [],
      saveIsChange: false,
      autoSaveTimer: null,
      autoSaveTime: null,
      measureInfo: null,
      // 精品案例
      designCaseList: [],
      GROUP_CASE_TAGS_FROM_MEASURING: [],
      // 加载状态 loading success
      loadingConfig: {
        design: true,
        aiDesign: false
      },
      invitationTimeJson: {
        invitationTime: '',
        invitationTimeDict: '',
        sendMsg: []
      },
      aiDesignWhite: false
    }
  },
  computed: {
    isNewVersion() {
      return this?.measureInfo?.snapshotJsonVersion === 1
    },
    currentTopData() {
      return this.topTabList[this.topTabKey]
    },
    currentLeftData() {
      return this.leftTabList[this.leftTabKey]
    },
    // 取出空间信息下的标签组
    spaceTags() {
      const tagsChildren = this.leftTabList[this.leftTabKey]?.children || []
      const tags = tagsChildren.reduce((prev, next) => {
        if (['fengge', 'mianji'].includes(next?.code)) {
          prev[next.code] = (next?.children || []).reduce((prev1, next1) => {
            if (next1?.checked) {
              const remakeTags = (next1?.columnOptionValue?.remark || '').split(',')
              const jingpin = queryToObject(remakeTags[0])?.jingpin || ''
              const bendi = queryToObject(remakeTags[1])?.bendi || ''
              !prev1['jingpin'] && (prev1['jingpin'] = [])
              !prev1['bendi'] && (prev1['bendi'] = [])
              jingpin && prev1['jingpin'].push(jingpin.replaceAll('/', ','))
              bendi && prev1['bendi'].push(bendi.replaceAll('/', ','))
            }
            return prev1
          }, {})
        }
        return prev
      }, {})
      const kongjian = {
        jingpin: [],
        bendi: []
      }
      const kongjianTags = (this?.topTabList[this.topTabKey]?.columnOptionValue?.remark || '').split(',')
      const jingpinkongjian = queryToObject(kongjianTags[0])?.jingpin || ''
      const bendikongjian = queryToObject(kongjianTags[1])?.bendi || ''
      if (jingpinkongjian === 'kecanting') {
        kongjian['jingpin'] = ['keting', 'canting']
        kongjian['bendi'] = ['keting', 'canting']
      } else {
        jingpinkongjian && kongjian['jingpin'].push(jingpinkongjian.replaceAll('/', ','))
        bendikongjian && kongjian['bendi'].push(bendikongjian.replaceAll('/', ','))
      }
      tags.kongjian = kongjian
      return tags
    }
  },
  methods: {
    ...mapActions(['getMaketWhiteByBussinessType']),
    handlePath,
    // 检测是否白名单商场
    async checkIsAiDesignWhite() {
      this.aiDesignWhite = await this.getMaketWhiteByBussinessType('sale_tool_measure_ai_design')
    },
    customBack() {
      if (!this.saveIsChange) {
        this.$back()
        return
      }
      Modal({
        title: '温馨提示',
        content: '存在未保存的数据，是否保存？',
        cancelText: '不保存',
        confirmText: '保存',
        confirm: async () => {
          // btnCollector(`sale-tool-${this.biType}-list-click`)
          uni.$emit('refresh-measuring-index', { type: 'toSearch', data: '' })
          await this.resetAutoSaveTimer()
          this.saveRecordNow({ type: 'navigateBack', content: '保存成功' })
        },
        cancel: () => {
          uni.$emit('refresh-measuring-index', { type: 'toSearch', data: '' })
          this.$back()
        }
      })
    },
    // 保存回调
    addRecordCallback() {
      this.saveIsChange = false
      this.autoSaveTime = 0
      if (this.autoSaveTimer) {
        this.autoSaveTime = formatDate('HH:mm')
        this.autoSaveTimer = setTimeout(async () => {
          await this.resetAutoSaveTimer()
        }, 3 * 1000)
      }
    },
    async saveRecordNow({ type, content }, tipsIsShow = true) {
      const list = await this.getSelectedList()
      await this.$refs.addRecordConfirmRef.setMeasureData(list, this.topTabList)
      await this.$refs.addRecordConfirmRef.updateRecord(
        {
          type,
          content
        },
        tipsIsShow
      )
    },
    async setScrollHeight() {
      const responseData = await this.getSelectorInfo('.top_main')
      if (responseData?.length && responseData[0].height) {
        this.scrollHeight = `height:${this.systemInfo.windowHeight - responseData[0].height}px;`
      }
    },
    // 顶部菜单点击事件
    async topMenuClick(item) {
      await this.buttonClickCollect('sale-tool-menu', item)
      this.$jumpTo({
        name: item.url,
        params: {
          ...item.urlQuery,
          measuringId: this.query.measuringId
        }
      })
    },
    // 顶部tab切换事件
    async topTabChange(key, leftTabIsChange = false) {
      this.topTabKey = key
      await this.buttonClickCollect('sale-tool-menu', this.topTabList[this.topTabKey])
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
    async goToRecommend(item) {
      const remark = item?.columnOptionValue?.remark
      if (remark?.includes('miniprogram_')) {
        const url = remark?.split('miniprogram_')[1]
        uni.navigateTo({ url })
        await this.buttonClickCollect('sale-tool-view-info', { url })
        return
      }
      uni.showModal({
        title: '温馨提示',
        content: '模块参数配置错误：正确格式为miniprogram_+小程序路由, 如: miniprogram_/pages-case/group-case/index',
        showCancel: false,
        confirmText: '好的'
      })
    },
    // 左侧tab切换事件
    async leftTabChange(key) {
      const menu = this.leftTabList[key]
      await this.buttonClickCollect('sale-tool-menu', menu)

      if (this.leftTabList[key]?.code === 'page-url') {
        this.goToRecommend(this.leftTabList[key])
        return
      }

      // 智能设计
      if (this.leftTabList[key]?.code === 'ai_design') {
        const designParams = {
          sourceApp: 'sale-tool',
          hideHome: 'yes',
          measuringId: this.query.measuringId,
          moduleCode: this.topTabList[this.topTabKey].code
        }
        if (!this.aiDesignWhite && designParams.moduleCode !== 'chufang') {
          this.$Toast('该功能内测中，敬请期待')
          return
        }
        this.$showLoading('正在保存')
        await this.saveRecordNow({ type: 'normal', content: '保存成功' }, false)
        this.$hideLoading()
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
            opCollectId: 'sale-tool-page-h5-measuring-zhinengsheji'
          }
        })
        return
      }

      if (this.leftTabList[key]?.code === 'level_4_kongjianxinxi') {
        this.getDesignList()
      }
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
        // todo old
        if (this.leftTabList[this.leftTabKey].code !== 'message_record') {
          this.$refs.selectRecordRef && this.$refs.selectRecordRef.setListData(menu.children)
        }
        if (menu?.columnOptionValue?.columnType === '1' && this.$refs.RecommendRecord) {
          uni.$u.throttle(this.$refs.RecommendRecord.checkIsEmpty, 800)
        }
      })
    },
    async resetAutoSaveTimer() {
      this.autoSaveTime = 0
      if (this.autoSaveTimer) {
        clearTimeout(this.autoSaveTimer)
      }
      this.autoSaveTimer = null
    },
    async setAutoSaveTimer() {
      await this.resetAutoSaveTimer()
      this.$nextTick(() => {
        this.autoSaveTimer = setTimeout(async () => {
          await this.saveRecordNow({ type: 'normal', content: '保存成功' }, false)
        }, 1000 * 60 * 1)
      })
    },
    setTopMenuIsEdit() {
      this.$nextTick(() => {
        this.topTabList[this.topTabKey].children = this.leftTabList
        const selectedList1 = this.leftTabList.filter((x) => x.selected)
        this.topTabList[this.topTabKey].selected = !!selectedList1.length
      })
    },
    // 选中或取消第4级数据时设置第3级数据列表（leftTabList）
    setLeftTabNewChildrenData({ listKey, recordList, isNewVersion }) {
      this.leftTabList[this.leftTabKey].children[listKey].children = recordList
      const selectedList3 = recordList.filter((x) => x.checked)
      this.leftTabList[this.leftTabKey].children[listKey].selected = !!selectedList3.length
      this.$nextTick(() => {
        const selectedList2 = this.leftTabList[this.leftTabKey].children.filter((x) => x.selected)
        this.leftTabList[this.leftTabKey].selected = !!selectedList2.length
        this.setTopMenuIsEdit()
      })
    },
    setIsShow({ listKey, isNewVersion }) {
      if (isNewVersion) {
        this.leftTabList[this.leftTabKey].children[listKey].isShow = !this.leftTabList[this.leftTabKey].children[listKey].isShow
      } else {
        this.leftTabList[this.leftTabKey].isShow = !this.leftTabList[this.leftTabKey].isShow
      }
    },
    // 选中或取消第3级数据时设置第2级数据列表（leftTabList）
    async setLeftTabChildrenData({ listKey, recordList, isNewVersion }) {
      if (!this.saveIsChange) {
        await this.setAutoSaveTimer()
      }
      this.saveIsChange = true
      if (this.leftTabList[this.leftTabKey]?.code === 'level_4_kongjianxinxi') {
        await this.getDesignList()
      }
      if (isNewVersion) {
        return this.setLeftTabNewChildrenData({ listKey, recordList, isNewVersion })
      }
      this.leftTabList[this.leftTabKey].children = recordList
      const selectedList1 = recordList.filter((x) => x.checked)
      this.leftTabList[this.leftTabKey].selected = !!selectedList1.length
      this.setTopMenuIsEdit()
    },
    // 切换空间对应的左侧数据
    async switchLeftTabData() {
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
      const obj = {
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
      if (item3.code === 'paizhaobiaozhu' && item3?.show) {
        obj.show = item3?.show.length
      }
      return obj
    },
    // 完成并提交记录
    async addRecord() {
      await this.buttonClickCollect('sale-tool-add-record')
      const list = await this.getSelectedList()
      this.$refs.addRecordConfirmRef.setPopup(true, list, this.topTabList, this.query?.serviceId)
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
    getOldKey() {
      const setKey = (list, type) => {
        const key = list.findIndex((x) => x.checked)
        if (key > -1) {
          this[type] = key
        }
        return key
      }
      return new Promise((resolve) => {
        const key1 = setKey(this.topTabList, 'topTabKey')
        if (key1 > -1) {
          setKey(this.topTabList[key1].children, 'leftTabKey')
        }
        resolve(true)
      })
    },
    setTopMenuEdit({ index, value }) {
      this.topMenuList[index].isEdited = value
    },
    showNodata() {
      uni.showModal({
        title: '温馨提示',
        content: '该量尺记录不存在',
        showCancel: false,
        confirmText: '好的',
        complete: () => {
          this.$back()
        }
      })
    },
    resetColumnType(item2) {
      const columnTypeList = ['0', '1', '2']
      const isRecommend = item2?.name?.includes('推荐') && item2.code !== 'case_recommend'
      if (!columnTypeList.includes(item2?.columnOptionValue?.columnType)) {
        if (!item2?.columnOptionValue) {
          item2.columnOptionValue = {}
        }
        item2.columnOptionValue.columnType = isRecommend ? '1' : '0'
      }
      return item2
    },
    // 获取记录详情数据
    async getMeasureInfo() {
      if (!this?.query?.measuringId) {
        uni.showModal({
          title: '温馨提示',
          content: '量尺记录id不存在',
          showCancel: false,
          confirmText: '好的'
        })
        return ''
      }
      this.measureInfo = null
      const responseData = await this.$http(
        'measuring/measureInfo',
        {
          module: this.query.measuringId
        },
        {
          loading: false,
          hasToast: false
        }
      )
      const data = responseData?.data || ''
      if (!data) {
        uni.showModal({
          title: '温馨提示',
          content: responseData?.message || '系统出错，请稍候再试',
          showCancel: false,
          confirmText: '好的'
        })
        return ''
      }
      this.measureInfo = data
      !this.query?.showRecords &&
        this.setTopMenuEdit({
          index: 0,
          value: !!data?.measureFamilyInfo
        })
      uni.setStorageSync('measureData', {
        id: data.id,
        customerId: data?.customerId || '',
        potentialCustomerId: data?.potentialCustomerId || '',
        customerName: data?.customerName || '',
        customerTel: data?.customerTel || '',
        sourceChannel: data?.sourceChannel || '',
        locationAddress: {
          mapType: data?.locationAddress?.mapType || '',
          lat: data?.locationAddress?.lat || '',
          lng: data?.locationAddress?.lng || '',
          locationAddress: data?.locationAddress?.locationAddress || '',
          floorName: data?.locationAddress?.floorName || ''
        },
        measureGaugeColumnList: data?.measureGaugeColumnList,
        snapshotJsonId: data?.snapshotJsonId || '',
        snapshotJson: ''
      })
      if (data?.measureFamilyInfo?.invitationTimeJson) {
        const { invitationTime, invitationTimeDict } = data.measureFamilyInfo.invitationTimeJson
        this.invitationTimeJson.invitationTime = invitationTime
        this.invitationTimeJson.invitationTimeDict = invitationTimeDict
      }
      const snapshotJson = responseData?.data?.snapshotJson || ''
      if (snapshotJson) {
        const list = JSON.parse(snapshotJson)
        list.forEach((item) => {
          item.leftTabKey = item?.leftTabKey || 0
          item.children.forEach((item2) => {
            // 未配置第2级的 字段类型
            item2 = this.resetColumnType(item2)
            item2.isShow = false
            item2.children.forEach((item3) => {
              // 未配置第3级的 字段类型
              item3 = this.resetColumnType(item3)
              item3.isShow = false
            })
          })
        })
        this.topTabList = list
        await this.getOldKey()
        await this.setTakephotoIsEdited()
      }
      return snapshotJson
    },
    // 获取空间列表数据
    async getFrontTreeList() {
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
        item.code = item.code.replace(/^\s+|\s+$/g, '')
        item.checked = index === this.topTabKey
        item.leftTabKey = this.leftTabKey
        item.selected = false
        item.children.forEach((item2) => {
          // 2级数据
          item.code = item.code.replace(/^\s+|\s+$/g, '')
          item2.checked = false
          item2.isBottomRadius = false
          item2.isTopRadius = false
          item2.selected = false
          item2.isShow = false
          // 未配置第2级的 字段类型
          item2 = this.resetColumnType(item2)
          item2.children.forEach((item3) => {
            // 3级数据
            // 未配置第3级的 字段类型
            item.code = item.code.replace(/^\s+|\s+$/g, '')
            item3 = this.resetColumnType(item3)
            item3.checked = false
            item3.selected = false
            item3.isShow = false
            item3.columnSelectValue = ''
            item3.children.forEach((item4) => {
              // 4级数据
              item.code = item.code.replace(/^\s+|\s+$/g, '')
              item4.checked = false
              item4.columnSelectValue = ''
            })
          })
        })
      })
      this.topTabList = list
    },
    async initStart() {
      if (this.isLoadEnd) {
        return
      }
      // 来源于量尺工具-页面
      if (this?.query?.fromMenu === 'tool') {
        const isSuccess = await this.$refs.addRecordConfirmRef.addMeasuringRecord()
        if (isSuccess) {
          this.query.measuringId = isSuccess
        }
      }
      const snapshotJson = await this.getMeasureInfo()
      if (!snapshotJson) {
        await this.getFrontTreeList()
      }
      await this.switchLeftTabData()
      this.isLoadEnd = true
      this.setScrollHeight()
    },
    // 柜类推荐回调
    liangchibenguileituijian({ tags, list }) {
      this.saveIsChange = true
      this.topTabList[this.topTabKey].selected = true // 设置应该保存 // 空间1级
      this.topTabList[this.topTabKey].children[this.leftTabKey].selected = true // 设置应该保存 // 2级
      const caseList = this.$deepClone(
        this.topTabList[this.topTabKey].children[this.leftTabKey].children.filter((c) => c.columnSelectValue !== '') || []
      )
      this.topTabList[this.topTabKey].children[this.leftTabKey].children = []
      list.forEach((x) => {
        caseList.push({
          columnOptionValue: {
            columnType: '1',
            selectColumnType: '0'
          },
          code: '',
          name: '',
          serialNo: caseList.length + 1,
          columnSelectValue: JSON.stringify({
            id: x.id,
            title: x.title,
            coverImg: x.coverImg,
            tags: tags.map((t) => ({ code: t.code, name: t.name, typeCode: t.typeCode, typeName: t.typeName }))
          }),
          show: [],
          checked: true, // 设置应该保存 第三级
          fillText: false,
          childColumnList: [],
          selectColumnType: '0',
          columnType: '1'
        })
      })
      this.topTabList[this.topTabKey].children[this.leftTabKey].children = caseList
    },
    async deleteThirdRecord(index) {
      this.topTabList[this.topTabKey].children[this.leftTabKey].children.splice(index, 1)
      this.$nextTick(async () => {
        this.setLeftTabChildrenData({
          isNewVersion: false,
          recordList: this.topTabList[this.topTabKey].children[this.leftTabKey].children
        })
      })
    },
    deleteRecommendRecordItem(index) {
      Confirm({
        content: '确定删除此条柜类推荐记录？',
        confirm: () => {
          this.deleteThirdRecord(index)
        }
      })
    },
    async setTakephotoIsEdited() {
      const paizhaobiaozhu = this.topTabList.filter((x) => x.children.find((y) => y.code === 'paizhaobiaozhu' && y.children.length))
      this.setTopMenuEdit({
        index: 2,
        value: !!paizhaobiaozhu.length
      })
    },
    // 拍照标注回调 选择空间
    takephotoMarkCallback({ path }) {
      this.$refs.TakephotoCallbackDialog.init(path)
    },
    // 拍照标注数据添加到空间中
    TakephotoCallbackDialogSubmit({ path, space, index }) {
      this.saveIsChange = true
      const imgCreate = (path, sort) => ({
        code: 'paizhaobiaozhu',
        name: '',
        serialNo: sort,
        columnSelectValue: path,
        show: [],
        checked: true, // 设置应该保存 第三级
        fillText: false,
        childColumnList: [],
        selectColumnType: '0',
        columnType: '2',
        columnOptionValue: {
          columnType: '2',
          selectColumnType: '0'
        }
      })
      this.topTabKey = index
      this.topTabList[index].selected = true // 设置应该保存 // 空间1级
      const paizhaobiaozhu = this.topTabList[index].children.find((x) => x.code === 'paizhaobiaozhu')
      if (paizhaobiaozhu) {
        // 已有拍照标注模块，往后续添加图片
        paizhaobiaozhu.children.push(imgCreate(path, paizhaobiaozhu.children.length + 1))
      } else {
        // 未有拍照标注，创建拍照标注，并添加图片
        this.topTabList[index].children.push({
          code: 'paizhaobiaozhu',
          name: '拍照标注',
          serialNo: this.topTabList[index].children.length + 1,
          columnSelectValue: '拍照标注',
          show: [],
          fillText: false,
          columnType: '2',
          selectColumnType: '0',
          selected: true, // 设置应该保存 // 左边栏级
          columnOptionValue: {
            columnType: '2',
            selectColumnType: '0'
          },
          children: [imgCreate(path, 1)]
        })
      }
      this.$nextTick(async () => {
        this.leftTabKey = this.topTabList[index].children.length - 1
        await this.topTabChange(index, true)
        this.setTakephotoIsEdited()
        await this.setLeftTabChildrenData({
          isNewVersion: false,
          recordList: this.topTabList[this.topTabKey].children[this.leftTabKey].children
        })
      })
    },
    deleteTakephotoMarkItem(index) {
      Confirm({
        content: '确定删除此条拍照标注记录？',
        confirm: async () => {
          await this.deleteThirdRecord(index)
          this.setTakephotoIsEdited()
        }
      })
    },
    setUniListener() {
      uni.$on('set-book-menu-edit', ({ index, value }) => {
        this.setTopMenuEdit({
          index,
          value
        })
      })
    },
    // 获取精品案例列表数据
    async getDesignList() {
      this.loadingConfig.design = true
      this.designCaseList = []
      const params = {
        caseType: 'DESIGN_CASE',
        searchType: '',
        title: '',
        caseIds: '',
        tags: [],
        orderBy: 'createTime',
        scope: '',
        marketCode: '',
        desc: true,
        pageNo: 1,
        pageSize: 10
      }

      // 空间标签
      const kongjianList = this?.spaceTags?.kongjian?.jingpin || []
      kongjianList.forEach((item) => {
        params.tags.push({ typeCode: 'kongjian', code: item })
      })

      // 风格标签
      const fenggeList = this?.spaceTags?.fengge?.jingpin || []
      fenggeList.forEach((item) => {
        if (item !== 'qita') {
          params.tags.push({ typeCode: 'fengge', code: item })
        }
      })

      // 面积标签
      const mianjiList = this?.spaceTags?.mianji?.jingpin || []
      mianjiList.forEach((item) => {
        params.tags.push({ typeCode: 'mianji', code: item })
      })

      // 【ID1151795】新增定制柜类专区（原定制柜类专区改为“智能设计”新入口）
      params.tags.push({ typeCode: 'anlileixing', code: 'guileituijian' })

      // 将空间标签存储到storage中。
      this.GROUP_CASE_TAGS_FROM_MEASURING = params.tags

      const { status, data } = await this.$http('case/getCaseListV2', params)
      this.loadingConfig.design = false
      if (!status) {
        // this.$Toast(message || '数据获取失败')
        return
      }
      this.designCaseList = (data.records || []).reduce((prev, next) => {
        prev.push({
          ...next,
          image: next.coverImg,
          businessType: this.caseType,
          searchType: data.recommendData ? '' : params.searchType,
          biType: 'group-case'
        })
        return prev
      }, [])
    },
    jumpToGroupCase() {
      this.$storage.setItem(GROUP_CASE_TAGS_FROM_MEASURING, this.GROUP_CASE_TAGS_FROM_MEASURING)
      this.$jumpTo({ name: 'group-case', params: { fromPage: 'measuring' } })
    }
  },
  async onLoad(query) {
    this.checkIsAiDesignWhite()
    await this.setUniListener()
    this.query = query || {}
    // showRecords 是否显示量尺记录tap
    // query?.showRecords === 'no' && this.topMenuList.shift()
    await this.initStart()

    uni.$on('refresh-measuring-book', () => {
      this.getMeasureInfo()
    })
    uni.$on('takephotoMarkCallback', this.takephotoMarkCallback)
    uni.$on('liangchibenguileituijian', this.liangchibenguileituijian)
    uni.$on('task-callback', async (params) => {
      if (params.id) {
        this.query.measuringId = params.id
        this.getMeasureInfo()
      } else {
        await this.$refs.addRecordConfirmRef.updateRecord({
          type: 'normal',
          content: '保存成功'
        })
      }
    })
    this.resetAutoSaveTimer()
  },
  onUnload() {
    uni.$off('set-book-menu-edit')
    uni.$off('refresh-measuring-book')
    uni.$off('takephotoMarkCallback', this.takephotoMarkCallback)
    uni.$off('liangchibenguileituijian', this.liangchibenguileituijian)
    uni.$off('task-callback')
    this.resetAutoSaveTimer()
    this.$storage.removeItem(GROUP_CASE_TAGS_FROM_MEASURING)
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
.top_box {
  background: rgb(241, 243, 245);
  .top_menu {
    background: rgb(67, 120, 255);
    color: #ffffff;
    margin-bottom: 10rpx;
    .top_menu_ul {
      padding: 28rpx 0;
      .auto_save_main {
        top: 0;
        left: 0;
        width: 100%;
        .auto_save_box {
          height: 90rpx;
          background: rgba(0, 0, 0, 0.5);
          text {
            font-size: 30rpx;
            font-family: PingFangSC-Regular, PingFang SC;
            font-weight: 400;
            color: #ffffff;
            line-height: 42rpx;
          }
        }
      }
    }
    .menu_img {
      width: 98rpx;
      height: 98rpx;
      border-radius: 49rpx;
      background: rgba(255, 255, 255, 0.16);
      .menu_img2 {
        width: 84rpx;
        height: 84rpx;
        border-radius: 42rpx;
        background: #f9fbff;
        img {
          width: 50rpx;
          height: 50rpx;
          background-size: 100% 100%;
        }
      }
    }
    .menu_name {
      margin-top: 10rpx;
      .title {
        font-size: 26rpx;
        font-family: PingFangSC-Regular, PingFang SC;
        font-weight: 400;
        color: #ebf1ff;
        line-height: 42rpx;
      }
    }
  }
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
  .margin_li {
    margin-left: 16rpx;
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

.foot_button {
  bottom: 0;
  padding: 24rpx 24rpx 49rpx;
  background: #ffffff;
  .title {
    width: 492rpx;
    height: 94rpx;
    line-height: 94rpx;
    border-radius: 47rpx;
    background: #4378ff;
    color: #ffffff;
    text-align: center;
    text {
      font-size: 32rpx;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: 500;
      color: #ffffff;
      line-height: 45rpx;
    }
  }
}

.image-panel {
  // width: 200rpx;
  border-radius: 12rpx;
  overflow: hidden;
  position: relative;
  .delote-btn {
    position: absolute;
    right: 24rpx;
    top: 24rpx;
    width: 60rpx;
    height: 60rpx;
    border-radius: 12rpx;
    background-color: rgba(0, 0, 0, 0.5);
  }
}
</style>

<style lang="scss" scoped>
.kongjianxinxi__case {
  margin: 0 24rpx;
  .case-group {
    position: relative;
    min-height: 300rpx;
    .case-group__title-text {
      font-size: 28rpx;
      color: #333;
      font-weight: 400;
      position: relative;
      z-index: 2;
      &::after {
        content: '';
        background-color: rgba(209, 222, 255, 1);
        height: 12rpx;
        position: absolute;
        bottom: 8rpx;
        left: 4rpx;
        right: 4rpx;
        z-index: -1;
        border-radius: 6rpx;
      }
    }
    .case-group__more {
      font-size: 24rpx;
      color: #333;
      font-weight: 400;
      text-align: center;
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      margin: auto;
    }
    .case-group__tips {
      background: #4378ff;
      border-radius: 99rpx;
      text-align: center;
      color: #fff;
      font-size: 22rpx;
      padding: 12rpx 24rpx;
    }
    .case-group__no-data-tips {
      font-size: 26rpx;
      color: #666;
      text-align: center;
    }
  }
}
</style>
