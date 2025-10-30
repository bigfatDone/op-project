<template>
  <div v-loading="loading">
    <HeaderBar class="fixedWidth">
      <span slot="title">所属事业部</span>
    </HeaderBar>
    <div class="classifyList">
      <h3>请选择所属事业部</h3>
      <el-button-group>
        <el-button 
          class="classifyItem" 
          :type="applyInfo.classify == item.value ? 'primary' : 'default'" 
          v-for="item in classifyList" 
          :key="item.value" 
          @click="applyInfo.classify = item.value; applyInfo.classifyName = item.label">
          {{ item.label }}
        </el-button>
      </el-button-group>
    </div>
    <div class="applyBtn">
      <el-button 
        :disabled="!applyInfo.classify" 
        type="primary" 
        @click="toApply">确定发起</el-button>
    </div>
  </div>
</template>

<script>
import { defineComponent, ref, onMounted, getCurrentInstance } from "vue-demi";
import useUserInfo from "@/hooks/useUserInfo";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import flowCenter from "@/api/flowCenter";
import { Toast } from "vant";
export default defineComponent({
  name: "businessApplyManage",
  setup() {
    const router = useRouter();
    const route = useRoute();
    const loading = ref(false);
    const vm = getCurrentInstance();
    const marketClassify = ref([]);
    const { allBelongClassify, hasAuthority, orgId, isOppein, currentUserInfo, orgNo } = useUserInfo();
    const fixedClassify = ref([
      'OP-YG0', 
      'OP-CG0', 
      'OP-DJG1',
      'OP-JPDQ0', 
      'OP-MM0', 
      'OB-OBL1',
      'OP-GC0', 
      'OP-JSMC0', 
      'OP-GF1', 
      'OP-BNS0', 
      'OP-DG0', 
      'OP-OW0', 
      'OP-YC0', 
      'OP-ZNJJ0', 
      'OP-RZ0', 
      'OP-GD0']);
    const classifyList = ref([]);
    const applyInfo = ref({
      classify: '',
      classifyName: '',
    });
    const flowType = route.query.type || 'TCLC';
    function getClassifyList() {
      if (hasAuthority('asspAdmin')) {
        classifyList.value = fixedClassify.value
          .map(classifyValue => marketClassify.value.find(item => item.value === classifyValue))
          .filter(item => item !== undefined);
      } else {
        const _allBelongClassify = allBelongClassify.value;
        classifyList.value = fixedClassify.value
          .filter(classifyValue => _allBelongClassify.includes(classifyValue))
          .map(classifyValue => marketClassify.value.find(item => item.value === classifyValue))
          .filter(item => item !== undefined);
      }
    }
    const getFlowKey = (classifyObj) => {
      const orgBelongMarketClassify = classifyObj.classify.replace(
        /-/g,
        "_"
      );
      let flowKey = `${orgBelongMarketClassify}_TCLC_${
        isOppein.value ? "JT" : "SC"
      }`;
      if (flowType === "XDLC") {
        flowKey = "YLXDSCSQLC";
      } else if (flowType === "BGLC") {
        flowKey = "JXSXSXBGSQLC";
      }
      return flowKey;
    };
    const getManageAreaList = async (classifyObj) => {
      return new Promise((resolve, reject) => {
        vm.proxy.$http.post(`${window.apiageway}/ucenterapi/internal/marketManageRightExpand/page`, {
          forbiddenStatusList: [0, 1],
          orgBelongMarketClassify: classifyObj.classify,
          orgNo: orgNo.value,
        }).then(res => {
          if (res.status) {
            resolve(res.data.data.records);
          } else {
            reject(res.data);
          }
        }).catch(err => {
          reject(err);
        });
      });
    };
    const testRight = async (classifyObj, flowKey) => {
      loading.value = true;
      const response = await flowCenter.getPumaFlowDef(flowKey);
      if (!response.status || !response.data || !response.data.total) {
        loading.value = false;
        Toast(
          `该事业部属于${applyInfo.value.classifyName}，暂不支持退出`
        );
        return false;
      }
      let modelKey = getFlowKey(classifyObj);
      let params = {}
      if (flowKey.includes('TCLC')) {
        const manageAreaList = await getManageAreaList(classifyObj);
        const orgMarketManageRightCodeList = manageAreaList.map(item => item.orgMarketManageRightCode);
        params = {
          rolePlatformType: "ASSP",
          processInstanceParam: {
            status: { value: ["APPLYING", "REJECT"], queryType: "IN" },
            modelKey: { value: ['_TCLC_'], queryType: "LIKE" }
          },
          formTableParam: [
            {
              formTableName: "dyfo_market_info_base",
              selectFieldList: [
                {
                  fieldName: "rights_code",
                  value: orgMarketManageRightCodeList,
                  queryType: "IN"
                }
              ]
            }
          ],
          pageSize: 1,
          pageNo: 1
        };
      } else if (flowKey.includes('JXSXSXBGSQLC')) {
        params = {
          rolePlatformType: "ASSP",
          processInstanceParam: {
            status: { value: ["APPLYING", "REJECT"], queryType: "IN" },
            modelKey: { value: [modelKey], queryType: "LIKE" }
          },
          formTableParam: [
            {
              formTableName: "dyfo_market_info_base",
              selectFieldList: [
                {
                  fieldName: "mall_organization_code",
                  value: [orgNo.value],
                  queryType: "IN"
                }
              ]
            }
          ],
          pageSize: 1,
          pageNo: 1
        };
      }
      const res = await flowCenter.getFlowInstListByEs(params);
      loading.value = false;
      if (res.status) {
        if (res.data.records.length) {
          Toast("已有在途的流程，不可再发起！");
          return false;
        }
        return true;
      }
    };
    const getOrgInfo = async () => {
      return new Promise((resolve, reject) => {
        let url =
        "${ucenterapi}/internal/org/getOrgBrandListByOrgId?orgId=" +
        orgId.value +
        "&orgBelongMarketClassify=" +
        applyInfo.value.classify;
        vm.proxy.$http.get(url).then(res => {
          const allOrgInfo = res.data.data || [];
          const orgInfo = allOrgInfo.filter(item => item.orgForbiddenStatus == 0);
          resolve(orgInfo);
        })
        .catch(err => {
          reject(err);
        });
      });
    };
    async function toApply() {
      let flowKey = getFlowKey(applyInfo.value);
      if (flowKey.includes('JXSXSXBGSQLC')) {
        flowKey = isOppein.value ? "JXSXSXBGSQLC_JT" : "JXSXSXBGSQLC_SC";
      }
      if (!(await testRight(applyInfo.value, flowKey))) return;
      const orgInfo = await getOrgInfo();
      let queryOb = {
        user: currentUserInfo,
        mallMsg: applyInfo.value,
        orgInfo
      };
      if (flowKey.includes('JXSXSXBGSQLC')) {
        const manageAreaList = await getManageAreaList({});
        if (!manageAreaList.length) {
          Toast("该事业部暂无正常的经营权！");
          return;
        }
        queryOb.mallMsg = manageAreaList[0];
      }
      sessionStorage.setItem(
        "mallManage",
        Base64.encode(JSON.stringify(queryOb))
      );
      router.push({
        name: "flowStart",
        query: {
          flowKey,
          type: "investment"
        }
      });
    }
    function getMarketClassify() {
      return new Promise((resolve, reject) => {
        vm.proxy.$http
          .get(
            "${ucenterapi}/internal/org/selectAllOrgMarketManageRightListByOrgId?orgId=" +
              orgId.value
          )
          .then(res => {
            marketClassify.value = [...new Set(res.data.data.map(item => ({
              value: item.orgBelongMarketClassify,
              label: item.orgBelongMarketClassifyName
            })))];
            resolve(true);
          })
          .catch(err => {
            reject(err);
          });
      });
    }
    onMounted(async() => {
      await getMarketClassify();
      getClassifyList();
    });
    return {
      loading,
      fixedClassify,
      classifyList,
      applyInfo,
      marketClassify,
      flowType,
      getClassifyList,
      toApply,
    };
  }
});
</script>
<style lang="scss" scoped>
.classifyList {
  padding: 10px;
  .classifyItem {
    width: calc(50% - 5px);
    margin-bottom: 10px;
  }
  .classifyItem:nth-child(2n) {
    margin-left: 5px;
  }
  .classifyItem:nth-child(2n+1) {
    margin-right: 5px;
  }
}
.applyBtn {
  margin-top: 20px;
  text-align: center;
}
</style>
