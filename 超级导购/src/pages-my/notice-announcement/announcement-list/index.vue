<template>
  <view class="announcement-list">
    <sl-scroll-page :list="dataList" :total="total" :loading="loading" @reachBottom="reachBottom" ref="opScrollList">
      <view slot="head">
        <sl-search @onSearch="onSearch" placeholder="请输入搜索关键字" clearabled v-model="params.keyWord"></sl-search>
        <p @click="showScreen"></p>
        <view @click="showScreen" class="op-p-b-20">
          <u--text
            align="center"
            :text="text"
            :color="params.categoryId ? '#4378ff' : '#333'"
            :suffixIcon="!screenStatus ? 'arrow-down-fill' : 'arrow-up-fill'"
            :iconStyle="iconStyle"
          ></u--text>
        </view>
      </view>
      <template #content>
        <view v-for="(item, index) in dataList" :key="index" @tap="toDetail(item)" class="list_item" :id="index === 0 ? 'noticeItem' : ''">
          <view class="list_item-title op-color-333">
            <i class="list_item-title-dot" v-if="!item.read"></i>
            <span class="op-m-r-10" v-if="item.priority && item.priority > 0">[重要]</span>
            <span @longpress="$copyText(item.title, '标题')" :class="item.read ? 'list_item-title-read' : ''">{{ item.title }}</span>
          </view>
          <view class="list_item-detail">
            <span @longpress="$copyText(item.creator, '创建人')">{{ item.creator }}</span>
            <span class="list_item-detail-date" @longpress="$copyText(item.createDt, '时间')">
              {{ item.createDt ? $u.timeFormat(item.createDt, 'yyyy-mm-dd hh:MM:ss') : '' }}
            </span>
          </view>
        </view>
      </template>
    </sl-scroll-page>
    <Popup
      ref="popupRef"
      :tabType="tabType"
      :announcementCategories="announcementCategories"
      @confirm="screenConfirm"
      @close="screenClose"
    ></Popup>
  </view>
</template>
<script>
import Popup from './popup.vue'
import { mapGetters } from 'vuex'
export default {
  components: { Popup },
  data() {
    return {
      loading: 'loading',
      total: 0,
      dataList: [],
      params: {
        // keyWord: '',
        // source: '',
        // priority: '',
        // categoryCode: 'INFO_BULLETIN',
        // pageNo: 1,
        // pageSize: 20,

        source: '',
        type: '',
        keyWord: '',
        priority: '',
        categoryId: '',
        orgNo: '',
        departmentId: '',
        creatorId: '',
        pageNo: 1,
        pageSize: 20
      },
      announcementCategories: [],
      text: '通知分类',
      screenStatus: false,
      iconStyle: {
        'font-size': '28rpx',
        'font-weight': '400',
        'padding-left': '10rpx',
        color: '#333'
      },
      returnData: {
        one: 'all',
        two: 'all'
      }
    }
  },
  computed: {
    ...mapGetters(['systemInfo'])
  },
  mounted() {
    this.getFormData()
  },
  methods: {
    async screenConfirm(params) {
      let categoryId = ''
      if (params.one !== 'all') {
        const find = this.announcementCategories.find((item) => item.id === params.one) || null
        if (params.two !== 'all') {
          categoryId = params.two
          const children = find?.children.find((item) => item.id === params.two) || null
          this.text = find ? find.name + '/' + children?.name : '通知分类'
        } else {
          // eslint-disable-next-line no-lonely-if
          if (params.one !== 'all') {
            categoryId = params.one
            this.text = find ? find.name : '通知分类'
          }
        }
      } else {
        this.text = '通知分类'
      }
      this.returnData = JSON.parse(JSON.stringify(params))
      this.params.categoryId = categoryId
      this.params.pageNo = 1
      this.total = 0
      this.screenClose()
      this.getPageList()
    },
    screenClose() {
      this.screenStatus = false
      if (this.text !== '通知分类') {
        this.iconStyle.color = '#4378ff'
      } else {
        this.iconStyle.color = '#333'
      }
    },
    handleChildrenIsNull(arr) {
      return arr.reduce((prev, cur) => {
        if (!cur.children.length) {
          delete cur.children
        } else {
          this.handleChildrenIsNull(cur.children)
        }
        prev.push(cur)
        return prev
      }, [])
    },
    getFormData() {
      let id = '1290878743354560513' // uat
      if (process.env.VUE_APP_NODE_ENV_TYPE === 'PRO') {
        id = '1302924665819222018'
      }
      this.$http('home/getTreeByRootId', { id: id }).then((res) => {
        const { status, data } = res
        if (status) {
          const list = this.handleChildrenIsNull(data.children.filter((item) => item.labelFlag === '0'))
          const find = list.find((item) => item.name === '通知分类')
          this.announcementCategories = find ? find.children : []
          this.announcementCategories.unshift({ id: 'all', name: '全部', menuId: '' })
        }
      })
    },
    // 打开筛选框
    showScreen() {
      console.log(this.returnData)
      this.$refs.popupRef && this.$refs.popupRef.show(this.returnData)
      this.screenStatus = true
    },
    async initStart() {
      await this.getPageList()
    },
    async getPageList(pageNo = 1) {
      this.loading = 'loading'
      this.params.pageNo = pageNo
      const { status, data, message } = await this.$http('announcement/getMyBulletin', this.params)
      if (!status) {
        this.loading = 'error'
        return this.$Toast(message)
      }
      if (this.params.pageNo === 1) {
        this.dataList = []
      }
      this.dataList = this.dataList.concat(data.records)
      this.total = data.total
      this.loading = 'success'
    },
    reachBottom() {
      if (this.dataList.length < this.total) {
        this.getPageList(this.params.pageNo + 1)
      }
    },
    onSearch() {
      this.getPageList()
    },
    toDetail(item) {
      if (!item.read) {
        item.read = !item.read
      }
      this.$jumpTo({
        name: 'announcement-detail',
        params: {
          id: item.id
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
#noticeItem {
  margin-top: 0;
}
.list_item {
  margin: 0rpx 20rpx 20rpx 20rpx;
  background-color: white;
  padding: 30rpx 25rpx;
  border-radius: 20rpx;
  &-title {
    font-size: 28rpx;
    &-dot {
      display: inline-block;
      width: 20rpx;
      height: 20rpx;
      margin-right: 15rpx;
      border-radius: 50%;
      background-color: red;
    }
    &-read {
      color: rgb(153, 153, 153);
    }
  }
  &-detail {
    color: rgb(153, 153, 153);
    margin-top: 25rpx;
    font-size: 24rpx;
    &-date {
      float: right;
    }
  }
}
</style>
