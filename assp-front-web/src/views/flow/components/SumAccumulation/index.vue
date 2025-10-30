<template>
  <div>
    <div class="text">
      <div>事业部当年补贴金额</div>
    </div>
    <el-row v-loading="loading">
      <el-col :span="3" :offset="1">
        <h3>{{ businessType }}</h3>
      </el-col>
      <template v-if="businessType == '装修/样品补贴'">
        <el-col :span="16">
          <el-row>
            <el-col :span="5">
              <h3>
                装修总金额(万元):
                <span class="account">{{
                  handleOriginAmount(
                    numberFormat(zxIssuedMoney) +
                      numberFormat(zxAdjustIssuedMoney) +
                      numberFormat(zxPassageMoney)
                  )
                }}</span>
              </h3>
            </el-col>
            <el-col :span="5">
              <h3>
                <el-tooltip content="K3已完成结算总金额">
                  <i class="property-tip icon-question" /> </el-tooltip
                >装修已发放(万元):
                <span class="account">{{ zxIssuedMoney }}</span>
              </h3>
            </el-col>
            <el-col :span="6">
              <h3>
                <el-tooltip content="调整单触发的补贴，K3已完成结算总金额。">
                  <i class="property-tip icon-question" /> </el-tooltip
                >装修调整单已发放(万元):
                <span class="account">{{ zxAdjustIssuedMoney }}</span>
              </h3>
            </el-col>
            <el-col :span="5">
              <h3>
                装修在途(万元):
                <span class="account">{{ zxPassageMoney }}</span>
              </h3>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="5">
              <h3>
                样品总金额(万元):
                <span class="account">{{
                  handleOriginAmount(
                    numberFormat(ypIssuedMoney) +
                      numberFormat(ypAdjustIssuedMoney) +
                      numberFormat(ypPassageMoney)
                  )
                }}</span>
              </h3>
            </el-col>
            <el-col :span="5">
              <h3>
                <el-tooltip content="K3已完成结算总金额">
                  <i class="property-tip icon-question" /> </el-tooltip
                >样品已发放(万元):
                <span class="account">{{ ypIssuedMoney }}</span>
              </h3>
            </el-col>
            <el-col :span="6">
              <h3>
                <el-tooltip content="调整单触发的补贴，K3已完成结算总金额。">
                  <i class="property-tip icon-question" /> </el-tooltip
                >样品调整单已发放(万元):
                <span class="account">{{ ypAdjustIssuedMoney }}</span>
              </h3>
            </el-col>
            <el-col :span="5">
              <h3>
                样品在途(万元):
                <span class="account">{{ ypPassageMoney }}</span>
              </h3>
            </el-col>
          </el-row>
        </el-col>
      </template>
      <template v-else>
        <el-col :span="5">
          <h3>
            金额累加(万元):
            <span class="account">{{
              handleOriginAmount(
                numberFormat(issuedMoney) +
                  numberFormat(adjustIssuedMoney) +
                  numberFormat(passageMoney)
              )
            }}</span>
          </h3>
        </el-col>
        <el-col :span="5">
          <h3>
            <el-tooltip content="K3已完成结算总金额">
              <i class="property-tip icon-question" /> </el-tooltip
            >已发放(万元):
            <span class="account">{{ issuedMoney }}</span>
          </h3>
        </el-col>
        <el-col :span="5">
          <h3>
            <el-tooltip content="调整单触发的补贴，K3已完成结算总金额。">
              <i class="property-tip icon-question" />
            </el-tooltip>
            调整单已发放(万元):
            <span class="account">{{ adjustIssuedMoney }}</span>
          </h3>
        </el-col>
        <el-col :span="5">
          <h3>
            在途(万元):
            <span class="account">{{ passageMoney }}</span>
          </h3>
        </el-col>
      </template>
    </el-row>
  </div>
</template>

<script>
import miopFlowCenter from "@/api/flowCenter";
import { getFlowCenterParams } from "@/helper";
export default {
  name: "sum-accumulation",
  props: {
    taskDetail: Object
  },
  data() {
    return {
      loading: false,
      businessType: "",
      businessTypeCode: "",
      params: {
        processInstanceParam: {
          tenantId: {
            value: ["ASSP"],
            queryType: "IN"
          }
        },
        formTableParam: []
      },
      totalAmount: 0, // 总金额
      issuedMoney: 0, // 已发放
      adjustIssuedMoney: 0, // 调整单已发放
      passageMoney: 0, // 在途
      ypTotalAmount: 0, // 样品总金额
      ypIssuedMoney: 0, // 样品已发放
      ypAdjustIssuedMoney: 0, // 调整单样品已发放
      ypPassageMoney: 0, // 样品在途
      zxTotalAmount: 0, // 装修总金额
      zxIssuedMoney: 0, // 装修已发放
      zxAdjustIssuedMoney: 0, // 调整单装修已发放
      zxPassageMoney: 0, // 装修在途
      businessYear: ""
    };
  },
  created() {
    this.businessYear = this.taskDetail.data.dyfo_ad_subsidy_assp_ba.business_year;
    this.businessType = this.taskDetail.data.dyfo_ad_subsidy_assp_ba.business_type;
    this.businessTypeCode = this.taskDetail.data.dyfo_ad_subsidy_assp_ba.business_type_code;
    if (this.businessTypeCode != "11") {
      this.getFlowInstListByEs();
    }
  },
  methods: {
    paramsChange(params) {
      if (this.businessTypeCode == "11") {
        this.getPageActiveListByEs(params);
      } else if (params.business_year != this.businessYear) {
        this.businessYear = params.business_year;
        this.getFlowInstListByEs();
      }
    },
    handleAmount(account) {
      account = this.numberFormat(account) / 10000;
      return account.toFixed(2);
    },
    handleOriginAmount(account) {
      account = this.numberFormat(account);
      return account.toFixed(2);
    },
    getPageActiveListByEs(originSearch) {
      this.totalAmount = 0;
      this.issuedMoney = 0;
      this.passageMoney = 0;
      let basicSearch = {
        business_type_code: originSearch.business_type_code,
        business_year: originSearch.business_year
      };
      let generalSearch = {
        ke_hu_belong_classify_type: this.taskDetail.data.dyfo_general_subsidy_ba
          .ke_hu_belong_classify_type
      };
      let generalBizSearch = {
        org_name: originSearch.org_name
      };
      let basic = getFlowCenterParams("dyfo_ad_subsidy_assp_ba", basicSearch);
      let general = getFlowCenterParams(
        "dyfo_general_subsidy_ba",
        generalSearch
      );
      let generalBiz = getFlowCenterParams(
        "dyfo_general_subsidy_apply_info_biz",
        generalBizSearch
      );
      this.params.processInstanceParam.status = {
        value: ["APPLYING", "REJECT", "END"],
        queryType: "IN"
      };
      this.params.formTableParam = [];
      this.params.formTableParam.push(basic);
      this.params.formTableParam.push(general);
      this.params.formTableParam.push(generalBiz);
      this.loading = true;
      miopFlowCenter
        .getInstanceMongoAgg(this.params)
        .then(res => {
          if (res.status && res.data.length > 0) {
            this.totalAmount = this.handleAmount(res.data[0].totalAmount);
            this.issuedMoney = this.handleAmount(res.data[0].issuedAmount);
            this.passageMoney = this.handleAmount(res.data[0].inTransitAmount);
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    getFlowInstListByEs() {
      this.totalAmount = 0;
      this.issuedMoney = 0;
      this.adjustIssuedMoney = 0;
      this.passageMoney = 0;
      this.ypTotalAmount = 0;
      this.ypIssuedMoney = 0;
      this.ypAdjustIssuedMoney = 0;
      this.ypPassageMoney = 0;
      this.zxTotalAmount = 0;
      this.zxIssuedMoney = 0;
      this.zxAdjustIssuedMoney = 0;
      this.zxPassageMoney = 0;
      let baSearchParams = {
        business_year: this.businessYear,
        belong_classify_type: this.taskDetail.data.dyfo_ad_subsidy_assp_ba
          .belong_classify_type,
        business_type_code: this.businessTypeCode
      };
      let basic = getFlowCenterParams(
        "dyfo_ad_subsidy_assp_ba",
        baSearchParams
      );
      this.params.formTableParam = [basic];
      this.params.processInstanceParam.status = {
        value: ["APPLYING", "REJECT", "END"],
        queryType: "IN"
      };
      this.loading = true;
      miopFlowCenter
        .getInstanceMongoAgg(this.params)
        .then(async res => {
          if (res.status && res.data.length > 0) {
            const adJustParams = JSON.parse(JSON.stringify(this.params));
            adJustParams.formTableParam[0].selectFieldList.forEach(item => {
              if (item.fieldName === "business_type_code") item.value = ["13"];
            });
            if (["4", "10", "12", "13"].includes(this.businessTypeCode)) {
              const adjustRes = await miopFlowCenter.getInstanceMongoAgg(
                adJustParams
              );
              this.adjustIssuedMoney = this.handleAmount(
                adjustRes.data[0].issuedAmount
              );
              this.totalAmount = this.handleAmount(res.data[0].totalAmount);
              this.issuedMoney = this.handleAmount(res.data[0].issuedAmount);
              this.passageMoney = this.handleAmount(
                res.data[0].inTransitAmount
              );
            } else if (this.businessTypeCode == "9") {
              let bpm = getFlowCenterParams("dyfo_subsidy_bpm_item", {
                materielName: "样品"
              });
              adJustParams.formTableParam.push(bpm);
              const ypAdjustRes = await miopFlowCenter.getInstanceMongoAgg(
                adJustParams
              );
              adJustParams.formTableParam[1].selectFieldList.forEach(item => {
                if (item.fieldName === "materielName") item.value = ["装修"];
              });
              const zxAdjustRes = await miopFlowCenter.getInstanceMongoAgg(
                adJustParams
              );
              // 样品
              this.ypAdjustIssuedMoney = this.handleAmount(
                ypAdjustRes.data[0].issuedAmount
              );
              this.ypTotalAmount = this.handleAmount(
                res.data[0].totalAmount + res.data[1].totalAmount
              );
              this.ypIssuedMoney = this.handleAmount(
                res.data[0].issuedAmount + res.data[1].issuedAmount
              );
              this.ypPassageMoney = this.handleAmount(
                res.data[0].inTransitAmount + res.data[1].inTransitAmount
              );
              // 装修
              this.zxAdjustIssuedMoney = this.handleAmount(
                zxAdjustRes.data[0].issuedAmount
              );
              this.zxTotalAmount = this.handleAmount(
                res.data[2].totalAmount + res.data[3].totalAmount
              );
              this.zxIssuedMoney = this.handleAmount(
                res.data[2].issuedAmount + res.data[3].issuedAmount
              );
              this.zxPassageMoney = this.handleAmount(
                res.data[2].inTransitAmount + res.data[3].inTransitAmount
              );
            }
          }
        })
        .finally(() => {
          this.loading = false;
        });
    },
    numberFormat(value) {
      return value ? Number(value) : 0;
    }
  }
};
</script>
<style lang="postcss" scoped>
.text {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  border-bottom: 1px solid #eee;
  font-size: 14px;
  margin-bottom: 10px;
  padding: 0.5em 1em;
}
.account {
  color: red;
  font-size: 20px;
  padding-left: 2px;
  font-weight: 500;
}
</style>
