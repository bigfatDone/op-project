<template>
  <el-container class="fullheight" style="border: 1px solid #eee">
    <ht-menu-manager
      ref="htMenuManager"
      @node-click="handleNodeClick"
      :showEdit="false"
      @menu-action="menuAction"
    />
    <el-container v-if="editMenuFormVisible">
      <el-header>
        <ht-submit-button
          url="/sys/sysMenu/v1/save"
          context="portal"
          :model="menu"
          scope-name="editMenuForm"
          @before-save-data="beforeSaveData"
          @after-save-data="afterSaveData"
          >{{ menu.id ? "更新" : "保存" }}</ht-submit-button
        >
        <h1>{{ currentNodeData.name }}</h1>
      </el-header>
      <el-main>
        <el-form
          data-vv-scope="editMenuForm"
          :model="menu"
          size="mini"
          :inline="true"
        >
          <ht-form-item label="菜单名称" label-width="150px">
            <ht-input
              name="menu-name"
              v-model="menu.name"
              autocomplete="off"
              :validate="'required'"
            ></ht-input>
          </ht-form-item>
          <ht-form-item v-if="!isHref" label="别名" label-width="150px">
            <ht-input
              :disabled="menu.id ? true : false"
              name="menu-alias"
              v-model="menu.alias"
              autocomplete="off"
              style="width:400px"
              :validate="
                'required|isExist:${portal}/sys/sysMenu/v1/isMenuExistByAlias?alias=,' +
                  menu.id
              "
            ></ht-input>
          </ht-form-item>
          <ht-form-item label="外部Url地址" v-if="isHref" label-width="150px">
            <ht-input
              name="menu-href"
              v-model="menu.href"
              autocomplete="off"
              style="width:400px"
            ></ht-input>
          </ht-form-item>
          <br />
          <ht-form-item v-if="false" label="图标" label-width="150px">
            <span class="icon iconfont" :class="menu.menuIcon"></span>
            <IconDialog @selected="icons" style="display:inherit" />
          </ht-form-item>
          <ht-form-item label="排序" label-width="150px">
            <ht-input
              name="menu-sn"
              v-model="menu.sn"
              autocomplete="off"
              validate="required|numeric"
            ></ht-input>
          </ht-form-item>
          <ht-form-item
            v-if="!isHref"
            label="activeTab"
            label-width="150px"
            title="三级菜单默认显示的tab"
          >
            <ht-input
              name="menu-icon"
              v-model="menu.activeTab"
              autocomplete="off"
              style="width:400px"
            ></ht-input>
          </ht-form-item>
          <ht-form-item v-if="isHref" label="注意事项" label-width="150px">
            <div style="color:red;width:400px;">
              添加外部三级菜单时“外部Url地址”不需要填写。
            </div>
          </ht-form-item>
          <br />
          <ht-form-item
            label="标签页风格"
            label-width="150px"
            title="默认使用菜单配置 菜单没有配置， 则使用全局配置， 全局配置也没有则使用默认样式"
          >
            <el-radio-group v-model="tabsStyle.tabType">
              <el-radio-button label="card">选项卡样式</el-radio-button>
              <el-radio-button label>默认样式</el-radio-button>
              <el-radio-button label="border-card">卡片化</el-radio-button>
              <el-radio-button label="_blank" v-if="isHref"
                >外链新窗口</el-radio-button
              >
            </el-radio-group>
          </ht-form-item>
          <el-row class="flowOptionSeciton">
            <!-- 流程弹窗 -->
            <ht-form-item label="关联流程类型" label-width="150px">
              <ht-radio
                v-model="flowTypeOption"
                :options="[
                  { key: 1, value: '流程分类' },
                  { key: 0, value: '流程' }
                ]"
              />
            </ht-form-item>
            <el-button
              type="primary"
              size="mini"
              icon="el-icon-plus"
              @click="showflowDialog"
              >选择</el-button
            >
            <el-table :data="flowData" border style="width: 50%">
              <el-table-column
                :label="flowTypeOption === 1 ? '流程分类名称' : '流程名称'"
                prop="defName"
                align="center"
              >
              </el-table-column>

              <el-table-column label="操作" width="280" align="center">
                <template slot-scope="scope">
                  <el-button
                    type="danger"
                    icon="el-icon-delete"
                    @click="handleDel(scope.row, scope.$index)"
                    >删除</el-button
                  >
                </template>
              </el-table-column>
            </el-table>
            <!-- 分类对话框  -->
            <eip-sys-type-dialog
              ref="flowTypeDialog"
              name="flowTypeDialog"
              show-checkbox
              type-key="FLOW_TYPE"
              @onConfirm="dialogOnConfirm"
            ></eip-sys-type-dialog>
            <!-- 流程选择对话框  -->
            <eip-flow-dialog
              ref="eipFlowDialog"
              name="eipFlowDialog"
              @onConfirm="dialogOnConfirm"
              append-to-body
            />
          </el-row>
          <el-table :data="menu.sysMethods" style="width: 100%">
            <el-table-column prop="name" label width="180">
              <template slot="header">
                <el-button
                  type="primary"
                  size="mini"
                  icon="el-icon-plus"
                  circle
                  @click="addSysMethods"
                  title="添加接口"
                ></el-button
                >请求方法描述
              </template>
              <template slot-scope="scope">
                <ht-input
                  v-model="scope.row.name"
                  autocomplete="off"
                  validate="required"
                  placeholder="方法描述"
                ></ht-input>
              </template>
            </el-table-column>
            <el-table-column prop="alias" label="别名" width="180">
              <template slot-scope="scope">
                <ht-input
                  v-model="menu.sysMethods[scope.$index].alias"
                  :model-expression="
                    'menu.sysMethods[' + scope.$index + '].alias'
                  "
                  v-pinyin="menu.sysMethods[scope.$index].name"
                  autocomplete="off"
                  validate="required|alpha_dash"
                  placeholder="唯一别名"
                ></ht-input>
              </template>
            </el-table-column>
            <el-table-column
              prop="requestUrl"
              label="后台请求地址"
              width="auto"
            >
              <template slot-scope="scope">
                <ht-input
                  v-model="scope.row.requestUrl"
                  style="width:90%"
                  autocomplete="off"
                  validate="required"
                  placeholder="请输入后台请求地址"
                ></ht-input>
                <el-button
                  type="danger"
                  icon="el-icon-delete"
                  circle
                  @click="removeSysMethod(scope.row)"
                ></el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-form>
      </el-main>
    </el-container>
    <el-dialog
      width="400px"
      top="8vh"
      title="菜单移动"
      :visible="handleDialog"
      :before-close="handleClose"
      :close-on-click-modal="false"
      append-to-body
    >
      <el-scrollbar>
        <ht-tree
          style="height: 500px;"
          :data="treeMenuData"
          :props="defaultMenuProps"
          @node-click="handleMenuNodeClick"
          :expand-on-click-node="false"
          ref="htTypeTree"
        ></ht-tree>
      </el-scrollbar>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="handleSave">确 定</el-button>
        <el-button @click="handleClose">取 消</el-button>
      </div>
    </el-dialog>
    <el-container v-show="!editMenuFormVisible">
      <div class="form-empty">请选择一个菜单进行操作</div>
    </el-container>
  </el-container>
</template>
<script>
import portalApi from "@/api/portal.js";
const HtMenuManager = () => import("@/components/system/HtMenuManager.vue");
const EipSysTypeSelector = () =>
  import("@/components/selector/EipSysTypeSelector.vue");
import IconDialog from "@/components/dialog/IconDialog.vue";
import eipSysTypeDialog from "@/components/dialog/EipSysTypeDialog.vue";
import eipFlowDialog from "@/components/dialog/EipFlowDialog.vue";

export default {
  name: "MenuManager",
  components: {
    HtMenuManager,
    IconDialog,
    eipSysTypeDialog,
    eipFlowDialog
  },
  data() {
    return {
      isHref: false,
      editMenuFormVisible: false,
      treeMenuData: [],
      defaultMenuProps: {
        children: "children",
        label: "name"
      },
      treeData: [],
      defaultProps: {
        children: "children",
        label: "name"
      },
      data: [],
      pageResult: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      handleDialog: false,
      dialogVisible: false,
      menu: {
        alias: "",
        tabsStyle: "",
        sysMethods: [],
        open: true,
        href: "",
        relevantFlow: "[]"
      },
      tabsStyle: { tabType: null },
      currentNodeData: {},
      flowTypeOption: 1,
      flowData: [],
      flowObj: {
        flowType: [],
        flow: []
      }
    };
  },
  watch: {
    flowObj: {
      handler(val) {
        if (this.flowTypeOption === 1) {
          this.flowData = this.flowObj.flowType;
        } else {
          this.flowData = this.flowObj.flow;
        }
        this.menu.relevantFlow = JSON.stringify(this.flowObj);
      },
      deep: true
    },
    flowTypeOption(val) {
      if (val === 1) {
        this.flowData = this.flowObj.flowType;
      } else {
        this.flowData = this.flowObj.flow;
      }
    }
  },
  mounted() {},
  methods: {
    //移动菜单确认事件
    handleSave() {},
    handleMenuNodeClick(node) {},
    handleClose() {
      this.handleDialog = false;
    },
    icons(icon) {
      this.menu.menuIcon = icon;
    },
    async handleNodeClick(data) {
      if (data.href) {
        this.isHref = true;
      } else {
        this.isHref = false;
      }
      this.getEditData(data);
      this.currentNodeData = data;
    },
    menuAction(command) {
      if (command.action == "addHref") {
        this.isHref = true;
      } else if (command.action == "edit" && command.href) {
        this.isHref = true;
      } else {
        this.isHref = false;
      }
      this.action = command.action;
      this.editMenuFormVisible = false;
      let node = command.node;
      let data = command.data;
      let action = command.action;
      this.currentNodeData = data;
      this.menu = {
        ...this.menu,
        ...{
          href: "",
          name: "",
          alias: "",
          menuIcon: "",
          sn: "",
          activeTab: "",
          tabsStyle: "",
          sysMethods: []
        }
      };
      const this_ = this;
      const key =
        Date.parse(new Date()) + "_" + Math.ceil(Math.random() * 99999);
      switch (action) {
        case "add":
          this.menu.id = "";
          this.menu.parentId = data.id;
          this.menu.path = data.path;
          this.editMenuFormVisible = true;
          this.tabsStyle = { tabType: null };
          break;
        case "addHref":
          this.menu.alias = "href/template/" + key;
          this.menu.id = "";
          this.menu.parentId = data.id;
          this.menu.path = data.path;
          this.editMenuFormVisible = true;
          this.tabsStyle = { tabType: null };
          break;
        case "edit":
          this.getEditData(data);
          break;
        case "delete":
          this.$confirm(`是否删除菜单[${data.name}]?`, "提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "success"
          })
            .then(() => {
              this.removeMenuById(data.id);
            })
            .catch(() => {});

          break;
        case "moveto":
          portalApi.getMenuTree().then(data => {
            this_.handleDialog = true;
            this_.treeMenuData = data;
          });
          // this.$message("暂未提供该功能");

          break;
        default:
          break;
      }
    },
    getEditData(data) {
      this.editMenuFormVisible = false;
      this.$http
        .get("${portal}/sys/sysMenu/v1/getJson?id=" + data.id)
        .then(response => {
          if (response.data.relevantFlow !== null) {
            this.flowObj = JSON.parse(response.data.relevantFlow);
          } else {
            this.flowObj = {
              flowType: [],
              flow: []
            };
          }
          this.menu = response.data;
          this.editMenuFormVisible = true;
          this.$validator.validate();
          if (this.menu.tabsStyle) {
            this.tabsStyle = JSON.parse(this.menu.tabsStyle);
          } else {
            this.tabsStyle = { tabType: null };
          }
        });
    },
    removeMenuById(id) {
      portalApi.removeMenuById(id).then(
        data => {
          this.$refs.htMenuManager.$refs.htMenuTree.loadData();
          this.$message({
            showClose: true,
            message: "删除成功",
            type: "success"
          });
        },
        error => {}
      );
    },
    beforeSaveData() {
      if (this.tabsStyle.tabType) {
        this.menu.tabsStyle = JSON.stringify(this.tabsStyle);
      }
    },
    afterSaveData() {
      let msg = "是否继续添加下级菜单?";
      if (this.menu.id) {
        msg = "是否继续编辑菜单?";
      }
      this.$confirm(msg, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "success"
      })
        .then(() => {
          if (!this.menu.id) {
            this.menu = {
              ...this.menu,
              ...{
                href: "",
                name: "",
                alias: "",
                menuIcon: "",
                tabsStyle: "",
                sn: "",
                activeTab: "",
                sysMethods: []
              }
            };
          }
        })
        .catch(() => {
          if (!this.menu.id) {
            this.menu = {
              ...this.menu,
              ...{
                href: "",
                name: "",
                alias: "",
                menuIcon: "",
                sn: "",
                activeTab: "",
                tabsStyle: "",
                sysMethods: []
              }
            };
          }
          this.editMenuFormVisible = false;
        });
      this.$refs.htMenuManager.$refs.htMenuTree.loadData();
    },
    addSysMethods() {
      this.menu.sysMethods.push({ name: "", alias: "", requestUrl: "" });
    },
    removeSysMethod(row) {
      this.menu.sysMethods.remove(row);
    },
    dialogOnConfirm(data, name) {
      if (name == "eipFlowDialog") {
        data.forEach(element => {
          let isEquals = false;
          this.flowObj.flow.forEach(item => {
            if (!isEquals && item.defKey == element.defKey) {
              isEquals = true;
            }
          });

          if (!isEquals) {
            this.flowObj.flow.push({
              defName: element.name,
              defKey: element.defKey
            });
          }
        });
      }

      if (name == "flowTypeDialog") {
        data.forEach(element => {
          let isEquals = false;
          this.flowObj.flowType.forEach(item => {
            if (!isEquals && item.defKey == element.id) {
              isEquals = true;
            }
          });

          if (!isEquals) {
            this.flowObj.flowType.push({
              defName: element.name,
              defKey: element.id
            });
          }
        });
      }
    },
    showflowDialog() {
      this.flowTypeOption === 1
        ? this.$refs.flowTypeDialog.showDialog()
        : this.$refs.eipFlowDialog.showDialog();
    },
    handleDel(row, index) {
      if (this.flowTypeOption === 1) {
        this.flowObj.flowType.splice(index, 1);
      } else {
        this.flowObj.flow.splice(index, 1);
      }
    }
  }
};
</script>

<style lang="scss" scoped>
>>> .error-small {
  color: #f56c6c;
  font-size: 12px;
  line-height: 1;
  padding-top: 0;
  margin-top: 0;
  position: absolute;
  top: 80%;
  left: 0;
}
>>> .el-table td,
th {
  padding: 13px 0;
}

>>> .el-form-item__content {
  width: 250px;
}
>>> .el-radio-group {
  line-height: 1 !important;
}
.form-empty {
  position: absolute;
  text-align: center;
  width: 300px;
  font-size: 20px;
  top: 200px;
  left: 50%;
  margin-left: -150px;
  color: #ccc;
}
.flowOptionSeciton {
  padding-bottom: 15px;
}
</style>
