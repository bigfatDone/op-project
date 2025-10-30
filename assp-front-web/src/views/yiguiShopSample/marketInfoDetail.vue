<template>
  <div class="marketInfo-detail" v-loading="loading">
    <div class="header">
      <el-button @click="$router.back()" size="mini">返回</el-button>
      <div class="title">{{ title }}</div>
    </div>
    <el-form
      ref="marketForm"
      :model="marketInfo"
      label-width="150px"
      :rules="rules"
    >
      <el-collapse v-model="activeName">
        <el-collapse-item title="商场基本信息" name="marketBaseInfo">
          <div class="content-wrapper">
            <el-form-item label="商场简称" class="item">{{
              marketInfo.orgSimpleName
            }}</el-form-item>
            <el-form-item label="商场名称" class="item">{{
              marketInfo.orgName
            }}</el-form-item>
            <el-form-item label="组织编码" class="item">{{
              marketInfo.orgNo
            }}</el-form-item>
            <el-form-item label="市场级别" class="item">{{
              marketInfo.marketRankName
            }}</el-form-item>
            <el-form-item label="线别" class="item">{{
              marketInfo.lineName
            }}</el-form-item>
            <el-form-item label="所属经销部" class="item">{{
              marketInfo.salesName
            }}</el-form-item>
            <el-form-item label="所属部门" class="item">{{
              marketInfo.belongDepartmentName
            }}</el-form-item>
            <el-form-item label="片区" class="item">
              <span v-if="disabled || isMtds">{{
                marketInfo.lineLevelRange
              }}</span>
              <el-select
                filterable
                clearable
                v-model="marketInfo.lineLevelRange"
                placeholder="请选择"
                v-else
              >
                <el-option label="" value=""></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="经销商类型" class="item">{{
              marketInfo.orgAgentTypeName
            }}</el-form-item>
            <el-form-item
              label="经销商类型（衣柜）"
              class="item"
              prop="belongSalesType"
            >
              <span v-if="disabled || isMtds">{{
                marketInfo.belongSalesType
              }}</span>
              <el-select
                v-model="marketInfo.belongSalesType"
                placeholder="请选择"
                v-else
              >
                <el-option
                  label="衣柜独立经销商"
                  value="衣柜独立经销商"
                ></el-option>
                <el-option
                  label="橱衣综合经销商"
                  value="橱衣综合经销商"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="综合类型" class="item">
              <span v-if="disabled || isMtds">{{
                marketInfo.compositeType
              }}</span>
              <el-select
                clearable
                v-model="marketInfo.compositeType"
                placeholder="请选择"
                v-else
              >
                <el-option label="1" value="1"></el-option>
                <el-option label="2" value="2"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="商场状态" class="item">{{
              marketInfo.orgStatusName
            }}</el-form-item>
            <el-form-item
              v-if="
                marketInfo.orgStatusName && marketInfo.orgStatusName === '淘汰'
              "
              class="item"
              label="商场淘汰时间"
              prop="orgForbiddenTime"
            >
              <span v-if="disabled">
                {{ marketInfo.orgForbiddenTime | dateformat("yyyy-MM-dd") }}
              </span>
              <el-date-picker
                v-else
                v-model="marketInfo.orgForbiddenTime"
                type="datetime"
                placeholder="选择日期时间"
              >
              </el-date-picker>
            </el-form-item>
            <el-form-item label="加盟时间" class="item">{{
              marketInfo.orgJoinDate | dateformat("yyyy-MM-dd")
            }}</el-form-item>
            <el-form-item label="加盟类型" class="item">{{
              marketInfo.orgJoinTypeName
            }}</el-form-item>
            <el-form-item label="K3编码" class="item">{{
              marketInfo.k3Code
            }}</el-form-item>
            <el-form-item label="法人姓名" class="item">{{
              marketInfo.legalName
            }}</el-form-item>
            <el-form-item label="法人手机号" class="item">{{
              marketInfo.legalMobile
            }}</el-form-item>
            <el-form-item label="法人身份证号" class="item">{{
              marketInfo.legalIdcard
            }}</el-form-item>
            <el-form-item label="商场负责人" class="item">{{
              marketInfo.orgContractName
            }}</el-form-item>
            <el-form-item label="商场联系电话" class="item">{{
              marketInfo.orgContractMobile
            }}</el-form-item>
            <el-form-item label="商场管理员" class="item">{{
              marketInfo.orgManagerName
            }}</el-form-item>
          </div>
        </el-collapse-item>
        <el-collapse-item title="经销商经营信息" name="marketManageInfo">
          <div class="content-wrapper">
            <el-form-item label="法人姓名" class="item">
              {{ marketInfo.legalName }}
            </el-form-item>
            <el-form-item label="法人手机号" class="item">
              {{ marketInfo.legalMobile }}
            </el-form-item>
            <el-form-item label="法人身份证号" class="item">
              {{ marketInfo.legalIdcard }}
            </el-form-item>
            <el-form-item label="主体类型" class="item">
              <ht-select
                clearable
                v-model="marketInfo.mainBodyType"
                :options="[
                  {
                    value: '个体',
                    key: '1'
                  },
                  {
                    value: '企业',
                    key: '2'
                  }
                ]"
                :permission="disabled ? 'r' : 'w'"
              ></ht-select>
            </el-form-item>
            <el-form-item
              label="注册号/统一社会信用代码"
              class="item"
              prop="uscc"
            >
              <span v-if="disabled">{{ marketInfo.uscc }}</span>
              <el-input v-else v-model="marketInfo.uscc"></el-input>
            </el-form-item>
            <el-form-item label="商户名称" class="item" prop="merchantName">
              <span v-if="disabled">{{ marketInfo.merchantName }}</span>
              <el-input v-else v-model="marketInfo.merchantName"></el-input>
            </el-form-item>
            <el-form-item
              label="商户法定代表人"
              class="item"
              prop="merchantRepresentativeName"
            >
              <span v-if="disabled">{{
                marketInfo.merchantRepresentativeName
              }}</span>
              <el-input
                v-else
                v-model="marketInfo.merchantRepresentativeName"
              ></el-input>
            </el-form-item>
            <el-form-item label="法人身份证附件" style="width: 100%;">
              <div v-if="!disabled">最多10个附件，每个最多30m</div>
              <op-file-upload
                v-model="marketInfo.legalIdCardAttachments"
                size="mini"
                business-type="Public"
                :isUpload="!disabled"
                sysPlatForm="ASSP"
                businessType="Public"
                :maxSize="30"
                :maxLength="10"
              ></op-file-upload>
            </el-form-item>
            <el-form-item label="营业执照附件" style="width: 100%;">
              <div v-if="!disabled">最多10个附件，每个最多30m</div>
              <op-file-upload
                :isUpload="!disabled"
                v-model="marketInfo.businessLicenseAttachments"
                size="mini"
                business-type="Public"
                :maxSize="30"
                sysPlatForm="ASSP"
                businessType="Public"
                :maxLength="10"
              ></op-file-upload>
            </el-form-item>
            <el-form-item label="税务登记证附件" style="width: 100%;">
              <div v-if="!disabled">最多10个附件，每个最多30m</div>
              <op-file-upload
                :isUpload="!disabled"
                v-model="marketInfo.taxRegistrationCertificateAttachments"
                size="mini"
                sysPlatForm="ASSP"
                businessType="Public"
                :maxSize="30"
                business-type="Public"
                :maxLength="10"
              ></op-file-upload>
            </el-form-item>
          </div>
        </el-collapse-item>
        <el-collapse-item
          title="经销商汇款账号"
          name="marketK3Info"
          v-if="!isMtds"
        >
          <div class="content-wrapper">
            <el-form-item label="k3编码" class="item">
              {{ marketInfo.k3Code }}
            </el-form-item>
            <el-form-item label="k3客户名称">
              {{ marketInfo.k3Name }}
            </el-form-item>
          </div>

          <div class="k3-table">
            <op-table :data="k3TableData" :max-height="200">
              <op-column
                v-for="column in k3TableHeader"
                :key="column.key"
                :type="column.type"
                :width="column.width"
                :label="column.name"
                :prop="column.key"
              ></op-column>
            </op-table>
          </div>
        </el-collapse-item>
      </el-collapse>
    </el-form>
    <div class="btn-area" v-if="!disabled">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="updateMarketDetail">保存</el-button>
    </div>
  </div>
</template>
<script>
import { defineComponent, ref, computed } from "vue-demi";
import marketInfoRules from "@/views/yiguiShopSample/rules/marketInfo";
import { Message } from "element-ui";
import { omit } from "lodash";
import useSystemType from "@/views/yiguiShopSample/hooks/useSystemType";

import { useRouter } from "@/hooks/useVueApi.js";

import yiguiShopSample from "@/api/yiguiShopSample";

export default defineComponent({
  name: "marketInfo-detail",
  props: {
    orgId: String,
    type: String
  },
  setup(props) {
    const loading = ref(false);
    const marketInfo = ref({});
    const title = ref("");
    const editabled = ref(false);
    const { isMtds } = useSystemType();
    const disabled = computed(() => {
      return props.type === "view";
    });

    const router = useRouter();

    const activeName = ref([
      "marketBaseInfo",
      "marketManageInfo",
      "marketK3Info"
    ]);
    const marketForm = ref(null);

    const k3TableData = ref([]);
    const k3TableHeader = [
      { name: "K3分配组织", key: "k3OrgName", width: 180 },
      { name: "开户银行", key: "bankName" },
      { name: "银行账号", key: "bankAccount" },
      { name: "账号名称", key: "accountName" }
    ];

    const rules = computed(() => {
      if (disabled.value) {
        return {};
      }
      if (isMtds.value) {
        return omit(marketInfoRules, ["orgForbiddenTime", "belongSalesType"]);
      }
      if (
        marketInfo.value.orgStatusName &&
        marketInfo.value.orgStatusName === "淘汰"
      ) {
        return marketInfoRules;
      } else {
        return omit(marketInfoRules, ["orgForbiddenTime"]);
      }
    });

    const getMarketDetail = () => {
      loading.value = true;
      yiguiShopSample
        .getMarketManageRightDetail({
          id: props.orgId
        })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            const resData = res.data.data;
            try {
              resData.legalIdCardAttachments = resData.legalIdCardAttachments
                ? JSON.parse(resData.legalIdCardAttachments)
                : [];
              resData.businessLicenseAttachments = resData.businessLicenseAttachments
                ? JSON.parse(resData.businessLicenseAttachments)
                : [];
              resData.taxRegistrationCertificateAttachments = resData.taxRegistrationCertificateAttachments
                ? JSON.parse(resData.taxRegistrationCertificateAttachments)
                : [];
            } catch (error) {
              resData.legalIdCardAttachments = [];
              resData.businessLicenseAttachments = [];
              resData.taxRegistrationCertificateAttachments = [];
            }

            resData.mainBodyType = (resData.mainBodyType || "").toString();
            marketInfo.value = resData;
            title.value = `${resData.belongMarketClassifyName}-${resData.orgNo}【${resData.orgName}】`;
            k3TableData.value = resData.k3SubAccountCOList;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };

    const updateMarketDetail = () => {
      marketForm.value.validate(valid => {
        if (valid) {
          loading.value = true;
          const params = JSON.parse(JSON.stringify(marketInfo.value));
          params.legalIdCardAttachments = JSON.stringify(
            params.legalIdCardAttachments
          );
          params.businessLicenseAttachments = JSON.stringify(
            params.businessLicenseAttachments
          );
          params.taxRegistrationCertificateAttachments = JSON.stringify(
            params.taxRegistrationCertificateAttachments
          );
          params.mainBodyType = Number(params.mainBodyType);
          yiguiShopSample
            .updateMarketManageRightDetail(params)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                Message.success(res.data.message);
                handleClose();
              }
            })
            .finally(() => {
              loading.value = false;
            });
        }
      });
    };

    const handleClose = () => {
      router.back();
    };

    getMarketDetail();
    return {
      loading,
      rules,
      marketInfo,
      title,
      disabled,
      isMtds,
      editabled,

      activeName,
      marketForm,

      k3TableData,
      k3TableHeader,

      updateMarketDetail,
      handleClose
    };
  }
});
</script>
<style lang="scss" scoped>
@import "@/assets/css/el-form.scss";
.marketInfo-detail {
  .content-wrapper {
    display: flex;
    flex-wrap: wrap;
    .item {
      width: 32%;
    }
  }
  .header {
    display: flex;
    background-color: #efefef;
    flex-wrap: nowrap;
    justify-content: center;
    padding: 14px 10px;
    .title {
      flex: 1;
      font-size: 16px;
      text-align: center;
    }
  }
  .btn-area {
    margin-top: 14px;
    margin-bottom: 40px;
  }
  .k3-table {
    margin: 0 40px;
  }
}
</style>
