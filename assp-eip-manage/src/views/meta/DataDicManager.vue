<template>
  <el-container class="fullheight" style="border: 1px solid #eee">
    <div>
      <el-aside class="fullheight" :width="width" v-show="asideShow">
        <ht-sys-type-tree
          class="ht-sys-type-tree"
          :cat-id="catId"
          highlight-current
          ref="htDataDicTree"
          :support-filter="supportFilter"
          :default-expand-all="isExpand"
          expand-on-click-node="false"
          @node-click="handleNodeClick"
        >
          <span class="custom-tree-node" slot-scope="{ node, data }">
            <span class="show-ellipsis" :title="node.label">{{
              node.label
            }}</span>
            <span>
              <i
                class="el-icon-plus"
                title="添加"
                @click.stop="handleCommand({ node: node, data, action: 'add' })"
              />
              &nbsp;
              <i
                class="el-icon-delete"
                title="删除"
                @click.stop="
                  handleCommand({ node: node, data, action: 'delete' })
                "
              />
            </span>
          </span>
        </ht-sys-type-tree>
      </el-aside>

      <div
        class="navbar-collapse"
        :style="navbarCollapseStyle"
        @click="asideShow = !asideShow"
      >
        <div class="navbar-collapse-bg">
          <i
            class="navbar-collapse-arrow"
            :class="{
              'el-icon-arrow-left': asideShow,
              'el-icon-arrow-right': !asideShow
            }"
          ></i>
        </div>
      </div>
      <!-- 添加分类 -->
      <div class="editDialog" v-if="dialogVisible">
        <div class="dialogTitle">{{ title }}</div>
        <el-form :model="sysType" data-vv-scope="editSysTypeForm">
          <ht-form-item label="父节点" label-width="100px" v-if="!sysType.id">
            <ht-input
              v-model="parentSysType.name"
              autocomplete="off"
              validate="required"
              disabled
            ></ht-input>
          </ht-form-item>
          <ht-form-item label="分类名称" label-width="100px">
            <ht-input
              v-model="sysType.name"
              autocomplete="off"
              validate="required"
            ></ht-input>
          </ht-form-item>
          <ht-form-item label="分类Key" label-width="100px">
            <ht-input
              v-model="sysType.typeKey"
              autocomplete="off"
              :validate="{ required: true }"
              placeholder="请输入key"
            />
          </ht-form-item>
          <!-- <ht-form-item label="类型" label-width="100px">
            <ht-radio
              v-model="sysType.struType"
              :options="[{ key: 0, value: '平铺'}, { key: 1, value: '树形' }]"
            />
          </ht-form-item> -->
        </el-form>
        <div slot="footer" class="dialog-footer">
          <ht-submit-button
            :url="saveSysTypeUrl"
            :model="sysType"
            scope-name="editSysTypeForm"
            @after-save-data="afterSaveData"
            >{{ $t("eip.common.save") }}</ht-submit-button
          >
          <el-button @click="dialogVisible = false">取 消</el-button>
        </div>
      </div>

      <!-- 添加数据字典 -->
      <div class="editDialog" v-if="dicDialogVisible">
        <div class="dialogTitle">{{ dicTitle }}</div>
        <el-form :model="dicData" data-vv-scope="editDic">
          <ht-form-item label="项名称" label-width="100px">
            <ht-input
              v-model="dicData.name"
              autocomplete="off"
              validate="required"
            ></ht-input>
          </ht-form-item>
          <ht-form-item label="项值" label-width="100px">
            <ht-input
              v-model="dicData.key"
              autocomplete="off"
              validate="required"
              placeholder="请输入key"
            />
          </ht-form-item>
          <ht-form-item label="是否展示" label-width="100px">
            <el-radio-group v-model="dicData.isShow">
              <el-radio :label="0">否</el-radio>
              <el-radio :label="1">是</el-radio>
            </el-radio-group>
          </ht-form-item>
          <ht-form-item label label-width="100px"
            >当前数据字典中项值必须唯一</ht-form-item
          >
        </el-form>
        <div slot="footer" class="dialog-footer">
          <ht-submit-button
            :url="saveDicDataUrl"
            :model="dicData"
            scope-name="editDic"
            @after-save-data="afterSaveDicData"
            >{{ $t("eip.common.save") }}</ht-submit-button
          >
          <el-button @click="dicDialogVisible = false">取 消</el-button>
        </div>
      </div>
    </div>
    <el-container>
      <el-main class="fullheight">
        <el-scrollbar class="dic-data-scrollbar">
          <ht-tree
            :data="dicDatas"
            node-key="id"
            :props="defaultProps"
            :support-filter="false"
            :expand-on-click-node="false"
            :default-expand-all="isExpandDic"
            ref="dicDataTree"
            @node-click="handleDicClick"
          >
            <!-- 作用域插槽：插槽prop -->
            <span class="custom-tree-node" slot-scope="{ node, data }">
              <span class="show-ellipsis" :title="node.label"
                >{{ node.label }}
                <el-tag type="info" size="mini" v-if="!data.isShow"
                  >不展示</el-tag
                >
              </span>
              <span>
                <i
                  class="el-icon-plus"
                  title="添加"
                  @click.stop="
                    handleCommand({ node: node, data, action: 'dicAdd' })
                  "
                />
                &nbsp;
                <i
                  class="el-icon-delete"
                  title="删除"
                  @click.stop="
                    handleCommand({ node: node, data, action: 'dicDelete' })
                  "
                />
              </span>
            </span>
          </ht-tree>
        </el-scrollbar>
      </el-main>
    </el-container>
  </el-container>
</template>
<script>
import form from "@/api/form.js";

import styles from "@/assets/css/element-variables.scss";
const EipSysTypeSelector = () =>
  import("@/components/selector/EipSysTypeSelector.vue");
import portalApi from "@/api/portal.js";
const htSysTypeTree = () => import("@/components/common/HtSysTypeTree.vue");
export default {
  components: {
    htSysTypeTree
  },
  props: {
    width: {
      type: String,
      default: "300px"
    },
    supportFilter: {
      type: Boolean,
      default: true
    },
    catId: {
      type: Number,
      default: 5
    }
  },
  data() {
    return {
      dicData: {
        isShow: 1, // 默认展示
        key: "",
        name: "",
        parentId: "",
        typeId: ""
      },
      dicParentId: "", //存储数据字典父类id用于刷新数据字典树
      title: "添加数据字典分类",
      dicTitle: "添加数据字典",
      asideShow: true,
      isExpand: true,
      isExpandDic: true,
      dialogVisible: false,
      dicDialogVisible: false,
      sysType: {
        children: [],
        icon: "{}",
        isLeaf: "N",
        struType: 0,
        typeKey: "",
        name: ""
      },
      parentSysType: {
        name: ""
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
      bpmForm: {
        key: "",
        bos: "",
        desc: ""
      },
      dicDatas: []
    };
  },
  computed: {
    formDeleteUrl: function () {
      return `${window.context.uc}/form/form/v1/remove`;
    },
    navbarCollapseStyle: function () {
      if (this.asideShow) {
        return { left: parseInt(this.width) + "px" };
      }
      return { left: "0px" };
    },
    saveSysTypeUrl: function () {
      return `${window.context.portal}/sys/sysType/v1/save?parentId=${
        this.parentSysType.id
      }&isRoot=${this.parentSysType.parentId == 0 ? 1 : 0}&isPriNode=0`;
    },
    saveDicDataUrl: function () {
      return `${window.context.portal}/sys/dataDict/v1/save`;
    }
  },
  mounted() {},
  methods: {
    formatTreeData(jsonData) {
      var result = [],
        temp = {},
        i = 0,
        j = 0,
        len = jsonData.length;
      for (; i < len; i++) {
        temp[jsonData[i]["id"]] = jsonData[i]; // 以id作为索引存储元素，可以无需遍历直接定位元素
      }
      for (; j < len; j++) {
        var currentElement = jsonData[j];
        var tempCurrentElementParent = temp[currentElement["parentId"]]; // 临时变量里面的当前元素的父元素
        if (tempCurrentElementParent) {
          // 如果存在父元素
          if (!tempCurrentElementParent["children"]) {
            // 如果父元素没有chindren键
            tempCurrentElementParent["children"] = []; // 设上父元素的children键
          }
          tempCurrentElementParent["children"].push(currentElement); // 给父元素加上当前元素作为子元素
        } else {
          // 不存在父元素，意味着当前元素是一级元素
          result.push(currentElement);
        }
      }
      return result;
    },
    handleNodeClick(node) {
      console.log(node);
      this.dicLoadData(node.id);
      this.title = "编辑数据字典分类";
      let newDicdata = {};
      //克隆一个对象 以免数据与树动态绑定
      Object.assign(newDicdata, node);
      this.sysType = newDicdata;
      this.dialogVisible = true;
      this.dicDialogVisible = false;
    },
    handleDicClick(node) {
      console.log(node);
      let newDicdata = {};
      this.dicTitle = "编辑数据字典";
      //克隆一个对象 以免数据与树动态绑定
      Object.assign(newDicdata, node);
      this.dicData = newDicdata;
      this.dicDialogVisible = true;
      this.dialogVisible = false;
    },
    dicLoadData(id) {
      portalApi.getByTypeId(id).then(data => {
        if (data) {
          //数据转换成树 children格式
          this.dicParentId = id;
          this.dicDatas = this.formatTreeData(data);
        }
      });
    },
    syncTree() {
      this.$refs.htDataDicTree.loadData();
    },
    syncDicTree() {
      if (this.dicParentId) {
        this.dicLoadData(this.dicParentId);
      }
    },
    handleExpand() {
      this.isExpand = !this.isExpand;
      let elTree = this.$refs.htDataDicTree.$refs.htTree.$refs.elTree;
      for (var i = 0; i < elTree.store._getAllNodes().length; i++) {
        elTree.store._getAllNodes()[i].expanded = this.isExpand;
      }
    },
    handleExpandDic() {
      this.isExpandDic = !this.isExpandDic;
      let elTree = this.$refs.dicDataTree.$refs.elTree;
      for (var i = 0; i < elTree.store._getAllNodes().length; i++) {
        elTree.store._getAllNodes()[i].expanded = this.isExpandDic;
      }
    },
    handleCommand(command) {
      let node = command.node;
      let data = command.data;
      let action = command.action;
      switch (action) {
        case "add":
          this.dialogVisible = true;
          this.dicDialogVisible = false;
          this.dicTypeAdd = true;
          if (data) {
            this.sysType.id = "";
            this.sysType.name = "";
            this.sysType.typeKey = "";
            this.parentSysType = data;
            this.sysType.parentId = data.id;
            this.sysType.typeGroupKey =
              data.parentId == 0 ? data.typeKey : data.typeGroupKey;
          }
          break;
        case "delete":
          if (data.id) {
            this.dialogVisible = false;
            this.dicDialogVisible = false;
            let this_ = this;
            this.$confirm(`是否确定删除 [${data.name}] ?`, "提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning"
            }).then(() => {
              this_.$http
                .get(
                  "${portal}/sys/dataDict/v1/removeByTypeId?typeIds=" + data.id
                )
                .then(
                  resp => {
                    let data = resp.data;
                    if (data.state) {
                      this.$message({
                        type: "success",
                        message: data.message || "删除成功"
                      });
                      this.$refs.htDataDicTree.loadData();
                      this.syncDicTree();
                    } else {
                      this.$message.error(data.message || "删除失败");
                    }
                  },
                  error => {
                    this.$message.error(error || "删除失败");
                  }
                )
                .catch(() => {
                  this.dialogVisible = false;
                });
            });
          }
          break;
        case "dicAdd": //数据字典添加
          this.dicTitle = "添加数据字典";
          this.dicDialogVisible = true;
          this.dialogVisible = false;
          this.dicData = {
            name: "",
            key: "",
            isShow: 1, // 默认展示
            parentId: data.id,
            typeId: data.typeId
          };
          break;
        case "dicDelete":
          if (data.id) {
            this.dialogVisible = false;
            this.dicDialogVisible = false;
            this.$confirm(`是否确定删除 [${data.name}] ?`, "提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning"
            }).then(() => {
              portalApi
                .delDataDict(data.id)
                .then(
                  data => {
                    if (data.state) {
                      this.$message({
                        type: "success",
                        message: data.message || "删除成功"
                      });
                      this.syncDicTree();
                    } else {
                      this.$message.error(data.message || "删除成功");
                    }
                  },
                  error => {
                    this.$message.error(error || "删除失败");
                  }
                )
                .catch(() => {
                  this.dicDialogVisible = false;
                });
            });
          }
          break;
      }
    },
    handleClose() {
      this.dialogVisible = false;
    },
    afterSaveData() {
      this.$refs.htDataDicTree.loadData();
      if (this.sysType.id) {
        this.dialogVisible = false;
        return;
      }
      this.sysType.name = "";
      this.sysType.typeKey = "";
      // this.$confirm("是否继续?", "提示", {
      //   confirmButtonText: "确定",
      //   cancelButtonText: "取消",
      //   type: "success"
      // })
      //   .then(() => {})
      //   .catch(() => {
      //     this.dialogVisible = false;
      //   });
    },
    afterSaveDicData() {
      if (this.dicParentId) {
        this.dicLoadData(this.dicParentId);
      }
      if (this.dicData.id) {
        this.dicDialogVisible = false;
        return;
      }
      this.dicData.name = "";
      this.dicData.key = "";
      // this.$confirm("是否继续?", "提示", {
      //   confirmButtonText: "确定",
      //   cancelButtonText: "取消",
      //   type: "success"
      // })
      //   .then(() => {})
      //   .catch(() => {
      //     this.dicDialogVisible = false;
      //   });
    }
  }
};
</script>

<style lang="scss" scoped>
.el-main {
  padding: 0px;
}
>>> .navbar-collapse {
  position: absolute;
  top: 41%;
  cursor: pointer;
  z-index: 15000;
}

>>> .el-dropdown {
  display: none;
}

>>> .el-tree-node__content:hover .el-dropdown {
  display: inline-block;
}

>>> .navbar-collapse:hover {
  transform: scale(1.1) translateY(2px);
}

>>> .navbar-collapse:hover .navbar-collapse-arrow {
  color: #333333;
}

>>> .navbar-collapse-arrow {
  position: absolute;
  top: 38%;
  right: -3px;
  font-size: 18px;
  color: #a8a8a8;
}

>>> .navbar-collapse-bg {
  -webkit-transition: all 0.12s ease;
  height: 50px;
  border-bottom: 8px solid transparent;
  border-right: none;
  border-left: 12px solid #ebebeb;
  border-top: 8px solid transparent;
  opacity: 0.9;
}
.el-aside-footer {
  position: absolute;
  bottom: 21px;
}

>>> .custom-tree-node {
  width: calc(100% - 40px);
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
}

.custom-tree-node i {
  visibility: hidden;
  width: 16px;
  font-weight: bold;
}

.custom-tree-node:hover i {
  visibility: visible;
}

.dic-data-scrollbar {
  width: 300px;
  height: 100%;
  border-right: 1px solid #eee;
}

.dic-data-scrollbar >>> .el-scrollbar__wrap {
  overflow-x: hidden;
}
.editDialog {
  position: fixed;
  top: 50px;
  right: 0;
  width: 420px;
  height: 100%;
  padding: 80px 10px 0 40px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12), 0 0 6px rgba(0, 0, 0, 0.04);
  z-index: 9999;
  background-color: #fff;
}
.dialogTitle {
  box-sizing: border-box;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  padding-left: 20px;
  margin-bottom: 20px;
  border-bottom: 1px solid #eee;
  line-height: 60px;
  font-size: 18px;
  color: #303133;
}
.dialog-footer {
  padding-left: 220px;
}
>>> .el-icon-plus,
.el-icon-delete {
  font-size: 16px;
}
</style>
