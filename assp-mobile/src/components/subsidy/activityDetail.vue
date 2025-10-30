<template>
  <div style="width: 100%">
    <div class="tab-bar">
      <HeaderBar>
        <span slot="title">{{ $route.query.name }}</span>
      </HeaderBar>
    </div>
    <div class="list_content">
      <div class="form_content">
        <form v-if="html" data-vv-scope="custom-form" v-form>
          <online-form
            class="custom-form"
            :html="html"
            :data="activityInfo.data"
            :permission="permission"
            :isView="isView"
          />
        </form>
      </div>
      <div class="form_btn">
        <van-button v-if="html" color="#fd8a2c" block @click="toAgent"
          >开始填报</van-button
        >
      </div>
    </div>
  </div>
</template>

<script>
import Vue from "vue";
import { Button, Toast } from "vant";
Vue.use(Button);
Vue.use(Toast);
import OnlineForm from "@/components/flow/OnlineForm.vue";
import utils from "@/utils.js";
import flow from "@/api/flow.js";
import { getCurrentInstance } from "vue-demi";
import { ref, onMounted } from "@vue/composition-api";
import { useStore } from "@/hooks/useVueApi";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import { useActivityInfo } from "./composables/useActivityInfo";
import { useMarketInfo } from "./composables/useMarketInfo";
export default {
  name: "activityDetail",
  components: { OnlineForm },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const store = useStore();

    const html = ref(null);
    const permission = ref(null);
    const activityInfo = ref({});
    const isView = ref(true);
    const detailId = ref(route.query.detailId);
    const instId = ref(route.query.instId);
    const processKey = ref(route.query.processKey);

    const { getDetailData, getDcDetailData } = useActivityInfo();
    const { getMarketData } = useMarketInfo();

    async function toAgent() {
      sessionStorage.removeItem("flowQueryOb");
      await getMarketData(
        {
          detailId: detailId.value,
          instId: instId.value,
          processKey: processKey.value
        },
        activityInfo.value
      );
      let querys = [
        {
          property: "defKey",
          value: activityInfo.value.flowKey,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        },
        {
          property: "is_main_",
          value: "Y",
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        }
      ];
      let data = {
        pagination: {
          page: 1,
          pageSize: 100,
          total: 0
        },
        querys
      };
      flow.getFlowId(data).then(response => {
        if (response && response.rows && response.rows.length) {
          const flowId = response.rows[0].defId;
          const flowQueryOb = JSON.parse(
            Base64.decode(sessionStorage.getItem("flowQueryOb"))
          );
          if (!flowQueryOb.activityId) {
            Toast("获取不到活动id，请联系商场管理员");
            return;
          }
          const toPageName =
            route.query.formKey === "kfdd" ? "supervisor" : "marketsubsidy";
          router.push({
            path: "/work/agentStart/" + flowId + "/0",
            query: {
              subject: "填写申请信息",
              toPageName: toPageName
            }
          });
        } else {
          router.push({
            path: "/flowStart",
            query: {
              flowKey: activityInfo.value.flowKey
            }
          });
        }
      });
    }

    async function initData() {
      const vm = getCurrentInstance();
      const _me = vm.vnode.componentInstance;
      const id = utils.getUrlKey("detailId");
      const isDcrwtb = route.query.processKey === "dcrwtb";
      if (isDcrwtb) {
        // 督查任务填报 需要请求另外的接口 拿详情数据data
        activityInfo.value = await getDcDetailData({
          detailId: detailId.value,
          instId: instId.value
        });
      } else {
        activityInfo.value = await getDetailData({ detailId: detailId.value });
      }
      let handler = function() {
        let data = {
          formKey: route.query.formKey + "mobile",
          boAlias: route.query.boAlias,
          id: !isDcrwtb ? id : "" // 督查任务填报 需要请求另外的接口 拿详情数据data
        };
        store.dispatch("form/getTemplateForm", data).then(rep => {
          if (rep.result && rep.form) {
            if (rep.permission) {
              permission.value = rep.permission;
            }
            html.value = rep.form.formHtml;
            eval(rep.form.diyJs); //打开debugger
          } else {
            Toast("当前流程匹配不到表单，请联系管理员！");
          }
        });
      };
      handler();
    }

    onMounted(() => {
      initData();
    });
    return {
      html,
      activityInfo,
      permission,
      isView,
      toAgent
    };
  }
};
</script>

<style lang="scss" scoped>
.base-main {
  background-color: #e9eef3;
}

.list_content {
}

.form_content {
  height: calc(100vh - 90px);
  overflow: scroll;
}

.form-btn {
  /* height 54px; */
}

>>> .form-table {
  width: 100%;
  border-top: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;
}

>>> .form-table > thead > tr > th,
>>> .form-table > tbody > tr > th {
  text-align: right;
  color: #666;
  font-weight: normal;
}

>>> .form-table > tbody > tr > th.group-th {
  text-align: left;
  background: #f9f9f9;
  font-weight: bold;
}

>>> .form-table > thead > tr.sub-table-header > th {
  text-align: center;
  background: #fafafa;
}

>>> .form-table > tbody > tr > th > span,
>>> .form-table > thead > tr > th > span {
  color: #f00;
}

>>> .form-table > tbody > tr > th,
>>> .form-table > tbody > tr > td,
>>> .form-table > tfoot > tr > td,
>>> .form-table > thead > tr > th {
  border-right: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
  padding: 10px;
  min-width: 0;
  box-sizing: border-box;
  text-overflow: ellipsis;
  vertical-align: middle;
  position: relative;
}

>>> .form-table > tfoot > tr > td {
  padding: 5px 10px;
}

>>> .form-table-noBorder {
  border-top: 0px solid #ebeef5;
  border-left: 0px solid #ebeef5;
}

>>> .form-table-noBorder > tbody > tr > th,
>>> .form-table-noBorder > tbody > tr > td,
>>> .form-table-noBorder > tfoot > tr > td,
>>> .form-table-noBorder > thead > tr > th {
  border-right: 0px solid #ebeef5;
  border-bottom: 0px solid #ebeef5;
}

.form-container {
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 10px;
}

.form-container > span {
  border-left: 3px solid var(--primary-color);
  font-weight: bold;
  font-size: 14px;
  padding-left: 10px;
  color: #666;
}

.form-content {
  padding: 11px 0;
}

>>> div[aria-invalid="true"] + small,
>>> small.error-message {
  display: block;
  margin-top: 8px;
  color: #f56c6c;
  font-size: 12px;
  font-weight: bold;
  line-height: 1;
}
</style>
