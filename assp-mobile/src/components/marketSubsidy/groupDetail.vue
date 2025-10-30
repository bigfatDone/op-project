<template>
  <div class="content">
    <div class="tab-bar">
      <HeaderBar>
        <span slot="title">{{ detail.processDefinitionName }}</span>
      </HeaderBar>
    </div>
    <van-cell-group inset v-if="showView">
      <van-field label="流程编号" v-model="detail.id" readonly />
      <van-field label="审核状态" v-model="detail.statusName" readonly />
      <van-field
        label="所属事业部"
        v-model="detail.dyfo_ad_subsidy_assp_ba.belong_classify_type_name"
        readonly
      />
      <van-field
        label="客户所属事业线"
        v-model="detail.dyfo_general_subsidy_ba.ke_hu_belong_classify_name"
        readonly
      />
      <van-field
        label="BPM创建"
        v-model="detail.dyfo_subsidy_bpm.bpmStatusName"
        readonly
      />
      <van-field
        label="商场名称"
        v-model="detail.dyfo_general_subsidy_apply_info_biz.org_name"
        readonly
      />
      <van-field
        label="组织编码"
        v-model="detail.dyfo_general_subsidy_apply_info_biz.org_code"
        readonly
      />
      <van-field
        label="市场级别"
        v-model="detail.dyfo_general_subsidy_apply_info_biz.market_level"
        readonly
      />
      <van-field
        label="所属线别"
        v-model="detail.dyfo_general_subsidy_apply_info_biz.belong_classify"
        readonly
      />
      <van-field
        label="所属经销部"
        v-model="detail.dyfo_general_subsidy_apply_info_biz.belong_department"
        readonly
      />
      <van-field
        label="补贴分类"
        v-model="detail.dyfo_general_subsidy_apply_info_biz.bu_tie_fen_lei"
        readonly
      />
      <van-field
        label="申请补贴项目"
        v-model="detail.dyfo_general_subsidy_apply_info_biz.bu_tie_xiang_mu"
        readonly
      />
      <van-field
        label="实际补贴金额"
        v-model="detail.dyfo_general_subsidy_apply_info_biz.amountMoney"
        readonly
      />
      <van-field
        label="备注"
        v-model="detail.dyfo_general_subsidy_apply_info_biz.bei_zhu"
        readonly
      />
    </van-cell-group>
  </div>
</template>
<script>
import PageBus from "@/components/eipControl/bus/PageBus.js";
import Vue from "vue";
import { Field, CellGroup } from "vant";

Vue.use(Field);
Vue.use(CellGroup);

export default {
  name: "groupDetail",
  data() {
    return {
      detail: {},
      showView: false
    };
  },
  created() {
    PageBus.$on("groupGetDetail", data => {
      if (data) {
        this.showView = true;
        this.detail = data;
      }
    });
  }
};
</script>
<style scoped></style>
