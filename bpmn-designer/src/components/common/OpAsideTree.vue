<template>
  <div class="op-aside-tree">
    <el-aside
      :width="width"
      style="border-right: 1px solid #eee;height:100%;"
      v-show="asideShow"
    >
      <op-sys-type-tree
        class="ht-sys-type-tree"
        :type-key="typeKey"
        highlight-current
        ref="htSysTypeTree"
        :support-filter="supportFilter"
        :default-expand-all="isExpand"
        :show-checkbox="showCheckbox"
        :default-expanded-keys="defaultExpandedKeys"
        expand-on-click-node="false"
        @node-click="handleNodeClick"
        @check="check"
        @is-show-code="makeShowCode"
      >
        <span class="custom-tree-node" slot-scope="{ node, data }">
          <div style="width: 100%;display: flex;justify-content: flex-start;">
            <span
              style="color: #4b63c1;font-weight: 600;padding-right: 3px;"
              v-if="isCanShowCode"
              :title="data.code || data.appCode"
              >{{ data.code || data.appCode }}
            </span>
            <span style="text-align: left;" class="show-ellipsis" :title="node.label">{{ node.label }}</span>
          </div>
          <!--应级别可以添加标签-->
          <el-dropdown @command="handleCommand" v-if="data.canAction && supportEdit">
            <span class="el-dropdown-link">
              <i class="el-icon-more" title="更多操作" />
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item icon="el-icon-plus" :command="{ node: node, data, action: 'add' }"
                >添加</el-dropdown-item
              >
            </el-dropdown-menu>
          </el-dropdown>
          <!--标签级别别可以编辑和删除当前标签-->
          <el-dropdown @command="handleCommand" v-if="data.code && supportEdit">
            <span class="el-dropdown-link">
              <i class="el-icon-more" title="更多操作" />
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item
                icon="el-icon-edit"
                v-if="data.code"
                :command="{ node: node, data, action: 'edit' }"
                >编辑</el-dropdown-item
              >
              <el-dropdown-item
                icon="el-icon-delete"
                :command="{ node: node, data, action: 'delete' }"
                divided
                >删除</el-dropdown-item
              >
            </el-dropdown-menu>
          </el-dropdown>
        </span>
      </op-sys-type-tree>
      <el-footer height="60px" class="el-aside-footer" v-if="hasFooter && supportEdit">
        <el-switch
          class="footer"
          v-model="showCheckbox"
          active-text="多选"
          inactive-text="单选"
        ></el-switch>
      </el-footer>
    </el-aside>
    <div
      class="navbar-collapse"
      :class="{ 'navbar-collapse-right': !asideShow }"
      v-if="hasNavbarCollapse"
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
    <!-- 添加/编辑分类标签 -->
    <el-dialog
      :title="tagForm.id ? '编辑' : '添加'"
      :visible.sync="dialogVisible"
      width="30%"
      :before-close="handleClose"
    >
      <el-form>
        <el-form-item label="父节点" v-if="!tagForm.id">
          <el-input
            v-model="tagForm.appName"
            autocomplete="off"
            validate="required"
            disabled
          ></el-input>
        </el-form-item>
        <el-form-item label="分类名称">
          <el-input v-model="tagForm.tagName"></el-input>
        </el-form-item>
        <el-form-item label="分类Key">
          <el-input
            v-model="tagForm.code"
            :disabled="!!tagForm.id"
            autocomplete="off"
            :validate="{ required: true, alpha_num: true }"
            placeholder="请输入key"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="saveOrUpdate" type="primary">保存</el-button>
        <el-button @click="dialogVisible = false">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { Tag } from '@/api';
import opSysTypeTree from './OpSysTypeTree';

export default {
  name: 'op-aside-tree',
  components: {
    opSysTypeTree,
  },
  props: {
    width: {
      type: String,
      default: '240px',
    },
    typeKey: {
      type: String,
      default: '',
    },
    supportEdit: {
      type: Boolean,
      default: false,
    },
    supportFilter: {
      type: Boolean,
      default: true,
    },
    hasFooter: {
      type: Boolean,
      default: true,
    },
    hasNavbarCollapse: {
      type: Boolean,
      default: true,
    },
    defaultExpandedKeys: {
      type: Array,
      default() {
        return [];
      },
    },
  },
  computed: {
    navbarCollapseStyle() {
      if (this.asideShow) {
        return { left: `${parseInt(this.width)}px` };
      }
      return { left: '0px' };
    },
  },
  data() {
    return {
      asideShow: true,
      isExpand: false,
      isCanShowCode: false,
      showCheckbox: false,
      dialogVisible: false,
      tagForm: {
        tagName: '',
      },
      sysType: {
        children: [],
        isLeaf: 'N',
        struType: 1,
        typeKey: '',
        name: '',
      },
      parentSysType: {
        name: '',
      },
    };
  },
  mounted() {
    this.$validator = this.$root.$validator;
  },
  methods: {
    handleNodeClick(node) {
      this.$emit('node-click', node);
    },
    check(data, checkedObj) {
      this.$emit('check', data, checkedObj);
    },
    handleCommand({ data, action }) {
      switch (action) {
        case 'add':
          this.showDialog(data, action);
          break;
        case 'edit':
          this.showDialog(data, action);
          break;
        case 'delete':
          this.delSysType(data);
          break;
        case 'moveto':
          this.__Warning('暂未提供该功能');
          break;
        default:
          break;
      }
    },
    showDialog(data, action) {
      this.dialogVisible = true;
      if (data && action === 'add') {
        this.tagForm.id = '';
        this.tagForm.tagName = '';
        this.tagForm = { ...this.tagForm, ...data };
        this.tagForm.key = '';
      }
      if (data && action === 'edit') {
        this.tagForm = Object.assign(this.tagForm, data);
        this.tagForm.tagName = data.name;
      }
    },
    // 新建和编辑标签
    async saveOrUpdate() {
      const option = {
        appCode: this.tagForm.appCode || this.tagForm.appCodes[0],
        code: this.tagForm.code,
        name: this.tagForm.tagName,
        systemPlatform: 'miop-workflow',
      };
      if (!this.tagForm.id) {
        const loading = this.__Loading( '正在保存中...');
        const { status, message } = await this.$request().post(Tag.create, option);
        loading.close();
        if (!status) return this.__Error(message);
        this.__Success( '添加成功！');
        await this.$refs.htSysTypeTree.loadData();
        this.handleClose();
      } else {
        const loading = this.__Loading( '正在修改中...');
        option.id = this.tagForm.id;
        const { status, message } = await this.$request().put(Tag.modify, option);
        loading.close();
        if (!status) return this.__Error(message);
        this.__Success( '修改成功！');
        await this.$refs.htSysTypeTree.loadData();
        this.handleClose();
      }
    },
    delSysType(data) {
      this.$confirm(`是否确定删除 [${data.name}] ?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }).then(async () => {
        if (data.id) {
          const loading = this.__Loading( '正在删除...');
          const { status, message } = await this.$request().delete(
            Tag.delete.replace('{id}', data.id),
          );
          loading.close();
          if (!status) return this.__Error(message);
          this.__Success( '删除成功！');
          await this.$refs.htSysTypeTree.loadData();
          this.handleClose();
        }
      });
    },
    handleClose() {
      this.dialogVisible = false;
    },
    makeShowCode(status) {
      this.isCanShowCode = status;
    },
  },
};
</script>

<style lang="scss" >
.op-aside-tree{
  height:100%;
  padding-bottom: 30px;
  box-sizing: border-box;
  background: rgb(250, 250, 250);
  position: relative;
  .el-scrollbar__wrap::-webkit-scrollbar {
    display: none !important; /* Chrome Safari */
  }
  .ht-sys-type-tree {
    width: 100%;
    border-left: solid 1px #ededed;
    border-top: solid 1px #ededed;
    box-sizing: border-box;
    padding-bottom: 30px;
    .el-scrollbar__wrap{
      margin-left: 0 !important;
      margin-right: 0 !important;
      scrollbar-width: none;
    }
  }
}

</style>
<style lang="scss" scoped>
::v-deep div.tree-header {
  display: flex;
  align-items: center;
}
::v-deep .el-dropdown {
  display: none;
}
::v-deep .el-header {
  border-bottom: 1px solid #ccc;
  button {
    float: right;
    margin-left: 5px;
  }
}

::v-deep .el-tree-node__content:hover .el-dropdown {
  display: inline-block;
}

::v-deep .navbar-collapse {
  position: absolute;
  top: 30px;
  cursor: pointer;
}

::v-deep .navbar-collapse.navbar-collapse-right {
  top: 40%;
}

::v-deep .navbar-collapse:hover {
  transform: scale(1) translateY(2px);
}

::v-deep .navbar-collapse:hover .navbar-collapse-arrow {
  color: #333333;
}

::v-deep .navbar-collapse-arrow {
  position: relative;
  top: 38%;
  right: 15px;
  font-size: 18px;
  color: #a8a8a8;
}

::v-deep .navbar-collapse-bg {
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
  bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 240px;
  height: 60px;
  background-color: #ffffff;
}

.custom-tree-node {
  width: calc(100% - 40px);
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  padding-right: 8px;
  font-weight: 500;
  line-height: 30px;
}

.custom-tree-node i {
  visibility: hidden;
  font-weight: bold;
}

.custom-tree-node:hover i {
  visibility: visible;
}
</style>
