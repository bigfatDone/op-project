<template>
  <div>
    <el-card>
      <h2>请选择需要申请的业务</h2>
      <div class="classifyList">
        <h3>所属事业部</h3>
        <el-button-group>
          <el-button 
            class="classifyItem" 
            :type="applyInfo.classify == item.value ? 'primary' : 'default'" 
            v-for="item in classifyList" 
            :key="item.value" 
            @click="applyInfo.classify = item.value">
            {{ item.label }}
          </el-button>
        </el-button-group>
        <h3>申请类型</h3>
        <el-button-group>
          <el-button 
            class="flowItem" 
            :type="applyInfo.applyType == item.value ? 'primary' : 'default'" 
            v-for="item in applyTypeList" 
            :key="item.value" 
            @click="applyInfo.applyType = item.value">
            {{ item.label }}
          </el-button>
        </el-button-group>
      </div>
      <div class="applyBtn">
        <el-button 
          :disabled="!applyInfo.classify || !applyInfo.applyType" 
          type="primary" 
          @click="toApply">确定发起</el-button>
      </div>
    </el-card>
    <SelectMallRightDialog ref="selectMallDialog" />
  </div>
</template>

<script>
import { defineComponent, ref, onMounted } from "vue-demi";
import SelectMallRightDialog from "@/views/groupInvestment/components/SelectMallRightDialog.vue";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import useUserInfo from "@/hooks/useUserInfo";
import { useClassify } from "@/views/groupInvestment/composables/useClassify";
export default defineComponent({
  name: "businessApplyManage",
  components: {
    SelectMallRightDialog
  },
  setup() {
    const { getDictData, ROOT_market_classify } = useDictData([
      "ROOT_market_classify",
    ]);
    const { allBelongClassify, hasAuthority } = useUserInfo();
    const { fixedClassify } = useClassify();
    const classifyList = ref([]);
    const applyTypeList = ref([
      { label: "遗留下单申请", value: "XDLC" },
      { label: "经销商信息变更申请", value: "BGLC" },
      { label: "经销商退出申请", value: "TCLC" },
    ]);
    const applyInfo = ref({
      classify: '',
      applyType: '',
    });
    const selectMallDialog = ref(null);
    function getClassifyList() {
      if (hasAuthority('asspAdmin')) {
        classifyList.value = fixedClassify.value
          .map(classifyValue => ROOT_market_classify.value.find(item => item.value === classifyValue))
          .filter(item => item !== undefined);
      } else {
        const _allBelongClassify = allBelongClassify.value;
        classifyList.value = fixedClassify.value
          .filter(classifyValue => _allBelongClassify.includes(classifyValue))
          .map(classifyValue => ROOT_market_classify.value.find(item => item.value === classifyValue))
          .filter(item => item !== undefined);
      }
      if (classifyList.value.length === 1) {
        applyInfo.value.classify = classifyList.value[0].value;
      }
    }
    function toApply() {
      if (!applyInfo.value.classify || !applyInfo.value.applyType) {
        return;
      }
      if (selectMallDialog.value) {
        selectMallDialog.value.openPage(applyInfo.value);
      }
    }
    onMounted(async() => {
      await getDictData();
      getClassifyList();
    });
    return {
      fixedClassify,
      classifyList,
      applyTypeList,
      applyInfo,
      selectMallDialog,

      getClassifyList,
      toApply,
    };
  }
});
</script>
<style lang="scss" scoped>
.classifyList {
  .classifyItem, .flowItem {
    margin-right: 5px;
    margin-bottom: 10px;
  }
}
.applyBtn {
  margin-top: 20px;
  text-align: center;
}
</style>