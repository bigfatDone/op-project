<template>
  <el-container class="fullheight">
    <el-header class="header" height="48px">
      <FormNavigator
        @close-dialog="close"
        :widgetForm="widgetForm"
        :form-data="formData"
        :bo-def-data="boDefData"
        :form-id="formId"
        :isMain="isMain"
      />
    </el-header>
    <el-container>
      <el-aside class="controler-container" width="230px">
        <field-panel />
      </el-aside>
      <el-main class="widget-form-container">
        <widget-panel
          ref="widgetForm"
          :data="widgetForm"
          :select.sync="widgetFormSelect"
        />
      </el-main>
      <el-aside width="350px" class="property-container">
        <property-panel
          :data.sync="widgetFormSelect"
          :bo-def-data="boDefData"
          :main-bo-fields.sync="mainBoFields"
          :sub-tables="subTables"
          :form-data.sync="formData"
        />
      </el-aside>
    </el-container>
  </el-container>
</template>
<script>
import FormNavigator from "@/components/form/FormNavigator.vue";
import FieldPanel from "@/components/form/FieldPanel.vue";
import WidgetPanel from "@/components/form/WidgetPanel.vue";
import PropertyPanel from "@/components/form/PropertyPanel.vue";
import request from "@/request.js";

export default {
  props: ["visible", "formId", "formDefId", "addBpmForm"],
  components: { FormNavigator, FieldPanel, WidgetPanel, PropertyPanel },
  data() {
    return {
      widgetForm: {
        list: [],
        config: {
          labelWidth: 100,
          labelPosition: "right",
          size: "small"
        }
      },
      formData: this.addBpmForm,
      isMain: "",
      boDefData: null,
      widgetFormSelect: { options: { validateType: "" } },
      mainBoFields: [],
      subTables: []
    };
  },
  watch: {
    visible: {
      handler: function(newVal) {
        if (newVal) {
          this.initData(this.formId, this.addBpmForm.bos);
        }
      },
      immediate: true
    }
  },
  mounted() {},
  methods: {
    close(value) {
      if (value) {
        this.$emit("update:formDefId", value.formData.defId);
        this.$emit("update:formId", value.formData.id);
        this.formData = value.formData;
        this.formData.rev = value.rev;
      } else {
        this.$emit("update:visible", false);
      }
    },
    initData(formId, bos) {
      if (this.formDefId) {
        request
          .get(
            "${form}/form/form/v1/getBpmFormById?defId=" +
              this.formDefId +
              "&id=" +
              formId
          )
          .then(response => {
            var data = response.data;
            this.isMain = data.bpmForm.isMain;
            this.widgetForm = JSON.parse(
              this.isMain == "Y" && !data.bpmForm.expand
                ? data.bpmFormDef.expand
                : data.bpmForm.expand
            );
          });
      }

      if (bos && bos.length > 0) {
        this.getBoDefData(bos.extractByKey("id").join(","));
        this.widgetForm.boDefList = bos;
        return;
      }

      if (formId) {
        request
          .get("${form}/form/form/v1/formDesign?formId=" + formId)
          .then(response => {
            this.formData = response.data;
            this.formData.id = formId;
            this.getBoDefData(
              JSON.parse(this.formData.bos)
                .extractByKey("id")
                .join(",")
            );
          });
      }
    },
    getBoDefData(boDefId) {
      request.post("${form}/bo/def/v1/getBOTree", boDefId).then(response => {
        this.boDefData = response.data;
        this.getMainBoFields();
      });
    },
    getMainBoFields() {
      this.mainBoFields = [];
      // 多个BO   一个Bo 对应一个主表
      this.boDefData.children.forEach(element => {
        let boData = { ...element };
        let boSubTables = boData.children.filter(
          field => field.nodeType == "sub"
        );

        boSubTables.forEach(subTable => {
          subTable.children = subTable.children.filter(
            field => field.status != "hide"
          );
          this.subTables.push({ ...subTable });
        });

        // 删除子表字段
        boData.children = boData.children.filter(field => {
          return field.nodeType != "sub" && field.status != "hide";
        });

        this.mainBoFields.push(boData);
      });
    }
  }
};
</script>
<style scoped>
.header {
  padding: 0;
  background: #fff;
  z-index: 7;
}

.controler-container {
  margin-right: 3px;
  box-shadow: 2px 0 5px #ededed;
}

.property-container {
  margin-left: 3px;
  box-shadow: -2px 0 5px #ededed;
}

.widget-form-container {
  background: #fafafa;
  position: relative;
  padding: 0 5px;
  margin-top: 1px;
}

.footer-container {
  border-top: 1px solid #ededed;
}
</style>
