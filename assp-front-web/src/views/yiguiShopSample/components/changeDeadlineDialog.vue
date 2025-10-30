<template>
  <div class="change-deadline-dialog">
    <el-input
      placeholder="请选择目标整改期限"
      v-model="desc"
      class="customer-input"
      disabled
      @click.native="openDailog"
    >
      <el-button slot="prepend" icon="el-icon-search"></el-button>
    </el-input>
    <el-dialog
      title="选择目标整改期限"
      :visible.sync="dialogVisible"
      width="70%"
      :close-on-click-modal="false"
      :show-close="false"
    >
      <el-container>
        <el-main class="main-container">
          <op-table
            :data="tableData"
            :max-height="320"
            @row-click="handleSelectChange"
          >
            <op-column width="80">
              <template slot-scope="scope">
                <el-radio
                  v-model="changeDeadlineId"
                  :label="scope.row.id"
                  @change.native="handleSelectChange(scope.row)"
                  >{{ "" }}</el-radio
                >
              </template>
            </op-column>
            <op-column prop="reformLabel" label="应整改类型"> </op-column>
            <op-column prop="shouldRectificationDate" label="应整改期限">
            </op-column>
          </op-table>
        </el-main>
        <el-aside width="200px">
          <div class="selected-area">
            <el-tag type="primary" v-if="changeDeadlineText">{{
              changeDeadlineText
            }}</el-tag>
          </div>
        </el-aside>
      </el-container>
      <div slot="footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submit">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import { computed, defineComponent, ref } from "vue-demi";
import { HookFunction } from "@oppein/oppein-component";
import useShopInfo from "@/views/yiguiShopSample/hooks/useShopInfo";
const { useDictData } = HookFunction;
export default defineComponent({
  name: "change-deadline-dialog",
  props: {
    val: String,
    desc: String
  },
  setup(props, { emit }) {
    const { ROOT_ASSP_reform_type, getDictData } = useDictData([
      "ROOT_ASSP_reform_type"
    ]);
    const translateRectificationType = value => {
      let text = ROOT_ASSP_reform_type.value.find(item => item.value === value);
      return text ? text.label : "";
    };

    const changeDeadlineText = ref("");
    const changeDeadlineId = ref("");

    const dialogVisible = ref(false);
    const openDailog = () => {
      changeDeadlineId.value = props.val;
      changeDeadlineText.value = props.desc;
      dialogVisible.value = true;
    };

    const submit = () => {
      emit("update:val", changeDeadlineId.value);
      emit("update:desc", changeDeadlineText.value);
      dialogVisible.value = false;
    };

    const { rectificationPeriodList } = useShopInfo(props.shopId);
    const tableData = computed(() => {
      return rectificationPeriodList.value
        .map(item => {
          item.reformLabel = translateRectificationType(item.rectificationType);
          item.reformText =
            item.reformLabel + "-" + item.shouldRectificationDate;
          return item;
        })
        .filter(x => !!x.id);
    });
    const handleSelectChange = val => {
      changeDeadlineId.value = val.id;
      changeDeadlineText.value = val.reformText;
    };

    getDictData();
    return {
      changeDeadlineId,
      changeDeadlineText,

      dialogVisible,
      openDailog,
      submit,

      tableData,
      handleSelectChange
    };
  }
});
</script>
<style lang="scss" scoped>
.change-deadline-dialog {
  .customer-input {
    ::v-deep .el-input__inner {
      cursor: pointer;
      background-color: #ffffff;
      color: #000000;
    }
  }
  ::v-deep .el-table__header-wrapper .el-checkbox {
    display: none !important;
  }
  .main-container {
    padding: 0px;
    border: 1px solid #efefef;
  }
  .selected-area {
    padding: 8px;
    height: 300px;
    margin: 0 8px;
    border: 1px solid #efefef;
  }
}
</style>
