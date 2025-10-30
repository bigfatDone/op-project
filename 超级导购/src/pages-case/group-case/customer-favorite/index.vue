<template>
  <div style="padding-bottom: 80px">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <div class="foot_button op-p-b-30 op-p-t-30">
      <div class="foot_button-item op-flex-xy-center">
        <u-checkbox-group v-model="selectedAll">
          <u-checkbox labelColor="black" size="25" shape="circle" label=" " name="all" @change="handleSelectAll"></u-checkbox>
          全选
        </u-checkbox-group>
      </div>
      <div class="foot_button-item op-flex-xy-center">
        <view @click="handleDelete">删除</view>
      </div>
      <div class="foot_button-item op-flex-xy-center">
        <view class="foot_button-item-btn combine_btn" @click="associateCustomer">关联</view>
      </div>
      <div class="foot_button-item op-flex-xy-center">
        <view class="foot_button-item-btn share_btn" @click="handleShare">分享</view>
      </div>
    </div>

    <u-picker
      :show="timePickerShow"
      :columns="[timeList]"
      keyName="name"
      @confirm="timePickerConfirm"
      @close="timePickerShow = false"
      @cancel="timePickerShow = false"
      :immediateChange="true"
    ></u-picker>
    <div v-if="list.length === 0">
      <u-empty mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
    </div>
    <div class="op-m-b-lg" v-for="item in list" :key="item.date">
      <div class="op-flex op-flex-between op-flex-y-center op-p-x-lg op-p-y-base">
        <div class="op-color-666 op-font-lg">{{ item.date }}</div>
      </div>
      <favorList ref="favorList" :list="item.list" @input="handleCallback" v-model="justAddedListChecked" />
    </div>

    <associatePopup ref="associatePopup" @confirm="associateConfirm" @close="closePopup"></associatePopup>

    <SharePopup :biType="biType" ref="SharePopup" :shareData="shareData" @confirm="onShareConfirm"></SharePopup>
  </div>
</template>
<script>
import { Toast, Confirm } from '@/utils/dialog'
import { btnCollector } from '@/utils/tools'
import { mapGetters } from 'vuex'
import { reloadPage } from '@/utils/uniapi.js'
import favorList from './components/list.vue'

import associatePopup from './components/associatePopup.vue'
import SharePopup from '@/root-components/share-popup'

export default {
  components: { favorList, associatePopup, SharePopup },
  data() {
    return {
      activeKey: 0,
      tabsList: [{ name: '未分组' }, { name: '已分组' }],
      timePickerShow: false,
      timeChecked: '按日期',
      timeList: [
        { name: '按日期', key: 'favoriteJustAddedGroupByDate' },
        { name: '按时间', key: 'favoriteJustAddedGroupByHour' }
      ],
      justAddedListChecked: [],
      listChildren: [],
      justAddedChecked: [],
      biType: '',
      selectedAll: []
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'favoriteGroupByCustomer', 'favoriteJustAddedGroupByDate', 'favoriteJustAddedGroupByHour']),
    list() {
      const obj = this.timeList.find((x) => x.name === this.timeChecked)
      return obj ? this[obj.key] : []
    },
    shareData() {
      const length = this.justAddedChecked.length
      if (!length) {
        return {}
      } else if (length === 1) {
        const obj = this.justAddedChecked[0]
        console.log(obj, 'obj')
        const result = {
          shareType: obj.shareType,
          businessType: obj.businessType,
          title: obj.title.length > 14 ? obj.title.substring(0, 13) + '...' : obj.title,
          image: obj.image,
          isOboli: obj.isOboli,
          isOboni: obj.isOboni
        }
        if (obj.shareType === 'case') {
          result.caseId = obj.caseId
        } else if (obj.shareType === 'product') {
          result.articleId = obj.articleId
          result.categoryId = obj.categoryId
        }
        return result
      } else {
        const list = this.justAddedChecked
        const ruest = (list || []).reduce(
          (prev, next) => {
            prev.isOboli && (prev.isOboli = !!next.isOboli)
            prev.isOboni && (prev.isOboni = !!next.isOboni)
            prev.titleList.push(next.title)
            return prev
          },
          {
            titleList: [],
            isOboli: true,
            isOboni: true
          }
        )
        const { isOboli, isOboni, titleList } = ruest
        const titlesText = titleList.map((x) => x).join('&')
        const result = {
          shareType: 'customerFavorite',
          title: titlesText.length > 14 ? titlesText.substring(0, 12) + '...' : titlesText,
          image: list[0].image,
          isOboli: isOboli ? 'yes' : 'no',
          isOboni: isOboni ? 'yes' : 'no'
        }
        const caseList = list.filter((x) => x.shareType === 'case')
        const productList = list.filter((x) => x.shareType === 'product')
        result.caseIds = caseList.length ? caseList.map((x) => x.caseId).join(',') : ''
        result.articleIds = productList.length ? productList.map((x) => x.articleId).join(',') : ''
        return result
      }
    }
  },
  watch: {
    list: {
      immediate: true,
      handler(v) {
        this.justAddedListChecked = v.map((x) => [])
      }
    },
    justAddedListChecked(v) {
      // console.log('this.justAddedListChecked', JSON.stringify(this.justAddedListChecked))
      const checked = Array.prototype.concat.apply([], this.justAddedListChecked)
      // this.$set(this, 'justAddedChecked', checked)
      this.justAddedChecked = checked
    },
    justAddedChecked(v) {
      if (v.length === this.listChildren.length) {
        this.selectedAll = ['all']
      } else {
        this.selectedAll = []
      }
    }
  },
  methods: {
    // tabChange(index) {
    //   this.activeKey = index
    // },
    biCollectFn() {
      if (this.biType) {
        btnCollector(`sale-tool-${this.biType}-detail-click`)
      }
    },
    timePickerConfirm(e) {
      this.timeChecked = e.value[0].name
      this.timePickerShow = false
    },
    handleShare() {
      if (this.justAddedChecked.length === 0) {
        return Toast('请先选择需要分享的案例')
      }
      if (this.justAddedChecked.length > 10) {
        return Toast('分享的案例不可超过10条')
      }
      btnCollector(`sale-tool-${this.biType}-detail-share`)
      this.$refs.SharePopup.show()
    },
    associateCustomer() {
      if (this.justAddedChecked.length === 0) {
        return Toast('请先选择需要关联的案例')
      }
      this.$refs.associatePopup.show({})
    },
    async associateConfirm({ customerId, customerType }) {
      const params = {
        customerType: customerType,
        customerId: customerId,
        caseList: this.justAddedChecked.map((item) => {
          return {
            caseId: item.shareType === 'product' ? item.articleId : item.caseId,
            caseName: item.title,
            caseCoverUrl: item.image,
            businessType: item.shareType === 'product' ? 'PRODUCT' : 'CASE'
          }
        })
      }

      const { status, message } = await this.$http('case/associateCreate', params)

      if (!status) {
        return Toast(message)
      }
      Toast(message)
      this.$refs.associatePopup.close()
      reloadPage()
    },
    closePopup() {
      reloadPage()
    },
    async handleDelete() {
      this.biCollectFn()
      if (this.justAddedChecked.length === 0) {
        return Toast('请先选择需要删除的案例')
      }
      Confirm({
        content: '删除后客户喜欢列表将不显示已选案例',
        confirm: () => {
          uni.$emit(
            'removeFavoriteList',
            this.justAddedChecked.map((x) => x.caseId)
          )
          this.$store.commit(
            'removeFavorite',
            this.justAddedChecked.map((x) => x.date)
          )
        }
      })
    },
    handleSelectAll(checked) {
      this.biCollectFn()
      this.justAddedListChecked = []
      if (checked) {
        this.list.forEach((item) => {
          item.list.forEach((child) => {
            this.justAddedListChecked.push(child)
          })
        })
      }
    },
    handleCallback(data) {
      this.listChildren = []
      this.justAddedListChecked = data
      this.list.forEach((item) => {
        item.list.forEach((child) => {
          this.listChildren.push(child)
        })
      })
    },
    onShareConfirm() {
      // todo: 上报分享动作
      // 删除已分享案例
      // this.$store.commit(
      //   'removeFavorite',
      //   this.justAddedChecked.map((x) => x.date)
      // )
    }
  },
  onLoad(query) {
    this.biType = query?.biType
    // console.log('list----', this.list)
  }
}
</script>
<style lang="scss" scoped>
.foot_button {
  position: fixed;
  z-index: 99;
  bottom: 0;
  width: 100%;
  background-color: #ffff;
  &-item {
    height: 80rpx;
    text-align: center;
    line-height: 80rpx;
    color: #ffff;
    display: inline-block;
    margin-left: 36rpx;
    &-btn {
      width: 170rpx;
      padding: 0 15rpx;
      border-radius: 40rpx;
      margin: 0 auto;
    }
    .combine_btn {
      background-color: #4ab0ff;
    }
    .share_btn {
      background-color: #4378ff;
    }
  }
  &-item:nth-child(1) {
    color: black;
  }
  &-item:nth-child(2) {
    /* width: 20%; */
    color: #668cf4;
  }
}
</style>
