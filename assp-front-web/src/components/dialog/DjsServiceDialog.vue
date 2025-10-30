<template>
  <el-dialog
    width="600px"
    title="服务牌价信息"
    :visible.sync="dialogFormVisible"
    :destroy-on-close="true"
  >
    <el-form
      :model="data"
      label-width="120px"
      v-form
      data-vv-scope="djsServiceForm"
      ref="djsServiceForm"
      style="margin: 0 30px"
    >
      <el-form-item
        label="服务牌价"
        prop="serviceItemId"
        :rules="[
          { required: true, message: '请选择服务牌价', trigger: 'change' }
        ]"
      >
        <ht-input
          v-model="data.serviceItemName"
          placeholder="请选择服务牌价"
          readonly="readonly"
        >
          <el-button slot="append" icon="el-icon-search" @click="selectService">
          </el-button>
        </ht-input>
      </el-form-item>
      <el-form-item label="服务对象">
        <span>{{
          data.serviceType
            ? data.serviceType == "oppein"
              ? "集团内部"
              : "经销商"
            : ""
        }}</span>
      </el-form-item>
      <el-form-item
        label="牌价"
        prop="quotationPrice"
        :rules="[
          validateQuotationPriceRules,
          { required: true, message: '请选输入牌价', trigger: 'change' }
        ]"
      >
        <ht-input
          v-model.number="data.quotationPrice"
          placeholder="请输入牌价"
          type="number"
          :min="0"
          :precision="2"
          style="display: inline-block; margin-right: 10px;"
        ></ht-input>
        <span>{{ chargeType }}</span>
      </el-form-item>
      <el-form-item
        label="服务地区"
        v-if="data.serviceType == 'agent'"
        prop="djsServiceAreaList"
        :rules="[
          { required: true, message: '请选择服务地区', trigger: 'change' }
        ]"
      >
        <el-tag
          size="medium"
          :key="tag.areaCode"
          type="warning"
          v-for="tag in data.djsServiceAreaList"
          closable
          :disable-transitions="false"
          @close="data.djsServiceAreaList.remove(tag)"
        >
          {{ tag.areaName }}
        </el-tag>
        <el-button size="small" @click="addAreaName" class="button-new-tag"
          >添加</el-button
        >
      </el-form-item>
      <el-form-item
        label="可服务品牌品类"
        class="identity-item-bottom"
        v-if="data.serviceType == 'agent'"
      >
        <eipBrandCategorySelect
          v-model="data.branchCategoryCode"
          ref="brandSelect"
          @onSubmit="submitBrand"
        />
      </el-form-item>
      <el-form-item
        label="可服务部门"
        class="identity-item-bottom"
        v-if="data.serviceType == 'oppein'"
        props="serviceDeptNames"
      >
        <UCSelectorOrg
          v-model="data.serviceDeptNames"
          :appendToBody="true"
          :config="{ id: 'data.serviceDeptIds', name: 'data.serviceDeptNames' }"
          v-form
          placeholder="请选择可服务部门，若不选则表示不限部门"
        ></UCSelectorOrg>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="dialogFormVisible = false">取 消</el-button>
      <el-button type="primary" @click="dialogOk">确 定</el-button>
    </div>
    <UCRegoinDialog
      ref="uCRegoinDialog"
      @onConfirm="onConfirm"
      :appendToBody="true"
    ></UCRegoinDialog>

    <HtSelectService
      ref="htSelectService"
      :query="query"
      @onConfirm="onServiceConfirm"
      :single="true"
      selectLabel="serviceItemName"
    ></HtSelectService>
  </el-dialog>
</template>

<script>
import UCRegoinDialog from "@/components/dialog/UCRegoinDialog.vue";
import HtSelectService from "@/components/dialog/HtSelectService.vue";
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
import req from "@/request.js";
import deepmerge from "deepmerge";
import eipBrandCategorySelect from "@/components/dialog/EipBrandSelector.vue";
import UCSelectorOrg from "@/components/dialog/UCSelectorOrg.vue";

export default {
  name: "DjsServiceDialog",
  components: {
    UCRegoinDialog,
    HtSelectService,
    EipUserSelector,
    eipBrandCategorySelect,
    UCSelectorOrg
  },
  data() {
    var validateService = (rule, value, callback) => {
      if (value === "") {
        callback(new Error("请选择服务牌价"));
      } else {
        let url =
          window.context.portal +
          "/assp/djsServiceItems/v1/check?djsId=" +
          this.data.djsId +
          "&serviceItemId=" +
          value;
        if (this.data.id) {
          url = url + "&id=" + this.data.id;
        }
        req.get(url).then(res => {
          if (res.data) {
            callback(new Error("已存在此项目"));
          } else {
            callback();
          }
        });
      }
    };
    var validateQuotationPrice = (rule, value, callback) => {
      if (value <= 0) {
        return callback(new Error("牌价必须大于0"));
      }
      callback();
    };

    return {
      rules: { validator: validateService, trigger: "change" },
      validateQuotationPriceRules: {
        validator: validateQuotationPrice,
        trigger: "blur"
      },
      dialogFormVisible: false,
      data: {},
      query: {},
      index: undefined
    };
  },
  created() {
    this.$validator = this.$root.$validator;
  },
  computed: {
    chargeType: function() {
      var type = ["", "元/项目", "元/天", "元/㎡"];
      return type[this.data.chargeType] || "";
    }
  },
  methods: {
    submitBrand(seleData) {
      var name = seleData.map(item => {
        return item.brandName + "-" + item.categoryName;
      });
      this.data = Object.assign({}, this.data, {
        branchCategoryName: name.join(",")
      });
    },
    onConfirmUserSelector(a, b, c) {
      this.$nextTick(() => {
        this.$forceUpdate();
      });
    },
    selectService() {
      this.$refs.htSelectService.showDialog();
    },
    onServiceConfirm(data) {
      var curData = deepmerge({}, this.data, {
        clone: true
      });
      curData.serviceItemName = data[0].serviceItemName;
      curData.serviceItemId = data[0].id;
      curData.chargeType = data[0].chargeType;
      curData.serviceType = data[0].serviceType || "agent";
      this.data = curData;
    },
    onConfirm(data) {
      var djsServiceAreaList = this.data.djsServiceAreaList || [];
      djsServiceAreaList.push({
        areaCode: data.code,
        areaName: data.name
      });
      this.data = Object.assign({}, this.data, { djsServiceAreaList });
    },
    addAreaName() {
      this.$refs.uCRegoinDialog.showDialog();
    },
    dialogOk() {
      this.$refs["djsServiceForm"].validate(valid => {
        if (valid) {
          if (
            this.data.serviceType == "oppein" &&
            !this.data.serviceDeptNames
          ) {
            this.data.serviceDeptIds = "all";
          }
          this.dialogFormVisible = false;
          let _data = deepmerge({}, this.data, {
            clone: true
          });
          this.$emit("onConfirm", {
            serviceIten: _data,
            index: this.index
          });
        } else {
          return false;
        }
      });
    },
    closeDialog() {
      this.dialogFormVisible = false;
      this.data = {};
      this.query = {};
      this.index = undefined;
    },
    showDialog(data, index, query) {
      this.query = query;
      this.data = deepmerge({}, data, {
        clone: true
      });
      console.log(data);
      this.index = index;
      this.dialogFormVisible = true;
      if (index != undefined) {
        var that = this;
        setTimeout(() => {
          that.$refs.brandSelect && that.$refs.brandSelect.initSeletor();
        });
      }
    }
  }
};
</script>

<style scoped>
.el-tag + .el-tag {
  margin-left: 10px;
}
.button-new-tag {
  margin-left: 10px;
  height: 32px;
  line-height: 30px;
  padding-top: 0;
  padding-bottom: 0;
}
</style>
