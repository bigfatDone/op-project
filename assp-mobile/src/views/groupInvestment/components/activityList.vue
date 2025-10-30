<template>
  <div>
    <ul class="list">
      <li v-for="(item, index) in list" :key="index">
        <div class="Card">
          <van-row type="flex" justify="space-between" class="cardContent">
            <van-col span="19">
              <div class="cardContentTitle">{{ item.customerName }}</div>
              <div style="padding: 3px 0;">
                <span class="color999">客户手机号码：</span>
                <span class="color333">{{ item.customerMobile }}</span>
              </div>
              <div style="padding: 3px 0;">
                <span class="color999">招商区域名称：</span>
                <span class="color333">{{
                  `${filerInvestmentChannels(item.channel)}-${
                    item.intendedProvince
                  }${item.intendedCity}${item.intendedCounty}`
                }}</span>
              </div>
              <div style="padding: 3px 0;">
                <span class="color999">跟进状态：</span>
                <span class="color333">{{
                  filerFollowStatus(item.currentFollowStatus)
                }}</span>
              </div>
            </van-col>
            <van-col span="5" class="btn">
              <div
                class="moreBtn"
                @click.stop="editMore(item)"
                v-if="
                  (hasPermission('intentionCustomerManage_edit_app') ||
                    hasPower) &&
                    item.currentProgress != 'COMPLETED'
                "
              >
                编辑更多
              </div>
              <div
                class="moreBtn"
                @click.stop="view(item)"
                v-if="
                  hasPermission('intentionCustomerManage_view_app') || hasPower
                "
              >
                查看
              </div>
            </van-col>
          </van-row>
          <van-row class="cardFoot">
            <van-col span="24">
              <span class="color999">创建时间：</span>
              <span class="color333">{{
                item.createDt | dateformat("yyyy-MM-dd HH:mm:ss")
              }}</span>
            </van-col>
          </van-row>
        </div>
      </li>
    </ul>
    <moreOperate :isShow.sync="isShow" :scopeRow="rowData"></moreOperate>
  </div>
</template>

<script>
import { followStatus, investmentChannels } from "../constract/dic.js";
import { defineComponent, ref } from "vue-demi";
import { useRouter } from "@/hooks/useVueApi";
import moreOperate from "./moreOperate.vue";
import Permission from "@/mixins/permission.js";
export default defineComponent({
  mixins: [Permission],
  props: ["list", "hasPower"],
  components: { moreOperate },
  setup(props, { emit }) {
    const router = useRouter();
    const isShow = ref(false);
    const rowData = ref({});

    function editMore(item) {
      rowData.value = item;
      isShow.value = true;
    }
    function view(item) {
      router.push({
        name: "groupInvestmentEditInvestmentCustment",
        query: {
          id: item.id,
          type: "view",
          title: "查看意向客户"
        }
      });
    }
    function filerFollowStatus(val) {
      const peek = followStatus.find(item => item.value == val);
      return peek ? peek.label : "";
    }
    function filerInvestmentChannels(val) {
      const peek = investmentChannels.find(item => item.value == val);
      return peek ? peek.label : "";
    }
    return {
      filerFollowStatus,
      filerInvestmentChannels,
      editMore,
      isShow,
      rowData,
      view
    };
  }
});
</script>

<style scoped>
.list {
  padding-top: 10px;
}
.Card {
  box-shadow: 1px 2px 5px #00000059;
  padding: 10px;
  margin-bottom: 10px;
  border-radius: 5px;
}
.cardContent {
  border-bottom: 1px solid #eee;
}
.cardContentTitle {
  font-size: 16px;
  font-weight: bold;
  padding-bottom: 4px;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
.color333 {
  color: #333;
}
.color999 {
  color: #999;
}
.cardContentSubTitle {
  color: #999;
  font-size: 12px;
  padding: 5px 0;
}
.btn {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
.moreBtn {
  display: flex;
  color: rgb(253, 138, 44);
  justify-items: center;
  align-items: center;
  font-size: 14px;
  padding-top: 10px;
}
.cardFoot {
  font-size: 12px;
  padding-top: 10px;
}
.doedReport {
  color: #ff976a;
}
</style>
