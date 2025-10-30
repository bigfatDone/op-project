<template>
  <el-dialog
    width="50%"
    :title="this.isEdit ? '编辑服务牌价' : '新增服务牌价'"
    :visible.sync="dialogVisible"
    :before-close="onCancel"
    destroy-on-close
  >
    <el-form :model="form" ref="form" :rules="ruleForm" label-width="150px">
      <el-form-item label="服务牌价名称" prop="serviceItemName">
        <el-input
          v-model="form.serviceItemName"
          placeholder="请输入服务牌价名称"
          maxlength="100"
        ></el-input>
      </el-form-item>
      <el-form-item label="计费类型" prop="chargeType">
        <ht-radio
          v-model="form.chargeType"
          placeholder="请选择计费类型"
          :options="[
            { key: '1', value: '按项目' },
            { key: '2', value: '按服务天数' },
            { key: '3', value: '㎡' }
          ]"
        />
      </el-form-item>
      <el-form-item label="服务对象" prop="serviceType">
        <ht-radio
          v-model="form.serviceType"
          placeholder="请选择服务对象"
          :options="[
            { key: 'agent', value: '经销商' },
            { key: 'oppein', value: '集团' }
          ]"
        />
      </el-form-item>
      <el-form-item label="所属事业部" prop="businessOnlineId">
        <el-select
          v-model="form.businessOnlineId"
          placeholder="请选择事业部"
          :disabled="disabled"
        >
          <el-option
            v-for="(item, index) in businessLineList"
            :key="index"
            :value="item.businessLineId"
            :label="item.businessLine"
            @click.native="changeBusinessLine(item.businessLine, index)"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="点将类型" prop="djType">
        <el-select
          v-model="form.djType"
          placeholder="请选择点将类型"
          :disabled="disabled"
        >
          <el-option
            v-for="item in djTypeList"
            :key="item.djType"
            :value="item.djType"
            :label="item.djTypeName"
          ></el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="排序">
        <el-input-number
          v-model="form.sn"
          :min="0"
          label="请输入排序值"
        ></el-input-number>
      </el-form-item>
      <el-form-item label="授权事业部列表">
        <el-button icon="el-icon-plus" @click="openSubDialog()"
          >新增授权事业部</el-button
        >
      </el-form-item>
      <div style="margin: 10px 20px 10px 50px">
        <el-table border :data="serviceItemsAuthoritys">
          <el-table-column
            type="index"
            width="50"
            align="center"
          ></el-table-column>
          <el-table-column
            label="授权事业部"
            prop="businessLine"
            align="center"
          ></el-table-column>
          <el-table-column label="授权点将类型" align="center">
            <template slot-scope="scope">
              {{ getDjTypeName(scope.row) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="120" align="center">
            <template slot-scope="scope">
              <el-button
                @click="openSubDialog(scope.row, scope.$index)"
                type="text"
                size="small"
                >编辑</el-button
              >
              <el-button
                type="text"
                size="small"
                @click="deleSubItem(scope.$index)"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button @click="onCancel">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
    <el-dialog
      :title="subEditIndex != -1 ? '编辑授权事业部' : '新增授权事业部'"
      :visible.sync="subDialogVisible"
      append-to-body
      width="500px"
      top="32vh"
      destroy-on-close
      :before-close="onSubCancel"
    >
      <el-form
        :model="subForm"
        ref="subForm"
        :rules="ruleForm"
        label-width="150px"
      >
        <el-form-item label="所属事业部" prop="businessLineId">
          <el-select
            v-model="subForm.businessLineId"
            placeholder="请选择事业部"
          >
            <el-option
              v-for="(item, index) in allBusinessLine"
              :key="index"
              :value="item.businessLineId"
              :label="item.businessLine"
              @click.native="changeBusinessLine(item.businessLine, index, 1)"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="点将类型" prop="djType">
          <el-select v-model="subForm.djType" placeholder="请选择点将类型">
            <el-option
              v-for="item in subDjTypeList"
              :key="item.djType"
              :value="item.djType"
              :label="item.djTypeName"
            ></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="onSubCancel">取 消</el-button>
        <el-button type="primary" @click="subSubmit">确 定</el-button>
      </div>
    </el-dialog>
  </el-dialog>
</template>
<script>
import utils from "@/utils.js";
import req from "@/request.js";
export default {
  name: "service-edit-dialog",
  props: {
    businessLineList: Array,
    djsList: Object
  },
  data() {
    return {
      dialogVisible: false,
      isEdit: false,
      form: {
        id: "",
        businessOnlineId: "",
        businessOnlineName: "",
        sn: "",
        serviceItemName: "",
        chargeType: "",
        serviceType: "",
        djType: ""
      },
      ruleForm: {
        businessOnlineId: [
          { required: true, message: "请选择事业部", trigger: "change" }
        ],
        businessLineId: [
          { required: true, message: "请选择事业部", trigger: "change" }
        ],
        serviceItemName: [
          { required: true, message: "请输入服务牌价名称", trigger: "blur" }
        ],
        chargeType: [
          { required: true, message: "请选择计费类型", trigger: "change" }
        ],
        serviceType: [
          { required: true, message: "请选择服务对象", trigger: "change" }
        ],
        djType: [
          { required: true, message: "请选择点将类型", trigger: "change" }
        ]
      },
      serviceItemsAuthoritys: [],
      djTypeList: [],
      subEditIndex: -1,
      subDialogVisible: false,
      subForm: { businessLineId: "", djType: "", businessOnlineName: "" },
      subDjTypeList: [],
      loading: null,
      disabled: false,
      allBusinessLine: []
    };
  },
  methods: {
    openLoading() {
      this.loading = this.$loading({
        lock: true,
        spinner: "el-icon-loading",
        background: "rgba(0, 0, 0, 0.7)"
      });
    },
    closeLoad() {
      this.loading && this.loading.close();
    },
    openDialog(data) {
      if (!this.allBusinessLine.length) {
        this.$store.dispatch("ucenterDic/allClassifyAndDjType").then(resp => {
          this.allBusinessLine = resp || [];
          this.hanleOpenData(data);
        });
      } else {
        this.hanleOpenData(data);
      }
    },
    hanleOpenData(data) {
      if (data && !data.isAdd) {
        this.openLoading();
        let that = this;
        req.get("${portal}/assp/serviceItems/v1/getJson?id=" + data.id).then(
          response => {
            that.closeLoad();
            if (response.data) {
              that.isEdit = true;
              for (let key in that.form) {
                that.form[key] = response.data[key];
              }
              that.djTypeList = that.setDjList(response.data.businessOnlineId);
              if (
                !that.form.businessOnlineName &&
                that.djTypeList[0] &&
                that.djTypeList[0].businessLine
              )
                that.form.businessOnlineName = that.djTypeList[0].businessLine;
              that.serviceItemsAuthoritys =
                response.data.serviceItemsAuthoritys || [];
              that.disabled = true;
              that.dialogVisible = true;
            } else {
              that.$message.warning("获取服务牌价详情失败,请重新尝试!");
            }
          },
          error => {
            that.closeLoad();
          }
        );
      } else {
        this.isEdit = false;
        if (
          this.businessLineList.length == 1 &&
          this.businessLineList[0].djTypeList.length == 1
        ) {
          this.form.businessOnlineId = this.businessLineList[0].businessLineId;
          this.form.businessOnlineName = this.businessLineList[0].businessLine;
          this.djTypeList = this.businessLineList[0].djTypeList;
          this.form.djType = this.businessLineList[0].djTypeList[0].djType;
          this.disabled = true;
        } else if (data.isAdd == 1) {
          this.form.businessOnlineId = data.businessOnlineId;
          this.form.businessOnlineName = data.businessOnlineName;
          this.djTypeList = this.setDjList(data.businessOnlineId);
          this.form.djType = data.djType;
        }
        this.serviceItemsAuthoritys = [];
        this.dialogVisible = true;
      }
    },
    setDjList(businessLineId, type) {
      let allBusinessLine = type ? this.allBusinessLine : this.businessLineList;
      for (let i = 0; i < allBusinessLine.length; i++) {
        if (allBusinessLine[i].businessLineId == businessLineId) {
          return allBusinessLine[i].djTypeList;
        }
      }
      return [];
    },
    getDjTypeName(data) {
      for (let i = 0; i < this.allBusinessLine.length; i++) {
        if (this.allBusinessLine[i].businessLineId == data.businessLineId) {
          for (let j = 0; j < this.allBusinessLine[i].djTypeList.length; j++) {
            if (data.djType == this.allBusinessLine[i].djTypeList[j].djType) {
              return this.allBusinessLine[i].djTypeList[j].djTypeName;
            }
          }
        }
      }
      return data.djType;
    },
    changeBusinessLine(value, index, type) {
      if (type) {
        this.subForm.businessOnlineName = value;
        this.subForm.djType = "";
        this.subDjTypeList = this.allBusinessLine[index].djTypeList;
      } else {
        this.form.businessOnlineName = value;
        this.form.djType = "";
        this.djTypeList = this.businessLineList[index].djTypeList;
      }
    },
    onCancel() {
      var that = this;
      this.$confirm("是否放弃保存修改？", "确认消息", {
        distinguishCancelAndClose: true,
        showCancelButton: true
      }).then(() => {
        that.handleClose();
      });
    },
    handleClose() {
      for (let key in this.form) {
        this.form[key] = "";
      }
      this.disabled = false;
      this.dialogVisible = false;
    },
    submit: function () {
      var that = this;
      this.$refs["form"].validate(valid => {
        if (valid) {
          var params = {};
          for (let key in that.form) {
            params[key] = that.form[key];
          }
          params.serviceItemsAuthoritys = [];
          if (that.serviceItemsAuthoritys.length) {
            params.serviceItemsAuthoritys = that.serviceItemsAuthoritys.map(
              item => {
                return {
                  businessLineId: item.businessLineId,
                  businessLine: item.businessLine,
                  djType: item.djType
                };
              }
            );
          }
          req.post("${portal}/assp/serviceItems/v1/save", params).then(res => {
            if (res.data.state) {
              that.handleClose();
              that.$emit("handleItem", this.isEdit);
            } else {
              that.$message.warning(
                res.data.message || "保存服务牌价失败，请重新尝试!"
              );
            }
          });
        } else {
          return false;
        }
      });
    },
    openSubDialog(data, index) {
      if (data) {
        this.subEditIndex = index;
        this.subDjTypeList = this.setDjList(data.businessLineId, 1);
        this.subForm = {
          businessLineId: data.businessLineId,
          djType: data.djType,
          businessOnlineName: data.businessLine
        };
      } else {
        this.subEditIndex = -1;
      }
      this.subDialogVisible = true;
    },
    deleSubItem(index) {
      this.serviceItemsAuthoritys.splice(index, 1);
    },
    onSubCancel() {
      this.subForm = {
        businessLineId: "",
        djType: "",
        businessLine: ""
      };
      this.subDialogVisible = false;
    },
    subSubmit() {
      var that = this;
      this.$refs["subForm"].validate(valid => {
        if (valid) {
          that.handleSubSubmit();
        } else {
          return false;
        }
      });
    },
    handleSubSubmit() {
      if (
        this.form.businessOnlineId == this.subForm.businessLineId &&
        this.form.djType == this.subForm.djType
      ) {
        this.$message.warning("与主事业部及主点将类型不能重复");
        return;
      }
      for (let i = 0; i < this.serviceItemsAuthoritys.length; i++) {
        if (this.subEditIndex != i) {
          if (
            this.serviceItemsAuthoritys[i].businessLineId ==
              this.subForm.businessLineId &&
            this.subForm.djType == this.serviceItemsAuthoritys[i].djType
          ) {
            this.$message.warning("事业部及点将类型不能重复");
            return;
          }
        }
      }
      var curData = {
        businessLineId: this.subForm.businessLineId,
        djType: this.subForm.djType,
        businessLine: this.subForm.businessOnlineName
      };
      if (this.subEditIndex == -1) {
        this.serviceItemsAuthoritys.push(curData);
      } else {
        this.serviceItemsAuthoritys.splice(this.subEditIndex, 1, curData);
      }
      this.onSubCancel();
    }
  }
};
</script>
<style scoped></style>
