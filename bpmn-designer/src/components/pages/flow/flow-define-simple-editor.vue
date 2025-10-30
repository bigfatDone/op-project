<script>
import {Process} from "@/api";
import ManageFlowDefineSimple from "@/components/flow/ManageFlowDefineSimple.vue";
import fa from "element-ui/src/locale/lang/fa";
export default {
  name: "flow-define-simple-editor",
  components: {ManageFlowDefineSimple},
  props: {
    color: {
      type: String,
      default: '#4b63c1',
    },
    isEditor: {
      type: Boolean,
      default: false,
    },
    procdefId: {
      type: [String, Number],
      default: '',
    },
    formPermissionUrl: String,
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
  created() {
    this.show(this.$route.query.procdefId)
  },
  computed: {
    fa() {
      return fa
    },
    isEditorValue() {
      return this.isEditor || this.$route.query.isEditor === '1';
    }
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
}
</script>

<template>
  <div style="width: 100%;height: 100%;">
    <ManageFlowDefineSimple
      canvas-height="100vh"
      canvas-width="100vw"
      :is-editor="isEditorValue"
      status
      :isRootNodeFormConfigSwitch="false"
      :isFormAuthConfig="false"
      :isNodeFormConfigShow="false"
      :isReadUserConfigShow="false"
      :isNodeAttributesConfigShow="false"
      ref="editFlowDefine"
      :procdef-id="procdefId"
      @handle-success="onHandleSuccess"
      @handle-error="(message) => $emit('handle-error', message)"
      @update-title="updateTitle"
      @error="handleClose">
      <template #title>
        <span style="color: #4b63c1; font-size: 14px;padding-left: 10px">{{defNameAndVersionTitle}}</span>
      </template>
    </ManageFlowDefineSimple>
  </div>
</template>

<style scoped lang="scss">
::v-deep {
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
</style>
