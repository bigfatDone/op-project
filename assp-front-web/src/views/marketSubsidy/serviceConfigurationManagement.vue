<template>
  <div class="custom-tree-container">
    <el-card class="box-card">
      <div
        :class="{
          activeList: dictionaryDetails.label === list.label ? true : false
        }"
        class="dictionaryIitem"
        v-for="(list, index) in asideList"
        :key="index"
        @click.stop="view(list)"
      >
        {{ list.label }}
      </div>
    </el-card>
    <div class="detailsSection" v-if="showType == 'dic'">
      <el-button class="exportButton" type="primary" plain size="mini">
        下载导入模板
      </el-button>
      <el-button
        v-if="
          hasPermission('serviceConfigurationManagement_importButton', 'ASSP')
        "
        class="exportButton"
        type="primary"
        size="mini"
      >
        导入
      </el-button>
      <el-button
        class="exportButton"
        type="primary"
        size="mini"
        @click.stop="exportToExcel()"
      >
        导出
      </el-button>
      <el-table
        :data="dictionaryDetails.children"
        border
        style="width: 100%"
        class="dictionaryDetails"
        height="78vh"
      >
        <el-table-column prop="label" label="值" min-width="180" align="center">
        </el-table-column>

        <el-table-column
          prop="value"
          label="编码"
          min-width="220"
          align="center"
        >
        </el-table-column>
        <el-table-column
          prop="effective"
          label="是否有效"
          min-width="50"
          align="center"
        >
          <template slot-scope="scope">
            <span v-text="scope.row.effective ? '是' : '否'"></span>
          </template>
        </el-table-column>
        <el-table-column
          prop="description"
          label="描述"
          align="center"
          min-width="200"
        >
        </el-table-column>
        <el-table-column
          min-width="200"
          show-overflow-tooltip
          prop="remarks"
          label="备注说明"
          align="center"
        >
        </el-table-column>
        <el-table-column
          prop="description"
          label="操作"
          align="center"
          fixed="right"
        >
          <template slot-scope="scope">
            <el-button
              type="text"
              size="mini"
              @click.stop="edit(scope.row, scope.$index)"
              v-if="
                hasPermission('serviceConfigurationManagement_edit', 'ASSP')
              "
            >
              编辑
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <!--编辑弹窗-->
      <serviceConfigurationManagementDialog
        v-if="editDialogVisible"
        :dialogVisible.sync="editDialogVisible"
        :formData="selectItem"
        @getFormDate="getFormDate"
      ></serviceConfigurationManagementDialog>
    </div>
    <div class="detailsSection department" v-else>
      <DisplayDesignDepartment
        :specialProjects="specialProjects"
        :specialCondition="specialCondition"
        :classifyList="classifyList"
      ></DisplayDesignDepartment>
    </div>
  </div>
</template>
<script>
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import { defineComponent, ref, watch, computed } from "@vue/composition-api";
import exportExcel from "@/excel/webExport.js";
import serviceConfigurationManagementDialog from "@/views/marketSubsidy/components/serviceConfigurationManagementDialog";
import DisplayDesignDepartment from "@/views/marketSubsidy/components/DisplayDesignDepartment";
import Permission from "@/mixins/permission";
import { useClassify } from "@/views/marketSubsidy/composables/useClassify";

export default defineComponent({
  components: { serviceConfigurationManagementDialog, DisplayDesignDepartment },
  mixins: [Permission],
  setup(props) {
    let dictionaryDetails = ref([]);
    let editDialogVisible = ref(false);
    let selectItem = ref({});
    let selectItemIndex = ref(0);
    let showType = ref("dic");
    let specialProjects = ref([]);
    let specialCondition = ref([]);
    const exportToExcel = data => {
      let headLists = [
        {
          name: "值",
          key: "label"
        },
        {
          name: "编码",
          key: "value"
        },
        {
          name: "是否有效",
          key: "effectiveName"
        },
        {
          name: "描述",
          key: "description"
        },
        {
          name: "备注说明",
          key: "remarks"
        }
      ];
      let name = dictionaryDetails.value.label + "字典";
      const newData = dictionaryDetails.value.children.map(item => {
        return {
          ...item,
          effectiveName: item.effective === 1 ? "是" : "否"
        };
      });

      exportExcel(newData, headLists, name);
    };
    const {
      ROOT_ASSP,
      ROOT_ASSP_special_project,
      ROOT_ASSP_special_condition,
      getDictData,
      getTreeDictData
    } = useDictData([
      "ROOT_ASSP",
      "ROOT_ASSP_special_project",
      "ROOT_ASSP_special_condition"
    ]);
    const { classifyList } = useClassify();
    const view = node => {
      if (node.value == "zsssb") {
        showType.value = "displayDesignDepartment";
        specialProjects.value = ROOT_ASSP_special_project.value;
        specialCondition.value = ROOT_ASSP_special_condition.value;
      } else {
        showType.value = "dic";
      }
      dictionaryDetails.value = node;
    };
    const edit = (row, index) => {
      selectItem.value = row;
      selectItemIndex.value = index;
      editDialogVisible.value = true;
    };
    const getFormDate = val => {
      dictionaryDetails.value.children[selectItemIndex.value] = val;
      dictionaryDetails.value.children.push({});
      dictionaryDetails.value.children.pop();
    };
    getDictData();
    getTreeDictData("ROOT_ASSP");
    const asideList = computed(() => {
      return [
        ...ROOT_ASSP.value,
        {
          label: "展示设计部根据情形取人配置表",
          value: "zsssb"
        }
      ];
    });
    return {
      showType,
      exportToExcel,
      asideList,
      dictionaryDetails,
      view,
      exportExcel,
      edit,
      editDialogVisible,
      selectItem,
      getFormDate,
      selectItemIndex,
      specialProjects,
      specialCondition,
      classifyList
    };
  }
});
</script>

<style lang="scss" scoped>
.dictionaryIitem {
  height: 35px;
  font-size: 14px;
  line-height: 35px;
  padding: 0 20px;
  cursor: default;
}
.box-card {
  height: 85vh;
  overflow: scroll;
  width: 350px;
}
.custom-tree-container {
  display: flex;
  margin: 0;
  padding: 0;
}
.detailsSection {
  width: 100%;
  margin-left: 30px;
}
.department {
  width: calc(100% - 350px);
  margin-left: 30px;
}
.dictionaryDetails {
  color: #303133;
}
.exportButton {
  margin-bottom: 15px;
}
.activeList {
  background: rgba(229, 229, 229, 0.5);
}
::v-deep {
  .handle .el-button {
    padding: 5px 10px;
  }

  .dialog-footer {
    text-align: right;
  }
  .el-card__body {
    padding: 20px 0;
  }
}
</style>
