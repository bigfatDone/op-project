<template>
  <el-dialog
    width="35%"
    title="添加"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <el-form
      :model="form"
      label-position="right"
      label-width="130px"
      ref="ruleForm"
      :rules="rules"
      @submit.native.prevent
      class="edit-user"
    >
      <el-form-item label="事业部" prop="belongClassifyType">
        <el-select
          style="width:100%"
          clearable
          placeholder="选择事业线"
          v-model="form.belongClassifyType"
        >
          <el-option
            v-for="item of getSortClassify(classifyList)"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="特批项目" prop="specialProjectCode">
        <el-select
          style="width:100%"
          clearable
          placeholder="选择特批项目"
          v-model="form.specialProjectCode"
          @change="changeSpecialProject"
        >
          <el-option
            v-for="item of specialProjects"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="特批情形" prop="specialSituationCode">
        <el-select
          style="width:100%"
          clearable
          placeholder="选择特批情形"
          v-model="form.specialSituationCode"
        >
          <el-option
            v-for="item of specialConditionFilters"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="备注说明" prop="remark">
        <el-input v-model="form.remark" :rows="4" type="textarea"></el-input>
      </el-form-item>
      <el-form-item label="审核人" prop="reviewerName">
        <op-user-selector
          v-model="form.reviewerName"
          :append-to-body="true"
          checked-status-key="id"
          :config="{
            account: 'form.reviewerAccount'
          }"
          @onConfirm="onConfirm"
        />
      </el-form-item>
    </el-form>
    <div style="text-align: center;">
      <el-button @click="handleClose" size="mini">取消</el-button>
      <el-button type="primary" @click="handleSubmit" size="mini"
        >保存</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import { computed, defineComponent, onMounted, ref } from "vue-demi";
import { useSystemSelect } from "@/views/marketSubsidy/composables/useProject";
import { useMergeClassify } from "@/views/marketSubsidy/composables/useMergeClassify";
import UC from "@/api/uc";
export default defineComponent({
  props: {
    specialProjects: {
      type: Array,
      default: () => []
    },
    specialCondition: {
      type: Array,
      default: () => []
    }
  },
  setup(props) {
    const { classifyList } = useSystemSelect();
    const { getSortClassify } = useMergeClassify();
    return {
      classifyList,
      getSortClassify
    };
  },
  data() {
    return {
      dialogVisible: true,
      loading: false,
      options: [],
      form: {
        belongClassifyType: "",
        belongClassifyTypeName: "",
        specialProjectCode: "",
        specialProjectName: "",
        specialSituationCode: "",
        specialSituationName: "",
        reviewerAccount: "",
        reviewerName: ""
      },
      specialConditionFilters: [],
      situationProjects: {
        decoration_sample_subsidy_payment_time_in_advance_or_delay: [
          "delayed_acceptance_or_renovation_process_suspended",
          "deferred_decoration",
          "deferred_sample_change",
          "project_cancel",
          "other"
        ],
        accessories_distribution_is_not_up_to_standard: [
          "accessories_distribution_category_incomplete",
          "dispense_materials_purchase",
          "other",
          "decoration_wuliao_money_not_enough"
        ],
        determination_store_location_not_compliant_or_no_institutional_basis: [
          "strong_store_location_application",
          "new_strong_store_list_application",
          "non_core_stores_apply_to_enjoy_decoration_coefficient_core_stores",
          "other"
        ],
        decoration_area_not_up_to_standard: [
          "area_not_up_standard_multiple_stores_combined_calculate_subsidized_area",
          "downsizing_core_stores",
          "other"
        ],
        store_display_requirements_not_up_to_standard: [
          "no_standard_loading_rate_standardized_rate_not_up_to_standard",
          "standart_not_accord_company",
          "not_standard_or_exceeds",
          "door_head_decoration_not_compliant",
          "other_design_or_hard_apply_not_rz",
          "leave_door_head_undecorated",
          "other"
        ],
        other: ["other_ases_where_accounting_standards_for_subsidies"]
      },
      rules: {
        belongClassifyType: [
          { required: true, message: "请选择事业部", trigger: "blur" }
        ],
        specialProjectCode: [
          { required: true, message: "请选择特批项目", trigger: "blur" }
        ],
        specialSituationCode: [
          { required: true, message: "请选择特批情形", trigger: "blur" }
        ],
        reviewerName: [
          {
            required: true,
            message: "请选择审核人",
            trigger: ["change", "blur"]
          }
        ]
      }
    };
  },
  watch: {
    "form.reviewerName": function(nval, oval) {
      this.$refs.ruleForm.validateField("reviewerName");
    }
  },
  methods: {
    onConfirm(users) {
      const nos = users.map(i => i.account);
      this.form.reviewerAccount = nos.join(",");
    },
    changeSpecialProject(value) {
      this.form.specialSituationCode = "";
      this.specialConditionFilters = [];
      if (!value) return;
      const item = this.specialProjects.find(i => i.value === value);
      let peeks = this.situationProjects[item.value];
      this.specialConditionFilters = this.specialCondition.filter(i =>
        peeks.includes(i.value)
      );
    },
    translateDic(value, dics = []) {
      const item = dics.find(i => i.value === value);
      return item ? item.label : "";
    },
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    },
    handleSubmit() {
      console.log(this.$refs.ruleForm);
      this.$refs.ruleForm.validate(vaild => {
        if (vaild) {
          this.form.belongClassifyTypeName = this.translateDic(
            this.form.belongClassifyType,
            this._data.classifyList || this.classifyList
          );
          this.form.specialProjectName = this.translateDic(
            this.form.specialProjectCode,
            this.specialProjects
          );
          this.form.specialSituationName = this.translateDic(
            this.form.specialSituationCode,
            this.specialCondition
          );
          this.$emit("returnValue", this.form);
          this.handleClose();
        }
      });
    }
  }
});
</script>
