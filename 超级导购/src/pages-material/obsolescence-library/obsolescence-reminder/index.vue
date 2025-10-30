<template>
  <view class="announcement-list">
    <sl-scroll-page :list="dataList" :topHeight="topHeight" :total="total" :loading="loading" @reachBottom="reachBottom" ref="opScrollList">
      <view slot="head" class="op-bg-fff op-m-b-20">
        <sl-search @onSearch="onSearch" bgColor="#EDEFF4" placeholder="请输入搜索关键字" clearabled v-model="params.keyWord">
          <template #right>
            <view @click="showPicker" class="op-p-l-20">
              <u-text
                align="center"
                :text="text"
                :color="params.categoryId ? '#4378ff' : '#333'"
                :suffixIcon="!screenStatus ? 'arrow-down-fill' : 'arrow-up-fill'"
                :iconStyle="iconStyle"
              ></u-text>
            </view>
          </template>
        </sl-search>
      </view>
      <template #content>
        <view
          v-for="(item, index) in dataList"
          :key="index"
          @tap="toDetail(item)"
          class="list_item op-bg-fff"
          :id="index === 0 ? 'noticeItem' : ''"
        >
          <view class="list_item-title op-color-333 op-font-34">
            <i class="list_item-title-dot" v-if="!item.read"></i>
            <span class="op-m-r-10" v-if="item.priority && item.priority > 0">[重要]</span>
            <span @longpress="$copyText(item.title, '标题')" :class="item.read ? 'list_item-title-read' : ''">{{ item.title }}</span>
          </view>
          <view class="list_item-detail op-font-24">
            <span @longpress="$copyText(item.creator, '创建人')">{{ item.creator }}</span>
            <span class="list_item-detail-date" @longpress="$copyText(item.createDt, '时间')">
              {{ item.createDt ? $u.timeFormat(item.createDt, 'yyyy-mm-dd hh:MM:ss') : '' }}
            </span>
          </view>
        </view>
      </template>
    </sl-scroll-page>
    <u-picker
      :show="screenStatus"
      :columns="categoryList"
      keyName="label"
      @confirm="pickerConfirm"
      @cancel="screenStatus = false"
    ></u-picker>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
export default {
  props: {
    // 总高度 若有
    topHeight: {
      type: [Number, String],
      default: 0
    }
  },
  data() {
    return {
      loading: 'loading',
      total: 0,
      screenStatus: false,
      categoryList: [
        [
          { label: '全部', id: '' },
          { label: '工艺类淘汰通知', id: '1303300269823483905' },
          { label: '产品类淘汰通知', id: '1303299985275420675' }
        ]
      ],
      dataList: [],
      params: {
        source: '',
        type: '',
        keyWord: '',
        priority: '',
        categoryId: '',
        categoryIdList: ['1303300269823483905', '1303299985275420675'],
        orgNo: '',
        departmentId: '',
        creatorId: '',
        pageNo: 1,
        pageSize: 20
      },
      text: '通知分类',
      iconStyle: {
        'font-size': '28rpx',
        'font-weight': '400',
        'padding-left': '10rpx',
        color: '#333'
      }
    }
  },
  computed: {
    ...mapGetters(['systemInfo'])
  },
  mounted() {},
  methods: {
    pickerConfirm(obj) {
      this.text = obj?.value[0].label || '通知分类'
      this.params.categoryId = obj?.value[0].id
      this.params.categoryIdList = this.params.categoryId ? [] : ['1303300269823483905', '1303299985275420675']
      this.params.pageNo = 1
      this.total = 0
      this.pickerClose()
      this.getPageList()
    },
    pickerClose() {
      this.screenStatus = false
      if (this.text !== '通知分类' || this.text !== '全部') {
        this.iconStyle.color = '#4378ff'
      } else {
        this.iconStyle.color = '#333'
      }
    },
    // 打开筛选框
    showPicker() {
      this.screenStatus = true
    },
    async initStart() {
      await this.getPageList()
    },
    async getPageList(pageNo = 1) {
      this.loading = 'loading'
      this.params.pageNo = pageNo
      const { status, data, message } = await this.$http('announcement/getMyBulletinPost', this.params)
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
    async hasRead(id) {
      // 不管是否成功
      await this.$http('announcement/readBulletin', { id: id }, { hasToast: false })
    },
    toDetail(item) {
      this.hasRead(item.id)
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
  padding: 30rpx;
  border-radius: 16rpx;
  &-title {
    font-weight: 500;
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
    margin-top: 30rpx;
    &-date {
      float: right;
    }
  }
}
</style>
