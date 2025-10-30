<template>
  <view>
    <sl-search v-model="searchStr" placeholder="输入编码" @onSearch="getListSearch"></sl-search>
    <sl-scroll-list
      :bottom="90"
      emptyText="请输入编码开头用于正确搜索匹配"
      ref="opScrollView"
      :list="dataList"
      :total="total"
      @reachBottom="reachBottom"
      :loading="loadStatus"
    >
      <view slot="content" v-if="dataList.length">
        <u-checkbox-group v-if="!single" placement="column" v-model="checkedData">
          <view
            v-for="(item, index) in dataList"
            :key="index"
            class="op-bg-fff op-flex op-flex-items-center op-p-x-lg op-p-y-base u-border-bottom"
            @click="
              item.checked = !item.checked
              toggleItem(item)
            "
          >
            <div class="op-m-r-base">
              <u-checkbox :name="item.value" v-model="item.checked" @click.native.stop="toggleItem(item)">&nbsp;</u-checkbox>
            </div>
            <div class="file-info">
              <div class="op-font-28 op-color-333 op-nowrap">{{ item.value }}</div>
            </div>
          </view>
        </u-checkbox-group>
        <u-radio-group v-else placement="column" v-model="checkedSingle">
          <view
            v-for="(item, index) in dataList"
            :key="index"
            class="op-bg-fff op-flex op-flex-items-center op-p-x-lg op-p-y-base u-border-bottom"
          >
            <u-radio :label="item.value" :value="item.value" :name="item.value">&nbsp;</u-radio>
          </view>
        </u-radio-group>
      </view>
    </sl-scroll-list>
    <div class="fix-panel uni-app--maxwidth safe-padding-bottom">
      <div class="op-p-lg">
        <u-button type="primary" @click="handleSubmit">
          确定选择
          <span v-if="!single">({{ checkedData.length }})</span>
        </u-button>
      </div>
    </div>
  </view>
</template>
<script>
import { Toast } from '@/utils/dialog'
import { mapGetters } from 'vuex'
export default {
  data() {
    return {
      loadStatus: 'loadmore',
      orgId: '',
      searchStr: '',
      dataList: [],
      total: 0,
      checkedData: [],
      checkedSingle: '',
      callback: 'selectGongyiCailiaoCodeCallback',
      // 是否单选
      single: false,
      params: {
        pageNo: 1,
        pageSize: 20,
        dictionaryCode: 'gongyi'
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    toggleItem(data) {
      const index = this.checkedData.findIndex((value) => data.value === value)
      if (index === -1) {
        this.checkedData.push(data.value)
      } else {
        this.checkedData.splice(index, 1)
      }
    },
    toggleItemSingle(data) {
      this.checkedSingle = data.value
      this.checkedData = [data.value]
    },
    getListSearch(txt) {
      this.searchStr = txt
      this.getDataList()
    },
    async getDataList(pageNo = 1) {
      if (!this.searchStr) {
        return
      }
      if (this.loadStatus === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      this.loadStatus = 'loading'
      const params = {
        ...this.params,
        valueCode: this.searchStr.toUpperCase()
      }
      const { status, data } = await this.$http('case/productDictionaryValuePage', params)
      if (!status || !status) {
        this.loadStatus = 'error'
        return false
      }
      this.total = data.total
      const list = data.records.map((x) => ({
        ...x,
        value: x.valueCode,
        label: x.valueName,
        checked: this.checkedData.includes(x.valueCode)
      }))
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.loadStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
      //   this.loadStatus = 'success'
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    handleSubmit() {
      if (this.single) {
        this.checkedData = [this.checkedSingle]
      }
      if (!this.checkedData.length) {
        return Toast('请选择编码')
      }
      const checkedData = this.dataList.filter((x) => this.checkedData.includes(x.valueCode))
      const rs = {
        type: this.params.dictionaryCode,
        data: checkedData
      }
      // console.log('handleSubmit', rs)
      uni.$emit(this.callback, rs)
      this.$back()
    }
  },
  onLoad(query) {
    // console.log('query', query)
    const { callback, single, dictionaryCode } = query
    this.params.dictionaryCode = dictionaryCode
    this.single = !!single
    if (callback) {
      this.callback = callback
    }
    this.getDataList()
    this.$refs.opScrollView.initScroll()
  }
}
</script>

<style lang="scss" scoped>
.fix-panel {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #f5f5f5;
}
.show-more {
  color: #4367ff;
}
</style>
