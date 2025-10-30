<template>
  <!-- 互动雷达-客户收藏 -->
  <div class="op-height-100">
    <view class="op-p-20 op-bg-fff">
      <view class="op-p-b-20">
        <u-row customStyle="margin-bottom: 10px">
          <u-col span="8">
            <u-text text="接替人员"></u-text>
          </u-col>
          <u-col span="4">
            <u-text :text="member.name ? '重新选择' : '选择'" @click="chooseMember" align="right"></u-text>
          </u-col>
        </u-row>
        <u-line color="#ddd"></u-line>
      </view>
      <view class="op-p-b-20" v-if="member.name">
        <u-row customStyle="margin-bottom: 10px">
          <u-col span="8">
            <span class="op-p-r-10">已选:</span>
            <span class="op-phone op-font-base">{{ member.name }}</span>
          </u-col>
          <u-col span="4">
            <u-text text="清除" @click="member = {}" align="right"></u-text>
          </u-col>
        </u-row>
        <u-line color="#ddd"></u-line>
      </view>

      <u-radio-group v-model="radiovalue" placement="column" @change="groupChange">
        <u-radio
          :customStyle="{ marginBottom: '8px' }"
          v-for="(item, index) in radiolist"
          :key="index"
          :label="item.name"
          :name="item.type"
          @change="radioChange"
        ></u-radio>
      </u-radio-group>
      <view class="op-p-80"><u-button text="提交" type="primary" shape="circle" @click="onSubmit"></u-button></view>
    </view>
    <u-modal
      :show="showModal"
      title="温馨提示"
      :showCancelButton="true"
      @confirm="confirmFun"
      @cancel="showModal = false"
      :asyncClose="true"
    >
      <u-text :text="modalText" align="center"></u-text>
    </u-modal>
  </div>
</template>
<script>
export default {
  data() {
    return {
      radiolist: [
        {
          name: '修改档案+好友关系',
          type: 'all'
        },
        {
          name: '只修改档案',
          type: 'customer'
        },
        {
          name: '只修改好友关系',
          type: 'wx_friend'
        }
      ],
      radiovalue: 'all',
      member: {},
      showModal: false,
      customerIds: [],
      text: '',
      modalText: '',
      potential: ''
    }
  },
  computed: {},
  methods: {
    chooseMember() {
      const params = {
        positionType: '',
        callBack: 'ALLOT_CHOOSE_MEMBER_CALLBACK',
        title: '选择人员'
      }
      this.$jumpTo({ name: 'choose-member', params })
    },
    groupChange(n) {
      console.log('groupChange', n)
    },
    radioChange(n) {
      console.log('radioChange', n)
    },
    onEmployees(list) {
      this.member = list.length ? list[0] : {}
      console.log(list)
    },
    onSubmit() {
      if (this.member.name) {
        this.showModal = true
        this.modalText = `已选择${this.text}继承给${this.member.name}？`
      } else {
        this.$Toast('请选择接替人员')
      }
    },
    confirmFun() {
      let params = {}
      if (this.potential === '1') {
        params = {
          inheritContent: this.radiovalue,
          inheritType: 'on_job',
          potentialCustomerIds: this.customerIds,
          salesmanId: this.member.id
        }
      } else {
        params = {
          inheritContent: this.radiovalue,
          inheritType: 'on_job',
          mtdsCustomerIds: this.customerIds,
          salesmanId: this.member.id
        }
      }
      this.$http('customer/inherit', params).then((res) => {
        if (res.status) {
          this.showModal = false
          this.$Toast('客户继承成功')
          uni.$emit('refreshCustomer', { tabIndex: this.potential === '1' ? 1 : 0 })
          this.showModal = false
          setTimeout(() => {
            uni.navigateBack()
          }, 1000)
        }
      })
    }
  },
  // 下拉刷新
  async onPullDownRefresh() {},
  onLoad(query) {
    console.log(query)
    this.customerIds = query.selectedCustomerList ? JSON.parse(query.selectedCustomerList) : []
    this.text = query.selectedCustomerInfo || ''
    this.potential = query.potential
    uni.$on('ALLOT_CHOOSE_MEMBER_CALLBACK', this.onEmployees)
  }
}
</script>
<style lang="scss" scoped></style>
