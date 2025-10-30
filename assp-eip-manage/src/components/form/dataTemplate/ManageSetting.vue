<template>
  <el-container>
    <el-form ref="form" label-width="80px" style="width:100%;">
      <el-button
        icon="el-icon-plus"
        size="small"
        type="primary"
        style="margin-bottom: 10px;"
        @click="addManageBtns"
        >添加</el-button
      >
      <el-table
        ref="manageSettingTable"
        border
        class="dt-manage__table"
        :max-height="tabHeight"
        :data="manageFields"
        tooltip-effect="dark"
      >
        <el-table-column prop="name" label="类型" width="220">
          <template scope="scope">
            <ht-select
              @change="handleManageChange(scope.row)"
              v-model="scope.row.name"
              :options="btnoptions"
              :validate="{ required: true }"
            />
          </template>
        </el-table-column>
        <el-table-column prop="desc" label="名称" width="220">
          <template scope="scope">
            <el-input
              v-model="scope.row.desc"
              placeholder="请输入按钮名称"
            ></el-input>
          </template>
        </el-table-column>
        <el-table-column
          prop="right"
          label="权限"
          :render-header="mrightRenderHeader"
          width="300"
        >
          <template scope="scope">
            <span>{{ rightToDesc(scope.row.right) }}</span>
            <span style="float:right;">
              <el-button
                size="small"
                @click="setFieldRightDialog(scope.row)"
                icon="el-icon-edit"
              ></el-button>
            </span>
          </template>
        </el-table-column>
        <el-table-column label="管理">
          <template slot-scope="scope">
            <el-button
              @click="sort(scope.$index, 'down')"
              size="small"
              icon="el-icon-arrow-down"
              plain
            ></el-button>
            <el-button
              @click="sort(scope.$index, 'up')"
              size="small"
              icon="el-icon-arrow-up"
              plain
            ></el-button>
            <el-button
              @click="remove(scope.$index)"
              type="danger"
              size="small"
              icon="el-icon-delete"
              plain
            ></el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-form>
    <!-- 选择对话框  -->
    <eip-auth-dialog
      ref="eipAuthDialog"
      name="eipAuthDialog"
      @onConfirm="authDialogOnConfirm"
      append-to-body
    />
  </el-container>
</template>
<script>
const eipAuthDialog = () => import("@/components/dialog/EipAuthDialog.vue");

export default {
  components: {
    eipAuthDialog
  },
  name: "manage-setting",
  props: ["data"],
  data() {
    return {
      dataTemplate: {},
      manageFields: [],
      permissionMap: {},
      permissionList: [],
      btnoptions: [
        { key: "add", value: "新增" },
        { key: "edit", value: "编辑" },
        { key: "del", value: "删除" },
        { key: "detail", value: "明细" },
        { key: "sub", value: "子表数据" },
        { key: "export", value: "导出" },
        { key: "startFlow", value: "启动流程" }
      ],
      tabHeight: `${document.documentElement.clientHeight}` - 280,
      currentAuthRow: null
    };
  },
  mounted() {
    this.dataTemplate = this.data.bpmDataTemplate;
    this.manageFields = this.dataTemplate.manageField
      ? JSON.parse(this.dataTemplate.manageField)
      : [];
    this.permissionMap = this.data.permissionList;
    if (this.permissionMap) {
      for (let key in this.permissionMap) {
        this.permissionList.push({ type: key, title: this.permissionMap[key] });
      }
    }
  },
  methods: {
    //保存按钮数据
    saveManageField() {
      this.dataTemplate.manageField = this.manageFields
        ? JSON.stringify(this.manageFields)
        : null;
    },
    //显示字段排序
    sort(index, type) {
      if ("up" == type) {
        if (index === 0) {
          this.$message({
            message: "已经是列表中第一位",
            type: "warning"
          });
        } else {
          let temp = this.manageFields[index - 1];
          this.$set(this.manageFields, index - 1, this.manageFields[index]);
          this.$set(this.manageFields, index, temp);
        }
      } else {
        if (index === this.manageFields.length - 1) {
          this.$message({
            message: "已经是列表中最后一位",
            type: "warning"
          });
        } else {
          let i = this.manageFields[index + 1];
          this.$set(this.manageFields, index + 1, this.displayFields[index]);
          this.$set(this.manageFields, index, i);
        }
      }
    },
    //删除显示字段
    remove(index) {
      this.manageFields.splice(index, 1);
    },
    //添加管理按钮
    addManageBtns() {
      let mf = { desc: "新增", name: "add" };
      if (!this.noRights) {
        mf.right = JSON.stringify([{ type: "everyone" }]);
      }
      this.manageFields.push(mf);
    },
    //处理按钮切换
    handleManageChange(row) {
      this.btnoptions.forEach(btn => {
        if (btn.key == row.name) {
          row.desc = btn.value;
          return;
        }
      });
    },
    //打开设置权限
    setFieldRightDialog(row) {
      let conf = {
        right: JSON.parse(row.right),
        permissionList: this.permissionList
      };
      this.currentAuthRow = row;
      this.$refs.eipAuthDialog.showDialog(conf);
    },
    //设置权限
    authDialogOnConfirm(data) {
      if (this.currentAuthRow) {
        this.currentAuthRow.right = JSON.stringify(data);
      }
    },
    //显示权限信息
    rightToDesc(right) {
      if (right) {
        try {
          right = JSON.parse(right);
        } catch (error) {
          console.log(error);
        }
      }
      let desc = "";
      let _this = this;
      right.forEach(r => {
        if (desc) {
          desc += " 和 ";
        }
        var str = _this.permissionMap[r.type];
        if (r.name) {
          str += ":" + r.name;
        } else if (r.id) {
          str += ":" + r.id;
        }
        desc += str;
      });
      return desc;
    },
    //标题统一权限设置
    mrightRenderHeader(h, para) {
      //下拉框选项
      let _this = this;
      let rights = [
        { key: "", value: "请选择" },
        { key: "none", value: "无" },
        { key: "everyone", value: "所有人" }
      ];
      let rightMap = { "": "请选择", none: "无", everyone: "所有人" };
      //下拉框内容包裹在一个div里面
      return h("div", {}, [
        h(
          "span",
          {
            //div里面有一个文字提示：下拉框所属内容
            style: {},
            class: "level-font-class"
          },
          para.column.label
        ),
        h(
          "el-select",
          {
            //el-select实现下拉框
            size: "mini",
            style: {
              width: "120px",
              marginLeft: "10px"
            },
            on: {
              input: value => {
                //随着下拉框的不同，文字框里的内容在边
                _this.rightLab = rightMap[value];
                if (
                  value &&
                  _this.manageFields &&
                  _this.manageFields.length > 0
                ) {
                  _this.manageFields.forEach(field => {
                    if (field.right) {
                      try {
                        field.right = JSON.parse(field.right);
                      } catch (error) {
                        console.log(error);
                      }
                    }
                    if (field.right[0].hasOwnProperty("v")) {
                      field.right[0] = { v: value };
                    } else {
                      field.right[0] = { type: value };
                    }
                    field.right = JSON.stringify(field.right);
                  });
                }
              }
            },
            props: {
              value: _this.rightLab //文字框的内容取决于这个value，如果value不存在，会报错
            }
          },
          [
            //下拉框里面填充选项，通过rights遍历map，为每一个选项赋值。
            rights.map(item => {
              return h("el-option", {
                props: {
                  value: item.key,
                  label: item.value
                }
              });
            })
          ]
        )
      ]);
    }
  }
};
</script>
<style lang="scss" scoped>
.dt-manage__table >>> .cell {
  text-align: center;
}

.dt-manage__table >>> .cell span {
  line-height: 32px;
}
</style>
