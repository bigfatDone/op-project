<template>
  <div class="moreOperate">
    <van-action-sheet v-model="isShowAction" title="" :closeable="true">
      <div class="item" @click="handleClick('edit', true)" v-if="!isTarget">
        编辑客户信息
      </div>
      <div class="item" @click="handleClick('followRecord', true)">
        编辑跟进进度
      </div>
      <div
        :class="[
          'item',
          canOperate.canInitiateQualificationInfoCollection || 'is_disabled'
        ]"
      >
        <div
          class="item_left"
          @click="handleClick('INITIATE_QUALIFICATION_COLLECT')"
        >
          发起资质资料收集
        </div>
        <div class="item_right" @click="handleClick('COPY_QUALIFICATION_LINK')">
          复制链接
        </div>
      </div>
      <div
        :class="[
          'item',
          canOperate.canInitiateJoinInfoCollection || 'is_disabled'
        ]"
      >
        <div
          class="item_left"
          @click="handleClick('INITIATE_FRANCHISE_COLLECT')"
        >
          发起加盟资料收集
        </div>
        <div class="item_right" @click="handleClick('COPY_FRANCHISE_LINK')">
          复制链接
        </div>
      </div>
      <div class="item is_disabled">发起承诺书签订-需登录ASSP系统操作</div>
      <div
        :class="[
          'item',
          canOperate.canInitiateQualificationAudit || 'is_disabled'
        ]"
        @click="handleClick('canInitiateQualificationAudit')"
      >
        发起资质审批
      </div>
      <div
        :class="['item', canOperate.canInitiateJoinAudit || 'is_disabled']"
        @click="handleClick('canInitiateJoinAudit')"
      >
        发起加盟审批
      </div>
    </van-action-sheet>
  </div>
</template>

<script>
import { defineComponent, ref, computed } from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import investment from "@/api/investment.js";
import { useClipboard } from "@vueuse/core";
import { Toast } from "vant";
import { getToken } from "@/helper/url.js";
import useUserInfo from "@/hooks/useUserInfo";
import dayjs from "dayjs";
import { Base64 } from "js-base64";
import Permission from "@/mixins/permission.js";
export default defineComponent({
  props: ["isShow", "scopeRow", "isTarget"],
  setup(props, { emit }) {
    const router = useRouter();
    const route = useRoute();
    const { userName, userId } = useUserInfo();
    const { copy } = useClipboard();
    const canOperate = ref({});
    const isShowAction = computed({
      get: () => {
        if (props.isShow) getPermission();
        return props.isShow;
      },
      set: val => {
        emit("update:isShow", val);
      }
    });
    function handleClick(type, permission = false) {
      const initiateDt = dayjs().format("YYYY-MM-DD HH:mm:ss");
      let url;
      let alias = type;
      const token = getToken();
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
      }
      if (!permission && !canOperate.value[alias]) return;
      if (props.isTarget && type === "followRecord") {
        isShowAction.value = false;
        const element = document.getElementById("followRecord");
        element.scrollIntoView();
        return;
      }
      switch (type) {
        case "edit":
          router.push({
            name: "groupInvestmentEditInvestmentCustment",
            query: {
              id: props.scopeRow.id,
              type: "edit",
              title: "编辑意向客户"
            }
          });
          isShowAction.value = false;
          break;
        case "followRecord":
          router.push({
            name: "groupInvestmentEditInvestmentCustment",
            query: {
              id: props.scopeRow.id,
              type: "edit",
              activeName: "record",
              title: "编辑意向客户"
            }
          });
          isShowAction.value = false;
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
            Toast.success("复制链接成功");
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
            Toast.success("复制链接成功");
          });
          break;
        case "canInitiateJoinAudit":
        case "canInitiateQualificationAudit":
          toStart(type);
          isShowAction.value = false;
          break;
      }
    }
    async function sendMsg(type, url) {
      sendOperate(type, url, () => {
        Toast.success("发送短信成功");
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
    function toStart(type) {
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
    }
    async function getPermission() {
      const res = await investment.queryPermissionStatusById({
        potentialCustomerId: props.scopeRow.id
      });
      if (res.status) {
        canOperate.value = res.data;
      }
    }
    return {
      isShowAction,
      handleClick,
      canOperate
    };
  }
});
</script>

<style lang="scss" scoped>
.moreOperate {
  .item {
    height: 44px;
    line-height: 44px;
    padding: 0 15px;
    font-size: 15px;
    color: white;
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: rgb(253, 138, 44);
    &:not(:last-child) {
      border-bottom: 1px solid #f0f0f0;
    }
    &_left {
      width: 50%;
      text-align: center;
      border-right: 1px solid #f0f0f0;
    }
    &_right {
      width: 50%;
      text-align: center;
    }
  }
  .is_disabled {
    background-color: #d5d4d4;
    color: #4f4e4e;
  }
}
</style>
