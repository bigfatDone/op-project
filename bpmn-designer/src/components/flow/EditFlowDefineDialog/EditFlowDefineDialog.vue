<template>
  <el-dialog
    class="edit-flow-define-dialog bpmn-dialog"
    :visible.sync="dialogVisible"
    width="100%"
    top="0"
    :before-close="handleClose"
    @closed="onClose"
    fullscreen
    append-to-body
    destroy-on-close
  >
    <template #title>
      <el-header slot="title" height="40px">
        <el-page-header :content="`流程定义编辑`" @back="handleClose"></el-page-header>
        <el-breadcrumb separator=">" style="margin-left: 20px; color: #fff">
          <el-breadcrumb-item style="color: #ff7f26 !important">{{defNameAndVersionTitle}}</el-breadcrumb-item>
        </el-breadcrumb>
        <el-dropdown style="margin-left: 30px" @command="onSwitch" type="primary" placement="bottom-end">
          <span class="version-show">快速切换版本</span>
          <i class="el-icon-arrow-down el-icon--right version-icon"></i>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item v-for="(item, index) in versionList"
                              :key="index"
                              :command="item">
              <span>版本：{{ item.key }}</span>
              <el-tag effect="plain"
                      :type="item.versionType === 'MASTER'? 'success' : 'info'">{{item.versionType === 'MASTER'? '主版本': '非主版本' }}</el-tag>
            </el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </el-header>
    </template>
    <manage-flow-define
        canvas-height="100vh"
        canvas-width="100vw"
        is-editor
        status
        isPreviewConfig
        :is-form-auth-config="isEditor"
        is-all-form-config-switch
        is-root-node-form-config
        is-node-button-config
        is-other-config
        is-can-script
        ref="editFlowDefine"
        :procdef-id="procdefId"
        @handle-success="onHandleSuccess"
        @handle-error="(message) => $emit('handle-error', message)"
        @update-title="updateTitle"
        @error="handleClose">
      <template #title><div style="height: 0;display: none;"></div></template>
    </manage-flow-define>
  </el-dialog>
</template>

<script>
import ManageFlowDefine from '../ManageFlowDefine';
import {Process} from "@/api";

export default {
  name: 'edit-flow-define-dialog',
  props: {
    color: {
      type: String,
      default: '#4b63c1',
    },
    isEditor: {
      type: Boolean,
      default: true,
    },
    procdefId: {
      type: [String, Number],
      default: '',
    },
    formPermissionUrl: String,
  },
  components: {
    ManageFlowDefine,
  },
  data() {
    return {
      dialogVisible: false,
      defNameAndVersionTitle: '',
      loading: '',
      versionList: []
    };
  },
  beforeDestroy() {
    console.log('beforeDestroy');
  },
  handleClose() {
    this.dialogVisible = false;
  },
  mounted() {
    this.show(this.procdefId)
  },
  methods: {
    async show(procdefId) {
      this.dialogVisible = true;
      setTimeout( () => {
        this.$refs.editFlowDefine.show(procdefId);
      }, 300);
      if (procdefId && procdefId.split('_').length >= 2) {
        const defKey = procdefId.split(':')[0]
        const modelKey = defKey.replace(/_\d$/,"")
        this.versionList = await this.loadData(modelKey)
      }
    },
    updateTitle(title = '') {
      this.defNameAndVersionTitle = title;
    },
    handleClose() {
      this.dialogVisible = false;
      if (window.bpmnInstances && window.bpmnInstances.modeler) {
        window.bpmnInstances.modeler.destroy();
        window.bpmnInstances = null;
      }
    },
    onHandleSuccess(data) {
      this.$emit('returnValue', data)
      this.$emit('close', data)
    },
    onClose() {
      this.$emit('returnValue', 'update')
      this.$emit('close', 'update')
    },
    onSwitch(item) {
      this.show(item.id)
    },
    // 加载流程列表
    async loadData(keyword) {
      const options = {
          keyword,
          pageNo: 1,
          pageSize: 100,
          orderDescs: [
          {
            col: 'DEPLOY_TIME_',
            desc: true,
          },
        ],
      }
      const loading = this.__Loading();
      const { status, data } = await this.$request()
        .post(Process.pageFindByCriteria, options)
        .finally(() => loading.close());
      return data?.records || [];
    },

  },
};
</script>
<style lang="scss" scoped>
.edit-flow-define-dialog{
  .process-panel {
    position: fixed;
    right: 0;
    top: 40px;
    height: 100%;
    background: #fff;
  }
  .bpmn-view {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    padding: 0 10px;
    &__canvas {
      flex: 1;
      height: 100%;
      position: relative;
      background: url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImEiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTTAgMTBoNDBNMTAgMHY0ME0wIDIwaDQwTTIwIDB2NDBNMCAzMGg0ME0zMCAwdjQwIiBmaWxsPSJub25lIiBzdHJva2U9IiNlMGUwZTAiIG9wYWNpdHk9Ii4yIi8+PHBhdGggZD0iTTQwIDBIMHY0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZTBlMGUwIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2EpIi8+PC9zdmc+')
      repeat !important;
      div.toggle-mode {
        display: none;
      }
    }
    svg {
      width: 100%;
      height: 100%;
      min-height: 100%;
      overflow: hidden;
    }
  }
}
::v-deep .el-dialog__header {
  height: 40px;
  box-sizing: border-box;
  padding: 0 20px 0 0;
  .el-header {
    display: flex;
    align-items: center;
    .el-page-header__left{
      margin-right: 20px;
    }
    .el-page-header__left,
    .el-page-header__content,
    .el-breadcrumb__inner{
      color: #FFFFFF;
      font-weight: 500;
      font-size: 14px;
    }
    .el-page-header__content{
      font-weight: 500;
    }
  }
  .el-dialog__headerbtn{
    top: 0;
    line-height: 40px;
    font-weight: 600;
    font-size: 18px;
  }
}
::v-deep .el-dialog__body {
  padding: 0;
  margin: 0;
}
.el-dropdown-menu__item + .el-dropdown-menu__item{
  border-top: dashed 1px rgba(75, 99, 193, 0.85);
  padding: 8px 10px;
  display: flex;
  justify-content: space-between;
}
.el-dropdown-menu__item{
  padding: 8px 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  span{
    padding-right: 15px;
  }
  ::v-deep .el-tag {
    border: none;
  }
}
.version-show{
  font-size: 14px;
  font-weight: bold;
  color: #FFFFFF;
  cursor: pointer;
}
.version-icon {
  color: #FFFFFF;
  cursor: pointer;
}
</style>
