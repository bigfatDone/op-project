<template>
  <el-dialog
    :title="title"
    width="800px"
    :visible.sync="dialogVisible"
    :close-on-click-modal="false"
    :append-to-body="true"
    top="8vh"
  >
    <el-form label-width="120px">
      <el-row>
        <el-col :span="12">
          <el-form-item label="当前表单名:">
            <el-input v-model="formData.name" readonly />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="当前表单Key:">
            <el-input v-model="formData.formKey" readonly />
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="是否新建版本:">
        <el-radio v-model="newForm" :label="1">是</el-radio>
        <el-radio v-model="newForm" :label="0">否</el-radio>
      </el-form-item>
      <el-form-item :label="formListLabel">
        <el-button
          style="margin-right: 10px;"
          type="primary"
          @click="handleAdd"
          v-if="!isSingle || !formList.length"
          >选择表单</el-button
        >
        <el-tag
          v-for="(item, index) in formList"
          :key="index"
          closable
          @close="handledele(index)"
        >
          {{ `${item.name}(${item.formKey})` }}
        </el-tag>
      </el-form-item>
    </el-form>
    <div slot="footer" class="dialog-footer">
      <el-button
        type="primary"
        @click="handleSave"
        v-loading.fullscreen.lock="fullscreenLoading"
        >确 定</el-button
      >
      <el-button @click="dialogVisible = false">取 消</el-button>
    </div>
    <EipFormDialog
      v-if="dialogVisible"
      ref="eipFormDialog"
      :single="isSingle"
      v-model="formList"
      :stage="stage"
      appendToBody
    />
  </el-dialog>
</template>
<script>
import req from "@/request.js";
import utils from "@/utils.js";
const EipFormDialog = () => import("@/components/dialog/EipFormDialog.vue");
export default {
  name: "publicFormDialog",
  components: { EipFormDialog },
  props: {},
  data() {
    return {
      title: "",
      dialogVisible: false,
      formListLabel: "",
      isSingle: false,
      newForm: 0,
      formList: [],
      stage: "",
      formData: {
        name: "",
        formKey: ""
      },
      fullscreenLoading: false
    };
  },
  methods: {
    openDialog(data) {
      this.formData = data;
      if (data.stage == 5) {
        this.title = "批量同步公共表单";
        this.isSingle = false;
        this.formListLabel = "业务表单:";
        this.stage = "6";
      } else {
        this.title = "生成业务表单";
        this.isSingle = true;
        this.formListLabel = "公共表单:";
        this.stage = "5";
      }
      this.formList = [];
      this.dialogVisible = true;
    },
    handleSave() {
      console.log(this.formList);
      console.log(this.formData);
      if (!this.formList.length) {
        this.$message.warning("请选择表单");
        return;
      }
      this.fullscreenLoading = true;
      var ids = this.formList.map(item => {
        return item.id;
      });
      ids.push(this.formData.id);
      req
        .post("${form}/form/form/v1/getFormExpandByIds", ids)
        .then(res => {
          if (res && res.data && res.data.success) {
            var allData = res.data.data;
            this.formList.forEach(item => {
              item.expand = this.getExpand(allData, item);
            });
            this.formData.expand = this.getExpand(allData, this.formData);
            if (this.stage === "6") {
              this.updateData(this.formData, this.formList);
            } else {
              this.updateData(this.formList[0], [this.formData]);
            }
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    getExpand(allData, item) {
      let index = -1;
      let expand;
      allData.find((it, ind) => {
        let formKey;
        for (let key in it) {
          formKey = key;
        }
        if (formKey == item.formKey) {
          index = ind;
          expand = it[formKey];
          return true;
        }
        return false;
      });
      if (index > -1) {
        allData.splice(index, 1);
        return expand;
      }
    },
    updateData(publicForm, forms) {
      let hasData = true;
      if (!publicForm.expand) hasData = false;
      if (hasData) {
        var params = forms.map(form => {
          if (!form.expand) hasData = false;
          return hasData ? this.getParams(publicForm, form) : null;
        });
      }
      if (!hasData) {
        this.$message.error("合并失败, 请确保表单JSON返回数据中有数据");
        this.fullscreenLoading = false;
        return;
      }
      req.post("${form}/form/form/v1/mergeForm", params).then(res => {
        if (res && res.data && res.data.success) {
          this.$message.success("合并成功");
          this.$emit("refresh");
          this.fullscreenLoading = false;
        } else {
          this.$message.error(res.data.message || "合并失败");
        }
      });
    },
    getParams(publicForm, form) {
      var expand = this.mergeJson(publicForm.expand, form.expand);
      return {
        expand: JSON.stringify(expand),
        privateFormKey: form.formKey,
        publicFormKey: publicForm.formKey,
        formKey: `${form.formKey}_form`,
        formName: form.name,
        newForm: this.newForm ? "newForm" : "",
        stage: 4
      };
    },
    mergeJson(publicForm, form) {
      var bos = this.mergeBos(publicForm.boDefList, form.boDefList);
      let expand = utils.deepClone(publicForm);
      expand.boDefList = bos;
      const list = expand.list;
      if (form.config) expand.config = form.config;
      var diyJs = "";
      if (form.list) {
        form.list.forEach(item => {
          let beforeName = "";
          if (item.ctrlType === "accordion") {
            if (item.columns && item.columns.length) {
              item.columns.forEach(subItem => {
                this.setExpandList(beforeName, subItem, list);
                beforeName = subItem.span;
              });
              if (!diyJs) {
                diyJs = item.options.diyJs;
              }
            }
          } else {
            list.push(item);
          }
        });
      }
      list.forEach(item => {
        if (item.ctrlType === "accordion") {
          if (item.columns && item.columns.length) {
            var activeNames = [];
            item.columns.forEach(subItem => {
              if (subItem.isOpen === "true") {
                activeNames.push(subItem.idKey);
              }
            });
          }
          item.options.activeNames = activeNames;
          item.options.diyJs = diyJs;
        }
      });
      return expand;
    },
    setExpandList(beforeName, curItem, list) {
      if (curItem.list && curItem.list.length) {
        curItem.list.find((item, index) => {
          if (item.ctrlType === "grid") {
            if (item.columns && item.columns.length) {
              item.columns.find((sItem, sIndex) => {
                if (sItem.list && sItem.list.length) {
                  if (sItem.list.length == 1) {
                    let gItem = sItem.list[0];
                    if (this.checkHasSame(gItem, list)) {
                      item.columns.splice(sIndex, 1);
                      return true;
                    }
                  } else {
                    sItem.list.find((gItem, gIndex) => {
                      if (this.checkHasSame(gItem, list)) {
                        sItem.list.splice(gIndex, 1);
                        return true;
                      }
                    });
                  }
                  return false;
                }
              });
            }
          } else if (this.checkHasSame(item, list)) {
            curItem.list.splice(index, 1);
            return true;
          }
          return false;
        });
      }
      let choList = this.setPublicList(curItem.span, list, curItem, 0);
      if (!choList) {
        this.setPublicList(beforeName, list, curItem, 1);
      }
    },
    setPublicList(name, list, curItem, type) {
      return list.find(pItem => {
        if (pItem.ctrlType === "accordion") {
          if (pItem.columns && pItem.columns.length) {
            let choItem = pItem.columns.find((subItem, index) => {
              if (subItem.span === name) {
                if (!subItem.list) subItem.list = [];
                if (type === 0) {
                  subItem.isOpen = curItem.isOpen;
                  subItem.list = subItem.list.concat(curItem.list);
                } else {
                  pItem.columns.splice(index + 1, 0, curItem);
                }
                return true;
              } else {
                return false;
              }
            });
            if (type && !choItem) {
              pItem.columns.push(curItem);
              return true;
            }
            return choItem ? true : false;
          }
        }
        return false;
      });
    },
    checkHasSame(curItem, list) {
      var choItem = list.find(item => {
        var subList = item.columns || item.list;
        if (subList) {
          return this.checkHasSame(curItem, subList);
        } else {
          if (item.fieldPath == curItem.fieldPath) {
            item = curItem;
            return true;
          }
          return false;
        }
      });
      return choItem ? true : false;
    },
    mergeBos(publicBos, bos) {
      var boDefList = [];
      publicBos.forEach(item => {
        let boDef = bos.find(bo => bo.alias == item.alias);
        if (!boDef) {
          boDefList.push(item);
        }
      });
      boDefList = boDefList.concat(bos);
      return boDefList;
    },
    handledele(index) {
      this.formList.splice(index, 1);
    },
    handleAdd() {
      this.$refs.eipFormDialog.showDialog(this.formList);
    }
  }
};
</script>
<style lang="scss" scoped>
::v-deep .el-tag {
  margin-right: 10px;
}
</style>
