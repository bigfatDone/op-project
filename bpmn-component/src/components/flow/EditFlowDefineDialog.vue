<template>
  <el-dialog
    :visible.sync="dialogVisible"
    width="100%"
    top="0"
    :before-close="handleClose"
    @closed="$emit('on-close')"
  >
    <el-header slot="title" :style="{ backgroundColor: color }">
      <el-page-header @back="handleClose" content="流程定义编辑"></el-page-header>
      <el-breadcrumb separator=">" style="margin-left: 20px; color: #fff">
        <el-breadcrumb-item :to="{ path: '/flowDefine' }">流程设计</el-breadcrumb-item>
        <el-breadcrumb-item style="color: #ff7f26 !important">{{
          defNameAndVersionTitle
        }}</el-breadcrumb-item>
      </el-breadcrumb>
    </el-header>
    <el-container>
      <el-main style="padding: 0">
        <div class="bpmn-view">
          <div class="h-full w-full bpmn-view__canvas" ref="canvas"></div>
        </div>
        <preference-panel
          ref="myPreferencePanel"
          :key="`penal-${reloadIndex}`"
          :bpmn-modeler="bpmnViewer"
          :config-data="currentConfigData"
          prefix="flowable"
          :is-only-read="true"
          class="process-panel"
        >
          <template #controlTop>
            <div key="file-control" class="tools">
              <el-button
                type="danger"
                size="small"
                plain
                v-if="currentConfigData && !currentConfigData.activable"
                @click="$emit('handle-action', currentConfigData, 'suspend')"
                >挂起</el-button
              >
              <el-button
                type="success"
                size="small"
                plain
                @click="$emit('handle-action', currentConfigData, 'active')"
                v-else
                >激活</el-button
              >
              <el-button type="primary" size="small" plain @click="saveDefConfigData"
                >保存</el-button
              >
            </div>
          </template>
        </preference-panel>
      </el-main>
    </el-container>
  </el-dialog>
</template>

<script>
import 'bpmn-js/dist/assets/diagram-js.css';
import 'bpmn-js/dist/assets/bpmn-font/css/bpmn.css';
import 'bpmn-js/dist/assets/bpmn-font/css/bpmn-codes.css';
import { DefineConfig, Process } from '@/api';
import BpmnViewer from 'bpmn-js/lib/Viewer';
const PreferencePanel = () => import('@/components/preference/PreferencePanel.vue');
import { EventBus } from '@/helper/eventBus';
import merge from 'lodash/merge';
export default {
  name: 'edit-flow-define-dialog',
  props: {
    color: {
      type: String,
      default: '#4b63c1'
    }
  },
  components: {
    PreferencePanel
  },
  data() {
    return {
      dialogVisible: false,
      curSelectDefId: '',
      isCurDefPublish: false,
      isShowSubFlowSet: false,
      activeName: '',
      defNameAndVersionTitle: '',
      loading: '',
      procdefId: '',
      modelKey: '',
      bpmnViewer: null,
      currentConfigData: null,
      formConfigData: null,
      reloadIndex: 0,
      events: ['element.click']
    };
  },
  mounted() {
    EventBus.$on('on:config-update', this.onUpdateConfigData);
    this.$once('hook:beforeDestroy', () => {
      if (this.bpmnViewer) this.bpmnViewer.destroy();
      this.$emit('destroy', this.bpmnViewer);
      this.bpmnViewer = null;
    });
  },
  beforeDestroy() {
    console.log('beforeDestroy');
    this.offEvents();
  },
  methods: {
    offEvents() {
      EventBus.$off(['on:config-update']);
    },
    async show(item, defNameAndVersionTitle) {
      this.defNameAndVersionTitle = defNameAndVersionTitle;
      this.procdefId = item.id;
      this.dialogVisible = true;
      this.currentConfigData = (await this.getConfigData(item.id)) || null;
      this.formConfigData = JSON.parse(JSON.stringify(this.currentConfigData || {}));
      this.init(this.currentConfigData.bpmnXml);
    },
    // 获取定义详情
    async getConfigData(processDefinitionId) {
      if (processDefinitionId) {
        this.loading = this.__Loading();
        return this.$request()
          .get(Process.configData.replace(`{processDefinitionId}`, processDefinitionId))
          .then(({ status, data, message }) => {
            if (!status || !data || !data.bpmnXml) {
              this.$message.error(message);
              return false;
            }
            data.defConfigData = JSON.parse(data.defConfigData || `{}`);
            return data;
          })
          .finally(() => this.loading.close());
      } else {
        this.$message.error('数据异常！');
        setTimeout(() => {
          this.dialogVisible = false;
        }, 1500);
        return false;
      }
    },
    // 初始化bpmn viewer
    init(bpmnXml) {
      this.bpmnViewer = new BpmnViewer({
        container: this.$refs.canvas,
        keyboard: {
          bindTo: window
        }
      });
      this.initListeners();
      this.createNewDiagram(bpmnXml);
    },
    // 事件监听初始化
    initListeners() {
      const EventBus = this.bpmnViewer.get('eventBus');
      const that = this;
      // 注册需要的监听事件, 将. 替换为 - , 避免解析异常
      this.events.forEach(event => {
        EventBus.on(event, function (eventObj) {
          let eventName = event.replace(/\./g, '-');
          // console.log('eventName', eventName);
          let element = eventObj ? eventObj.element : null;
          that.$emit(eventName, element, eventObj);
        });
      });
      // 监听元素点击 & save to store, key: currentElement
      EventBus.on('element.click', event => {
        // save current element object
        window.bpmnInstances['currentElement'] = event.element;
        // console.log('element.click', event.element.businessObject);
      });
    },
    // 导入渲染图形
    async createNewDiagram(xml) {
      try {
        await this.bpmnViewer.importXML(xml);
      } catch (e) {
        console.log(e.message, e.warnings);
      }
    },
    onRenderFinish() {
      this.loading && this.loading.close();
    },
    // 关闭窗口&销毁bpmn实例、消息监听
    handleClose() {
      this.bpmnViewer && this.bpmnViewer.destroy();
      this.dialogVisible = false;
      this.currentConfigData = null;
      this.offEvents();
    },
    // 保存当前定义配置信息
    async saveDefConfigData(procdefId) {
      if (!procdefId) return;
      let loadingInstance = this.__Loading('保存中...');
      const data = {
        procdefId: this.procdefId,
        defConfigData: JSON.stringify(this.formConfigData.defConfigData || {})
      };
      const { status, message } = await this.$request()
        .post(DefineConfig.modify, data)
        .finally(() => {
          loadingInstance.close();
        });

      if (!status) {
        return this.$message.error(message || '未知错误！');
      }
      await this.getConfigData(this.procdefId);
      this.$message.success('保存成功！');
      this.$emit('update');
    },
    // form update event
    onUpdateConfigData(item, action = '') {
      console.log('currentConfigData', this.currentConfigData);
      console.log('onUpdateConfigData', item);
      console.log('onUpdateConfigData', action);
      this.formConfigData = action === 'NEW' ? item : merge(this.formConfigData, item);
    }
  }
};
</script>
<style lang="scss" scoped>
::v-deep .el-dialog,
::v-deep .el-dialog__body {
  height: 100vh;
  overflow: hidden;
  margin: 0 !important;
  padding: 0 !important;
}

::v-deep .el-breadcrumb__item span {
  color: #ffffff !important;
  font-weight: 500;
}
::v-deep .el-breadcrumb__inner {
  color: #ffffff !important;
  font-weight: 600;
  font-size: 14px;
}
::v-deep .el-main {
  height: calc(100vh - 80px);
}

::v-deep {
  .el-header {
    color: #fff !important;
    display: flex;
    align-items: center;
    height: 60px !important;
  }
  .el-page-header__content {
    color: #fff !important;
  }
  .el-dialog__header {
    padding: 0 !important;
  }
  .el-dialog__header .el-dialog__headerbtn {
    top: 20px !important;
  }
}
.process-panel {
  position: fixed;
  right: 0;
  top: 60px;
  height: 100%;
  background: #fff;
  .tools {
    text-align: left;
    padding: 10px 20px;
    border-bottom: dashed 1px #ededed;
  }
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
</style>
