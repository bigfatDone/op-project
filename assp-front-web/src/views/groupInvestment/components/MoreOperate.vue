<template>
  <el-dropdown
    ref="elDropdown"
    trigger="click"
    size="small"
    placement="left-start"
    v-loading="loading"
    @visible-change="visibleChange"
    v-if="hasPermission('intentionCustomerManage_edit')"
  >
    <el-button
      size="mini"
      :type="hideEdit ? 'primary' : 'text'"
      @click="handleOperate()"
      >编辑更多</el-button
    >
    <el-dropdown-menu slot="dropdown">
      <template>
        <div
          class="dropdown"
          @click="handleCommand('edit', true)"
          v-if="hasPermission('intentionCustomerManage_edit_info') && !hideEdit"
        >
          编辑客户信息
        </div>
        <div
          class="dropdown"
          @click="handleCommand('record', true)"
          v-if="
            hasPermission('intentionCustomerManage_edit_record') && !hideEdit
          "
        >
          编辑跟进进度
        </div>
      </template>
      <div
        :class="[
          'dropdown',
          'no-pointer',
          getCanOperate('canInitiateQualificationInfoCollection') ||
            'isDiasbled'
        ]"
      >
        <span
          class="pointer"
          v-if="hasPermission('intentionCustomerManage_qualify')"
          @click="handleCommand('INITIATE_QUALIFICATION_COLLECT')"
          >发起资质资料收集</span
        ><span
          class="pointer copy"
          v-if="hasPermission('intentionCustomerManage_qualify_copy')"
          @click="handleCommand('COPY_QUALIFICATION_LINK')"
          >复制链接</span
        >
      </div>
      <div
        :class="[
          'dropdown',
          'no-pointer',
          getCanOperate('canInitiateJoinInfoCollection') || 'isDiasbled'
        ]"
      >
        <span
          class="pointer"
          @click="handleCommand('INITIATE_FRANCHISE_COLLECT')"
          v-if="hasPermission('intentionCustomerManage_join')"
          >发起加盟资料收集</span
        ><span
          class="pointer copy"
          @click="handleCommand('COPY_FRANCHISE_LINK')"
          v-if="hasPermission('intentionCustomerManage_join_copy')"
          >复制链接</span
        >
      </div>
      <div :class="['dropdown']" @click="handleCommand('INITIATE_EXPENSES')">
        发起费用
      </div>
      <div
        :class="[
          'dropdown',
          getCanOperate('canInitiateCommitmentSigning') || 'isDiasbled'
        ]"
        v-if="hasPermission('intentionCustomerManage_promise')"
        @click="handleCommand('INITIATE_COMMITMENT_SIGN')"
      >
        发起加盟类协议签订
      </div>
      <div
        :class="[
          'dropdown',
          getCanOperate('canInitiateCommitmentSigning') || 'isDiasbled'
        ]"
        v-if="hasPermission('intentionCustomerManage_transfer')"
        @click="handleCommand('INITIATE_TRANSFER_SIGN')"
      >
        发起转让类协议签订
      </div>
      <div
        :class="[
          'dropdown',
          getCanOperate('canInitiateQualificationAudit') || 'isDiasbled'
        ]"
        v-if="hasPermission('intentionCustomerManage_qualify_approve')"
        @click="handleCommand('canInitiateQualificationAudit')"
      >
        发起资质审批
      </div>
      <div
        :class="[
          'dropdown',
          getCanOperate('canInitiateJoinAudit') || 'isDiasbled'
        ]"
        v-if="hasPermission('intentionCustomerManage_join_approve')"
        @click="handleCommand('canInitiateJoinAudit')"
      >
        发起加盟审批
      </div>
    </el-dropdown-menu>
    <DeliverPromise ref="deliverPromise"></DeliverPromise>
    <InitiateFeeDialog
      ref="initiateFeeDialog"
      :scopeRow="scopeRow"
    ></InitiateFeeDialog>
  </el-dropdown>
</template>
<script>
import { operateItemList } from "../constract/dic";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox } from "element-ui";
import { useClipboard } from "@vueuse/core";
import { getOauth2AccessToken } from "@/helper/query";
import useUserInfo from "@/hooks/useUserInfo";
import { Base64 } from "js-base64";

import { defineComponent, ref, onMounted, watch } from "vue-demi";
import investment from "@/api/investment";
import moment from "moment"; //日期格式化插件
import Permission from "@/mixins/permission.js";
import DeliverPromise from "@/views/electronicSignature/components/deliverPromise";
import InitiateFeeDialog from "./InitiateFeeDialog.vue";

export default defineComponent({
  name: "MoreOperate",
  mixins: [Permission],
  components: {
    InitiateFeeDialog,
    DeliverPromise
  },
  props: {
    scopeRow: {
      type: Object,
      default: () => ({})
    },
    hideEdit: {
      type: Boolean,
      default: () => false
    }
  },
  setup(props, { emit }) {
    const router = useRouter();
    const route = useRoute();
    const { copy } = useClipboard();
    const { userId, userName } = useUserInfo();
    const loading = ref(false);
    const idPeeks = ref([]);
    const deliverPromise = ref(null);
    const initiateFeeDialog = ref(null);
    const elDropdown = ref(null);
    function visibleChange(value) {
      if (value && props.hideEdit) {
        handleOperate();
      }
    }
    function handleOperate() {
      loading.value = true; //开始
      investment
        .queryPermissionStatusById({ potentialCustomerId: props.scopeRow.id })
        .then(res => {
          if (res.status) {
            props.scopeRow.canOperate = res.data;
            idPeeks.value.push({
              id: props.scopeRow.id,
              canOperate: res.data
            });
          }
        })
        .finally(() => {
          loading.value = false; // 结束
        });
    }
    function getCanOperate(type) {
      let item = idPeeks.value.find(item => item.id == props.scopeRow.id);
      if (type && item) {
        return item.canOperate[type];
      }
      return false;
    }
    function handleCommand(type, permission = false) {
      if (type === "INITIATE_EXPENSES") {
        initiateFeeDialog.value.openDialog();
        elDropdown.value.hide();
        return;
      }
      const initiateDt = moment().format("YYYY-MM-DD HH:mm:ss");
      let url, belongMarketClassify;
      let alias = type;
      const token = getOauth2AccessToken();
      if (
        ["INITIATE_QUALIFICATION_COLLECT", "COPY_QUALIFICATION_LINK"].includes(
          type
        )
      ) {
        alias = "canInitiateQualificationInfoCollection";
      } else if (
        ["INITIATE_FRANCHISE_COLLECT", "COPY_FRANCHISE_LINK"].includes(type)
      ) {
        alias = "canInitiateJoinInfoCollection";
      } else if (
        ["INITIATE_COMMITMENT_SIGN", "INITIATE_TRANSFER_SIGN"].includes(type)
      ) {
        alias = "canInitiateCommitmentSigning";
      }
      const peek = operateItemList.find(item => {
        return item.value === type;
      });
      if (!permission && !getCanOperate(alias)) return;
      switch (type) {
        case "edit":
          router.push({
            name: "groupInvestmentEditInvestmentCustomer",
            query: {
              type: "edit",
              activeName: type,
              id: props.scopeRow.id,
              isQualify: !getCanOperate(
                "canInitiateQualificationInfoCollection"
              ),
              isJoin: !getCanOperate("canInitiateJoinInfoCollection")
            }
          });
          elDropdown.value.hide();
          break;
        case "record":
          router.push({
            name: "groupInvestmentEditInvestmentCustomer",
            query: {
              type: "edit",
              activeName: type,
              id: props.scopeRow.id,
              isQualify: !getCanOperate(
                "canInitiateQualificationInfoCollection"
              ),
              isJoin: !getCanOperate("canInitiateJoinInfoCollection")
            }
          });
          elDropdown.value.hide();
          break;
        case "INITIATE_QUALIFICATION_COLLECT":
          url = `${
            process.env.VUE_APP_ASSP_MOBILE
          }/groupInvestment/fiiloutCredential?id=${
            props.scopeRow.id
          }&initiateDt=${encodeURIComponent(
            initiateDt
          )}&userName=${encodeURIComponent(userName.value)}&userId=${
            userId.value
          }`;
          sendMsg(type, url);
          break;
        case "INITIATE_FRANCHISE_COLLECT":
          url = `${
            process.env.VUE_APP_ASSP_MOBILE
          }/groupInvestment/fiiloutJoinMaterials?id=${
            props.scopeRow.id
          }&initiateDt=${encodeURIComponent(
            initiateDt
          )}&userName=${encodeURIComponent(userName.value)}&userId=${
            userId.value
          }`;
          sendMsg(type, url);
          break;
        case "COPY_QUALIFICATION_LINK":
          url = `${
            process.env.VUE_APP_ASSP_MOBILE
          }/groupInvestment/fiiloutCredential?id=${
            props.scopeRow.id
          }&initiateDt=${encodeURIComponent(
            initiateDt
          )}&userName=${encodeURIComponent(userName.value)}&userId=${
            userId.value
          }`;
          sendOperate(type, url, dataUrl => {
            copy(dataUrl);
            Message.success("复制链接成功");
          });
          break;
        case "COPY_FRANCHISE_LINK":
          url = `${
            process.env.VUE_APP_ASSP_MOBILE
          }/groupInvestment/fiiloutJoinMaterials?id=${
            props.scopeRow.id
          }&initiateDt=${encodeURIComponent(
            initiateDt
          )}&userName=${encodeURIComponent(userName.value)}&userId=${
            userId.value
          }`;
          sendOperate(type, url, dataUrl => {
            copy(dataUrl);
            Message.success("复制链接成功");
          });
          break;
        case "INITIATE_COMMITMENT_SIGN":
        case "INITIATE_TRANSFER_SIGN":
          belongMarketClassify = props.scopeRow.belongMarketClassify;
          if (
            props.scopeRow.regionInfo &&
            props.scopeRow.regionInfo.belongMarketClassify
          )
            belongMarketClassify =
              props.scopeRow.regionInfo.belongMarketClassify;
          elDropdown.value.hide();
          deliverPromise.value.openDialog(
            {
              ...props.scopeRow,
              belongMarketClassify
            },
            peek
          );
          break;
        case "canInitiateJoinAudit":
        case "canInitiateQualificationAudit":
          toStart(type);
          elDropdown.value.hide();
          break;
      }
    }
    async function sendMsg(type, url) {
      sendOperate(type, url, () => {
        Message.success("发送短信成功");
      });
    }
    async function sendOperate(type, url, callback) {
      const res = await investment.potentialCustomerShareLink({
        potentialCustomerId: props.scopeRow.id,
        shareType: type,
        timeoutDays: 1,
        customerMobile: props.scopeRow.customerMobile,
        url
      });
      if (res.status) {
        callback(res.data);
      }
    }
    const toStart = async type => {
      if (
        await getValueChecked(
          type == "canInitiateJoinAudit" ? "JOIN_PROCESS" : "COLLECT_PROCESS"
        )
      ) {
        router.push({
          name: "groupInvestmentEditInvestmentCustomer",
          query: {
            type: "edit",
            activeName: "edit",
            startCheckedType: type,
            id: props.scopeRow.id,
            isQualify: !getCanOperate("canInitiateQualificationInfoCollection"),
            isJoin: !getCanOperate("canInitiateJoinInfoCollection"),
            math: Math.random()
          }
        });
        return;
      }
      let queryOb = {};
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      queryOb["user"] = user;
      queryOb["row"] = props.scopeRow;
      sessionStorage.setItem(
        "flowQueryOb",
        Base64.encode(JSON.stringify(queryOb))
      );
      router.push({
        name: "flowStart",
        query: {
          flowKey: type == "canInitiateJoinAudit" ? "ZSJMSHLC" : "ZSZZSHLC",
          type: "investment"
        }
      });
    };
    async function getValueChecked(type) {
      let status = false;
      const detailRes = await investment.intendedCustomerDetail({
        id: props.scopeRow.id
      });
      if (detailRes.status) {
        const paramsData = {
          pageNo: 1,
          pageSize: 10,
          belongMarketClassify: detailRes.data.regionInfo.belongMarketClassify
        };
        const res = await investment.pageFindByCriteria(paramsData);
        if (res.status && res.data.records.length) {
          let permissionMap = {};
          let permissionConfig = JSON.parse(res.data.records[0].confJson);
          permissionConfig.forEach(item => {
            permissionMap[item.key] = item;
          });
          Object.keys(detailRes.data).forEach(item => {
            if (permissionMap[item]) {
              if (
                permissionMap[item].required === true &&
                permissionMap[item][type] === "w" &&
                isNull(detailRes.data[item])
              ) {
                status = true;
              }
            } else if (
              item === "potentialStoreLayoutList" &&
              detailRes.data.potentialStoreLayoutList &&
              detailRes.data.potentialStoreLayoutList.length
            ) {
              detailRes.data.potentialStoreLayoutList.forEach(subItem => {
                Object.keys(subItem).forEach(subItemKey => {
                  let alias = `potentialStoreLayoutList.${subItemKey}`;
                  if (permissionMap[alias]) {
                    if (
                      permissionMap[alias].required === true &&
                      permissionMap[alias][type] === "w" &&
                      isNull(subItem[subItemKey])
                    ) {
                      status = true;
                    }
                  }
                });
              });
            } else if (
              item === "potentialAdvertisingList" &&
              detailRes.data.potentialAdvertisingList &&
              detailRes.data.potentialAdvertisingList.length
            ) {
              detailRes.data.potentialAdvertisingList.forEach(subItem => {
                Object.keys(subItem).forEach(subItemKey => {
                  let alias = `potentialAdvertisingList.${subItemKey}`;
                  if (permissionMap[alias]) {
                    if (
                      permissionMap[alias].required === true &&
                      permissionMap[alias][type] === "w" &&
                      isNull(subItem[subItemKey])
                    ) {
                      status = true;
                    }
                  }
                });
              });
            }
          });
        }
      }
      return status;
    }
    function isNull(value) {
      return (
        value === null || value === "" || value === undefined || value === "[]"
      );
    }
    return {
      idPeeks,
      loading,
      deliverPromise,
      initiateFeeDialog,
      elDropdown,
      toStart,
      handleCommand,
      visibleChange,
      handleOperate,
      getCanOperate
    };
  }
});
</script>
<style lang="scss" scoped>
.dropdown {
  line-height: 27px;
  padding: 0 15px;
  font-size: 13px;
  color: rgb(96, 98, 102);
  cursor: pointer;
  outline: none;
  text-align: center;
  &:hover {
    background-color: #fef3e8;
    color: #f39d47;
  }
  .copy {
    margin-left: 15px;
  }
}
.pointer {
  cursor: pointer;
}
.no-pointer {
  cursor: none;
}
.isDiasbled {
  color: #ccc !important;
}
</style>
