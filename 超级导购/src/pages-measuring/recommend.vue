<template>
  <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loadStatus" ref="opScrollList" bottom="180rpx">
    <view slot="head">
      <sl-navbar :showSearchBtn="false"></sl-navbar>
    </view>
    <div slot="content">
      <div class="tags-panel op-m-lg op-p-y-lg" v-for="group in tagList" :key="group.code">
        <div class="title op-m-l-lg">{{ group.name }}</div>
        <div class="op-flex op-flex-wrap">
          <div class="item op-flex op-flex-y-center op-m-t-lg" v-for="i in group.tags" :key="i" @click="tagClick(i)">
            <sl-choose-icon :value="i.checked"></sl-choose-icon>
            <text class="txt">{{ i.name }}</text>
          </div>
        </div>
      </div>

      <div class="case-list">
        <div class="item" v-for="item in dataList" :key="item.id" @click="jumpToDetail(item)">
          <sl-image :src="item.image" width="340rpx" height="340rpx"></sl-image>
          <div class="choose-area op-flex-xy-center" @click.stop="itemClick(item)">
            <sl-choose-icon :value="item.checked"></sl-choose-icon>
          </div>
          <div class="txt op-flex-xy-center">
            <div class="op-nowrap-2">{{ item.title }}</div>
          </div>
        </div>
        <div class="op-clear"></div>
      </div>
    </div>
    <div class="bottom-panel op-p-lg bottom-btn-safe-padding-bottom" slot="foot">
      <div class="btn" :class="[disabled && 'disabled']" @click="submitClick">添加推荐并返回</div>
    </div>
  </sl-scroll-page>
</template>

<script>
import CommonMixin from '@/pages-measuring/static/mixins/CommonMixin'
import { handlePath } from '@/utils/tools'
export default {
  mixins: [CommonMixin],
  data() {
    return {
      loading: false,
      query: {
        selectSpaceCode: '',
        selectColumnCode: ''
      },
      spaceList: [],
      spaceMapList: [
        'keting-dianshiguituijian',
        'keting-shuguituijian',
        'keting-douguituijian',
        'keting-shafatuijian',
        'keting-chajituijian',
        'canting-canbiangui',
        'canting-canbianguikazuoxingtuijan',
        'canting-xichucanbianguituijian',
        'canting-canzhuotuijian'
      ],
      tagList: [],
      params: {
        caseType: 'GUILEITUIJIAN_CASE',
        tags: [] //[{"typeCode":"bendiloupan","code":"1663156942670831616"}]
      },
      loadStatus: '',
      total: 0,
      dataList: []
    }
  },
  computed: {
    checkedList() {
      return this.dataList.filter((x) => x.checked)
    },
    disabled() {
      return this.checkedList.length === 0
    }
  },
  methods: {
    handlePath,
    jumpToDetail(item) {
      this.$jumpTo({
        name: 'case-info',
        params: {
          caseId: item.id,
          businessType: 'GUILEITUIJIAN_CASE',
          biType: 'group-case'
        }
      })
    },
    tagClick(tag) {
      tag.checked = !tag.checked
      this.params.tags = Array.prototype.concat
        .apply(
          [],
          this.tagList.map((x) => x.tags)
        )
        .filter((x) => x.checked)

      this.getDataList()
    },
    itemClick(item) {
      item.checked = !item.checked
    },

    async submitClick() {
      if (this.disabled || this.loading) {
        return
      }
      await this.buttonClickCollect('sale-tool-confirm', this.params)
      this.loading = true
      uni.$emit(this.query?.pageCallBack || 'yiguituijianCallback', {
        tags: this.params.tags,
        list: this.checkedList
      })
      setTimeout(() => {
        this.$back()
      }, 0)
    },

    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loadStatus === 'loading') {
        return false
      }
      this.params.pageNo = pageNo

      if (pageNo === 1) {
        this.dataList = []
      }
      this.loadStatus = 'loading'
      const params = {
        ...this.params,
        tags: [].concat(this.params.tags, [
          { typeCode: 'guileituijian', code: this.query.selectColumnCode },
          { typeCode: 'kongjian', code: this.query.selectSpaceCode }
        ])
      }
      // 【ID1151795】新增定制柜类专区（原定制柜类专区改为“智能设计”新入口）
      // params.tags.push({ typeCode: 'anlileixing', code: 'guileituijian' })
      const { status, data, message } = await this.$http('case/getCaseListV2', params, {
        loadStatus: pageNo === 1 ? '请求数据中' : false
      })
      if (!status) {
        this.loadStatus = 'error'
        this.$Toast(message || '数据获取失败')
        return
      }

      const list = (data.records || []).map((x) => ({
        ...x,
        image: handlePath(x.coverImg, '720', true),
        checked: false
      }))
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
      this.totalPages = data.pages
      this.loadStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    async getTagTypeList() {
      if (!this.query.id) {
        return
      }
      const { status, data } = await this.$http('case/listTagCustomProducts', {
        id: this.query.id
      })
      if (status) {
        this.tagList = data.map((x) => ({
          ...x,
          tags: x.tags.map((y) => ({ ...y, checked: false }))
        }))
      }
    }
  },
  // 下拉刷新触发对应组件的刷新事件
  onPullDownRefresh() {
    this.loadStatus = 'loadmore'
    this.dataList = []
    this.getDataList().finally(() => {
      uni.stopPullDownRefresh()
    })
  },
  async onLoad(query) {
    this.query = query
    this.query.selectColumnCode = this.query.selectColumnCode.replace(/^\s+|\s+$/g, '')
    this.query.type = `${query.selectSpaceCode}_${this.query.selectColumnCode}`

    // 客餐厅空间特殊处理 🤮
    if (query.selectSpaceCode === 'kecanting') {
      this.spaceList = ['keting', 'canting']
      this.spaceList.forEach((item) => {
        if (this.spaceMapList.includes(`${item}-${this.query.selectColumnCode}`)) {
          this.query.type = `${item}_${this.query.selectColumnCode}`
          this.query.selectSpaceCode = item
        }
      })
    }

    this.$refs.opScrollList.initScroll()

    await this.getTagTypeList()
    await this.getDataList()
  }
}
</script>
<style lang="scss">
.tags-panel {
  background: #ffffff;
  border-radius: 12rpx;
  .title {
    font-size: 30rpx;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: 500;
    color: #333333;
    line-height: 42rpx;
  }
  .item {
    width: 50%;
  }
  .txt {
    font-size: 26rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
  }
}
.case-list {
  padding-left: 24rpx;
  .item {
    float: left;
    width: 340rpx;
    height: 427rpx;
    margin-right: 22rpx;
    margin-bottom: 24rpx;
    background: #ffffff;
    border-radius: 12rpx;
    overflow: hidden;
    position: relative;
  }
  .choose-area {
    position: absolute;
    right: 0;
    top: 0;
    height: 100rpx;
    width: 100rpx;
  }
  .txt {
    font-size: 24rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #000000;
    height: 86rpx;
    // line-height: 86rpx;
    margin: 0 16rpx;
  }
}
.bottom-panel {
  background-color: #fff;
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
