<template>
  <div class="main" :class="{ 'table-wrap': ['local', 'area'].includes(type) }">
    <!-- 本地活动/本地联盟提现说明 -->
    <my-table v-if="type === 'local'" padding="24rpx 34rpx 20rpx 24rpx" align="left" font-size="24" border-color="#D8D8D8">
      <my-tr>
        <my-th class="td-1">序号</my-th>
        <my-th class="td-2">名词</my-th>
        <my-th class="td-3">示例金额</my-th>
        <my-th class="td-4">名词解释</my-th>
      </my-tr>
      <my-tr>
        <my-td class="td-1">①</my-td>
        <my-td class="td-2">客户支付金额</my-td>
        <my-td class="td-3">¥1000.00</my-td>
        <my-td class="td-4">该场活动中的订单收入总金额</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">②</my-td>
        <my-td class="td-2">客户支付手续费</my-td>
        <my-td class="td-3">¥6.00</my-td>
        <my-td class="td-4">每笔订单均会被微信收取0.6%的手续费</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">③</my-td>
        <my-td class="td-2">订单奖励下发</my-td>
        <my-td class="td-3">¥0.00</my-td>
        <my-td class="td-4">活动过程中每笔订单下发的奖励</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">④</my-td>
        <my-td class="td-2">活动实际收入</my-td>
        <my-td class="td-3">¥994.00</my-td>
        <my-td class="td-4">③=①-②</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">⑤</my-td>
        <my-td class="td-2">充值金额</my-td>
        <my-td class="td-3">¥1000.00</my-td>
        <my-td class="td-4">该场活动中，您所在商场充值的奖励金金额</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">⑥</my-td>
        <my-td class="td-2">充值金额手续费</my-td>
        <my-td class="td-3">¥12.00</my-td>
        <my-td class="td-4">每笔充值均会被微信收取0.6%的手续费</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">⑦</my-td>
        <my-td class="td-2">充值实际到账金额</my-td>
        <my-td class="td-3">¥988.00</my-td>
        <my-td class="td-4">⑥=④-⑤</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">⑧</my-td>
        <my-td class="td-2">奖励支出金额</my-td>
        <my-td class="td-3">¥88.00</my-td>
        <my-td class="td-4">该场活动中，承担的奖励支出总金额（订单下发奖励/报名/浏览/直播红包下发金额）</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">⑨</my-td>
        <my-td class="td-2">充值剩余</my-td>
        <my-td class="td-3">¥900.00</my-td>
        <my-td class="td-4">⑧=⑥-⑦</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">⑩</my-td>
        <my-td class="td-2">本场活动应返款</my-td>
        <my-td class="td-3">¥1894.00</my-td>
        <my-td class="td-4">⑨=③+⑧</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">⑪</my-td>
        <my-td class="td-2">已返至微信特约商户号</my-td>
        <my-td class="td-3">¥4.0</my-td>
        <my-td class="td-4">活动过程中已实时自动返款到商场微信特约商户号的订单金额</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">⑫</my-td>
        <my-td class="td-2">已返K3金额</my-td>
        <my-td class="td-3">¥0.00</my-td>
        <my-td class="td-4">该笔返款将通过集团财务进行统一的K3返款，返到商场的货款账号，返款周期为活动结束后的一个月以内。</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">A</my-td>
        <my-td class="td-2">应提现金额</my-td>
        <my-td class="td-3">¥1890.00</my-td>
        <my-td class="td-4">A=⑨-⑩-⑪</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">B</my-td>
        <my-td class="td-2">已提现金额</my-td>
        <my-td class="td-3">¥90.00</my-td>
        <my-td class="td-4">已通过优惠宝小程序成功提现的金额</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">C</my-td>
        <my-td class="td-2">提现中金额</my-td>
        <my-td class="td-3">¥100.00</my-td>
        <my-td class="td-4">已通过优惠宝小程序发起提现，但提现尚未到账金额</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">D</my-td>
        <my-td class="td-2">可提现金额</my-td>
        <my-td class="td-3">¥1700.00</my-td>
        <my-td class="td-4">D=A-B-C</my-td>
      </my-tr>
      <my-tr class="remark">
        <my-td class="td-1">备注</my-td>
        <my-td class="td-5">{{ remarkText }}</my-td>
      </my-tr>
    </my-table>

    <!-- 全国活动/区域活动提现说明 -->
    <my-table v-if="type === 'area'" padding="24rpx 34rpx 20rpx 24rpx" align="left" font-size="24" border-color="#D8D8D8">
      <my-tr>
        <my-th class="td-1">序号</my-th>
        <my-th class="td-2">名词</my-th>
        <my-th class="td-3">示例金额</my-th>
        <my-th class="td-4">名词解释</my-th>
      </my-tr>
      <my-tr>
        <my-td class="td-1">①</my-td>
        <my-td class="td-2">客户支付金额</my-td>
        <my-td class="td-3">¥1000.00</my-td>
        <my-td class="td-4">该场活动中，您所在商场的订单收入总金额</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">②</my-td>
        <my-td class="td-2">客户支付手续费</my-td>
        <my-td class="td-3">¥6.00</my-td>
        <my-td class="td-4">每笔订单均会被微信收取0.6%的手续费</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">③</my-td>
        <my-td class="td-2">订单奖励下发</my-td>
        <my-td class="td-3">¥10.00</my-td>
        <my-td class="td-4">活动过程中每笔订单下发的奖励</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">④</my-td>
        <my-td class="td-2">商场实际收入</my-td>
        <my-td class="td-3">¥984.00</my-td>
        <my-td class="td-4">④=①-②-③</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">⑤</my-td>
        <my-td class="td-2">总计应返款给您的商场</my-td>
        <my-td class="td-3">¥984.00</my-td>
        <my-td class="td-4">⑤=④</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">⑥</my-td>
        <my-td class="td-2">已返至微信特约商户号</my-td>
        <my-td class="td-3">¥10.00</my-td>
        <my-td class="td-4">活动过程中已实时自动返款到商场微信特约商户号的订单金额</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">⑦</my-td>
        <my-td class="td-2">已返K3金额</my-td>
        <my-td class="td-3">¥0.00</my-td>
        <my-td class="td-4">该笔返款将通过集团财务进行统一的K3返款，返到商场的货款账号，返款周期为活动结束后的一个月以内。</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">A</my-td>
        <my-td class="td-2">应提现金额</my-td>
        <my-td class="td-3">¥974.00</my-td>
        <my-td class="td-4">A=⑤-⑥-⑦</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">B</my-td>
        <my-td class="td-2">已提现金额</my-td>
        <my-td class="td-3">¥10.00</my-td>
        <my-td class="td-4">已通过优惠宝小程序成功提现的金额</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">C</my-td>
        <my-td class="td-2">提现中金额</my-td>
        <my-td class="td-3">¥100.00</my-td>
        <my-td class="td-4">已通过优惠宝小程序发起提现，但提现尚未到账金额</my-td>
      </my-tr>
      <my-tr>
        <my-td class="td-1">D</my-td>
        <my-td class="td-2">可提现金额</my-td>
        <my-td class="td-3">¥864.00</my-td>
        <my-td class="td-4">D=A-B-C</my-td>
      </my-tr>
      <my-tr class="remark">
        <my-td class="td-1">备注</my-td>
        <my-td class="td-5">{{ remarkText }}</my-td>
      </my-tr>
    </my-table>

    <div v-if="type === 'k3'" class="img-content">
      <image class="img" v-for="(item, index) in k3ImgList" :key="index" :src="item" mode="widthFix" :lazy-load="true"></image>
    </div>

    <div v-if="type === 'merchant'" class="img-content">
      <image class="img" v-for="(item, index) in merchantImgList" :key="index" :src="item" mode="widthFix" :lazy-load="true"></image>
    </div>
  </div>
</template>

<script>
import MyTable from './components/MyTable.vue'
import MyTr from './components/MyTr.vue'
import MyTh from './components/MyTh.vue'
import MyTd from './components/MyTd.vue'
import { handlePath } from '@/utils/tools'
import { setPageTitle } from '@/utils/uniapi'
export default {
  components: {
    MyTable,
    MyTr,
    MyTh,
    MyTd
  },
  data() {
    return {
      titleMap: {
        local: '本地活动/本地联盟提现说明',
        area: '全国活动/区域活动提现说明',
        k3: '欧派结算中心查K3查账指引',
        merchant: '特约商户提现操作指引'
      },
      merchantImgList: [
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/1/1.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/1/2.jpg')
      ],
      k3ImgList: [
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/1.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/2.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/3.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/4.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/5.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/6.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/7.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/8.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/9.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/10.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/11.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/12.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/13.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/14.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/15.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/16.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/17.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/18.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/19.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/20.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/21.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/22.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/23.jpg'),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/fund/2/24.jpg')
      ],
      type: '',
      mpcPay: false
    }
  },
  computed: {
    remarkText() {
      if (this.mpcPay) {
        return '如设置订单奖励，订单奖励将从客户拍付金额中支出；剩余金额可直接提现至微信零钱。未设置奖励的系统收入，优先通过特约商户返款。'
      }
      return '如设置订单奖励，订单奖励将从客户拍付金额中支出；剩余金额可直接提现至微信零钱，单次提现封顶500元，每日封顶2万元。'
    }
  },
  onLoad(query) {
    this.type = query.type
    this.mpcPay = query.mpcPay
    setPageTitle(this.titleMap[this.type])
  },
  methods: {}
}
</script>

<style lang="scss" scoped>
.main {
  .img-content {
    width: 100%;
    .img {
      width: 100%;
      display: block;
    }
  }
}
.table-wrap {
  padding: 24rpx 0 30rpx;
  background: #f5f5f5;
}
/deep/.my-th {
  padding-top: 36rpx !important;
  padding-bottom: 30rpx !important;
  color: #333 !important;
  background-color: #e1e1e1 !important;
}
.td-1 {
  flex-basis: 116rpx;
  /deep/.my-td {
    text-align: center !important;
  }
}
.td-2 {
  flex-basis: 158rpx;
}
.td-3 {
  flex-basis: 172rpx;
}
.td-4 {
  flex-basis: 298rpx;
}
.td-5 {
  flex-basis: 628rpx;
}
.remark {
  /deep/ .my-tr {
    background: #ffbe92;
  }
}
</style>
