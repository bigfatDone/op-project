<template>
  <div>
    <el-dialog
      title=""
      :visible.sync="dialogVisible"
      width="60%"
      @close="handleClose"
    >
      <el-form
        label-width="120px"
        v-if="mergeClassifyList.length"
        class="relationship"
      >
        <el-form-item label="制度所属事业部" class="bold">
          <el-radio-group
            v-model="selection.businessOnlineId"
            size="mini"
            @input="handleRadioSelect($event, 'businessOnlineId')"
          >
            <el-radio-button
              v-for="item of mergeClassifyList"
              name="businessOnlineId"
              :key="item.value"
              :label="item.value"
              >{{ item.label }}</el-radio-button
            >
          </el-radio-group>
        </el-form-item>
        <el-form-item label="补贴类型" class="bold">
          <el-radio-group
            v-model="selection.businessType"
            size="mini"
            @input="handleRadioSelect($event, 'businessType')"
          >
            <el-radio-button
              v-for="item of subsidyTypes"
              :key="item.value"
              :label="item.value"
              >{{ item.label }}</el-radio-button
            >
          </el-radio-group>
        </el-form-item>
        <el-form-item label="所属年份" class="bold">
          <el-radio-group
            v-model="selection.year"
            size="mini"
            @input="handleRadioSelect($event, 'year')"
          >
            <el-radio-button
              v-for="item of yeasList"
              :key="item.year"
              :label="item.year"
              >{{ item.year }}</el-radio-button
            >
          </el-radio-group>
        </el-form-item>
        <el-form-item label="项目时效" class="bold" v-if="projectData">
          <div style="font-weight:500;">
            <span>{{ projectData.startDt }}</span> 至
            <span>{{ projectData.endDt }}</span>
          </div>
        </el-form-item>
        <el-form-item
          label="补贴项目"
          class="bold"
          v-if="
            projectData && !(projectData.type == 11 || projectData.type == 12)
          "
        >
          <el-checkbox-group v-model="selection.projectType" size="small">
            <el-checkbox
              style="margin:0 8px 8px 0"
              v-for="item in projectTypeList"
              :key="item.value"
              :label="item.value"
              border
              >{{ item.label }}</el-checkbox
            >
          </el-checkbox-group>
        </el-form-item>
        <div
          v-if="
            projectData && projectData.type == 12 && bpmConfigList.length > 0
          "
        >
          <div class="subsidy-title  bold">
            补贴项目
          </div>
          <template v-if="bpmConfigList.length > 0">
            <el-form-item
              label-width="180px"
              :label="item.materialName"
              v-for="item in bpmConfigList"
              :key="item.id"
            >
              <el-checkbox-group
                v-model="selection.projectType"
                size="small"
                :disabled="!!currentBpmId && currentBpmId != item.id"
              >
                <el-checkbox
                  style="margin:0 8px 8px 0"
                  v-for="it in item.subsidyProjectVoList"
                  :key="it.subsidyProjectCode"
                  :label="it.subsidyProjectCode"
                  @change="handleCheckBpmList($event, item.id)"
                  border
                  >{{ it.subsidyProject }}</el-checkbox
                >
              </el-checkbox-group>
            </el-form-item>
          </template>
        </div>
        <el-form-item
          label="流程所属事业部"
          class="bold"
          v-if="confClassifyList.length"
        >
          <el-radio-group v-model="finalFlowDef" size="small">
            <el-radio
              style="margin:0 8px 8px 0"
              v-for="item in confClassifyList"
              :key="item.flowDefKey"
              :label="item.flowDefKey"
              border
              >{{ item.name }}</el-radio
            >
          </el-radio-group>
        </el-form-item>
        <el-form-item label="">
          <el-alert
            type="error"
            style="width: 70%;"
            :closable="false"
            :title="errorMessage"
            v-show="errorMessage"
          >
          </el-alert>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="handleClose">取 消</el-button>
        <el-button type="primary" @click="submit" :disabled="disableSubmit"
          >确 定</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>
<script>
import { defineComponent, ref, computed } from "vue-demi";
import {
  useSystemSelect,
  useProjectSelect
} from "../../composables/useProject";
import { useFormConfig } from "../../composables/useFormConfig";
import { useMergeClassify } from "../../composables/useMergeClassify";
export default defineComponent({
  setup(props, { emit }) {
    const dialogVisible = ref(false);
    const onShow = () => {
      dialogVisible.value = true;
    };
    const submit = () => {
      dialogVisible.value = false;
      if (
        (projectData.value && selectedFlow.value) ||
        (selection.value.businessType == 11 && selectedFlow.value)
      ) {
        const _selection = { ...selection.value };
        _selection.projectType = _selection.projectType.join(",");
        _selection.confClassifyCode = confClassifyCode.value;
        _selection.finalFlowDef = finalFlowDef.value;
        // 这里由于活动模板的数据结构和补贴项目的数据结构不一致，所以需要做一次转换
        const flowObj = { ...selectedFlow.value };
        const _projectData = { ...projectData.value };
        emit("submit", flowObj, _projectData, _selection);
      }
    };
    const handleClose = () => {
      dialogVisible.value = false;
      emit("closed");
    };

    const {
      selection,
      selectedFlow,
      subsidyTypes,
      classifyList,
      yeasList
    } = useSystemSelect();

    const {
      getConfClassify,

      confClassifyCode,
      confClassifyList,
      finalFlowDef,
      getProjectMergeClassify,
      getSortClassify
    } = useMergeClassify();

    const {
      projectData,

      getSubsidiesProjectData,
      getProjectByBpmConfig,
      getProjectByRules
    } = useProjectSelect(selection);

    const { getProjectTypeListFromFormConfig } = useFormConfig(selection);

    const mergeClassifyList = computed(() => {
      return getSortClassify(getProjectMergeClassify(classifyList.value));
    });

    const projectTypeList = ref([]);
    const bpmConfigList = ref([]);
    const currentBpmId = ref("");
    const handleCheckBpmList = (val, id) => {
      if (selection.value.projectType.length === 0) {
        currentBpmId.value = "";
        selection.value.bpmConfId = "";
      } else {
        currentBpmId.value = id;
        selection.value.bpmConfId = id;
      }
    };

    const handleRadioSelect = async (val, type) => {
      if (type === "businessOnlineId") {
        selection.value.businessType = "";
        selection.value.year = "";
        selection.value.projectType = [];
        bpmConfigList.value = [];
        projectTypeList.value = [];
        currentBpmId.value = "";

        finalFlowDef.value = "";
        confClassifyList.value = [];
      }
      if (type === "businessType") {
        selection.value.year = "";
        selection.value.projectType = [];
        bpmConfigList.value = [];
        projectTypeList.value = [];
        currentBpmId.value = "";
        finalFlowDef.value = "";
        confClassifyList.value = [];
      }
      if (type === "year") {
        selection.value.projectType = [];
        currentBpmId.value = "";
        finalFlowDef.value = "";
        confClassifyList.value = [];
        if (selectedFlow) {
          getConfClassify(selectedFlow);
          await getSubsidiesProjectData();
          if (selection.value.businessType == 12) {
            // 通用补贴（经销商）需要获取制度的bpm配置信息来作为补贴制度的选择
            bpmConfigList.value = await getProjectByBpmConfig();
            projectTypeList.value = [];
          } else {
            if (selection.value.year == "2022") {
              // 广告补贴，装修样品，卖场补贴有规则数据的流程则从规则数据中过滤出补贴项目选择
              projectTypeList.value = await getProjectByRules();
            } else if (Number(selection.value.year) >= 2023) {
              // 2023年的补贴直接拿制度配置的表单的补贴项目作为筛选项
              if (projectData.value) {
                projectTypeList.value = await getProjectTypeListFromFormConfig(
                  projectData.value.id
                );
              }
            }
            bpmConfigList.value = [];
          }
        }
      }
    };

    const errorMessage = computed(() => {
      const isSelected = selection.value.year;
      if (isSelected && !projectData.value) {
        return "获取不到该项目/该补贴项目未配置规则，请联系事业部制度管理员！";
      }
      // 通用补贴（集团）不需要判断是否有补贴项目
      if (
        isSelected &&
        projectData.value &&
        selection.value.businessType == 11
      ) {
        return "";
      }
      if (
        isSelected &&
        ((selection.value.businessType != 12 &&
          projectTypeList.value.length === 0) ||
          (selection.value.businessType == 12 &&
            bpmConfigList.value.length === 0))
      ) {
        return "该补贴项目未配置规则，请联系事业部制度管理员！";
      }
      return "";
    });

    const disableSubmit = computed(() => {
      // 通用补贴(集团)不需要选择补贴项目
      if (selection.value.businessType == 11) {
        const flag =
          selection.value.businessOnlineId &&
          selection.value.businessType &&
          selection.value.year;
        return !flag;
      } else {
        // 广告补贴、装修样品补贴、卖场补贴、通用补贴经销商需要选择补贴项目
        const flag =
          selection.value.businessOnlineId &&
          selection.value.businessType &&
          selection.value.projectType.length > 0 &&
          selection.value.year;
        return !flag;
      }
    });

    return {
      dialogVisible,
      selection,
      selectedFlow,
      subsidyTypes,
      mergeClassifyList,
      yeasList,

      confClassifyList,
      finalFlowDef,

      errorMessage,
      disableSubmit,

      projectData,
      projectTypeList,
      bpmConfigList,
      currentBpmId,

      onShow,
      submit,
      handleClose,
      handleRadioSelect,
      handleCheckBpmList
    };
  }
});
</script>
<style lang="scss" scoped>
::v-deep .el-dialog__body {
  padding-bottom: 0;
}
.header {
  display: flex;
  justify-content: space-between;
}
.tips {
  color: orangered;
  margin-left: 120px;
}
.subsidy-title {
  margin-left: 53px;
}
.bold {
  font-weight: bold;
}
</style>
