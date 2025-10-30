<template>
  <view class="op-p-30 detail">
    <view class="detail-head op-bg-fff op-p-t-30">
      <view class="detail-head-title">{{ detailData.title }}</view>
      <view class="detail-head-content op-p-20 op-p-b-40">
        <rich-text v-if="detailData.content" :nodes="formatContent(detailData.content)"></rich-text>
      </view>
    </view>
    <view class="detail-info op-p-20 op-m-t-20 op-m-b-20">
      <view>
        <span class="op-color-666 detail-info-title">发布部门：</span>
        <span @longpress="$copyText(detailData.departmentName)">{{ detailData.departmentName }}</span>
      </view>
      <view class="op-m-t-10">
        <span class="op-color-666 detail-info-title">发布人：</span>
        <span @longpress="$copyText(detailData.creator)">{{ detailData.creator }}</span>
      </view>
      <view class="op-m-t-10">
        <span class="op-color-666 detail-info-title">发布时间：</span>
        <span @longpress="$copyText(detailData.createDt)">{{ $u.timeFormat(detailData.createDt, 'yyyy-mm-dd hh:MM:ss') || '' }}</span>
      </view>
      <view class="op-m-t-10">
        <span class="op-color-666 detail-info-title">优先级：</span>
        <span>{{ detailData.priority === 0 ? '常规' : detailData.priority === 1 ? '重要' : '' }}</span>
      </view>
      <view class="op-m-t-10">
        <span class="op-color-666 detail-info-title">通告分类：</span>
        <span @longpress="$copyText(detailData.categoryName)">{{ detailData.categoryName }}</span>
      </view>
      <view class="op-m-t-10">
        <span class="op-color-666 detail-info-title">接收范围：</span>
        <span v-for="(item, index) in receiverList" :key="index" @longpress="$copyText(receiverList.toString())">{{ item }}</span>
      </view>
      <view class="op-m-t-10">
        <span class="op-color-666 detail-info-title">保留天数：</span>
        <span @longpress="$copyText(detailData.keepDays)">{{ detailData.keepDays }}天</span>
      </view>
      <view class="op-m-t-10">
        <span class="op-color-666 detail-info-title">系统来源：</span>
        <span @longpress="$copyText(detailData.source)">{{ detailData.source }}</span>
      </view>
      <view class="op-m-t-10">
        <span class="op-color-666 detail-info-title">组织类型：</span>
        <span>{{ detailData.type === 1 ? '集团' : detailData.type === 2 ? '商场' : '' }}</span>
      </view>
      <view class="op-m-t-10">
        <span class="op-color-666 detail-info-title">文号：</span>
        <span @longpress="$copyText(detailData.documentNo)">{{ detailData.documentNo }}</span>
      </view>
    </view>
    <view class="op-p-20">
      <view class="detail-attachment">附件：</view>
      <view class="op-m-t-10 op-m-b-10">
        <sl-upload listType="text" :disabled="true" :value="detailData.fileList" />
      </view>
    </view>
    <view class="detail-attachment op-p-20" v-if="detailData && detailData.businessData">
      <view class="">关联制度：</view>
      <view class="op-color-666 op-m-t-10 op-font-28">
        <view>{{ detailData.businessData.title }}</view>
        <view>{{ detailData.businessData.type }}</view>
      </view>
    </view>
  </view>
</template>
<script>
export default {
  components: {},
  data() {
    return {
      loading: '',
      detailId: '',
      detailData: {},
      receiverList: []
    }
  },
  methods: {
    // 通知已读
    async hasRead() {
      // 不管是否成功
      this.$http('announcement/readBulletin', { id: this.detailId }, { hasToast: false })
    },
    async getDetail() {
      const { status, message, data } = await this.$http(
        'announcement/detail',
        { id: this.detailId },
        { loading: 'loading', toast: message }
      )
      if (!status) {
        this.$Toast(message)
        return
      }
      this.detailData = data
      this.detailData.businessData = JSON.parse(data.businessData)
      const receiver = JSON.parse(data.receiver)
      receiver.marketPosition.markets.forEach((item) => {
        this.receiverList.push(item.orgName + '；')
      })
    },
    formatContent(content) {
      if (!content) {
        return null
      }
      const richTxt = content.replace(/\<img/g, '<img style="width: 100%"')
      return richTxt
    }
  },
  async onLoad(query) {
    this.detailId = query.id
    if (!this.detailId) {
      this.$Toast('公告ID不能为空')
      return
    }
    this.hasRead()
    this.getDetail()
  }
}
</script>
<style lang="scss" scoped>
.detail {
  padding: 0;
  &-head {
    &-title {
      text-align: center;
      font-weight: 600;
      font-size: 35rpx;
    }
  }
  &-info {
    &-title {
      display: inline-block;
      width: 180rpx;
      text-align: right;
    }
  }
}
</style>
