<template>
  <el-dialog
    class="edit-bpmn-dialog bpmn-dialog"
    :visible.sync="dialogVisible"
    width="100%"
    top="0"
    :before-close="handleClose"
    @closed="onClosed"
    append-to-body
  >
    <el-header slot="title" height="40px" class="bpmn-dialog__header">
      <el-page-header @back="handleClose" content="流程设计">
        <template #content>
          <el-button-group>
            <el-button type="primary"
                       icon="el-icon-edit-outline"
                       @click="handlePaneClick('defDesign')"
                       :style="{color: activeName === 'defDesign' ? '#ff771c' : '#FFFFFF'}">流程设计</el-button>
            <el-button type="primary"
                       icon="el-icon-tickets"
                       @click="handlePaneClick('versionManage')"
                       :style="{color: activeName === 'versionManage' ? '#ff771c' : '#FFFFFF'}">版本管理</el-button>
          </el-button-group>
        </template>
      </el-page-header>
      <el-breadcrumb separator=">" style="color: #fff;">
        <el-breadcrumb-item>{{ defNameAndVersionTitle }}</el-breadcrumb-item>
      </el-breadcrumb>
      <el-dropdown style="margin-left: 30px" @command="onSwitch" type="primary" placement="bottom-end">
        <span class="version-show">快速切换版本</span>
        <i class="el-icon-arrow-down el-icon--right version-icon"></i>
        <el-dropdown-menu slot="dropdown">
          <el-dropdown-item v-for="(item, index) in versionList"
                            :key="index"
                            :command="item">
            <span>版本：{{ item.version }}</span>
            <el-tag effect="plain"
                    :type="item.versionType === 'MASTER'? 'success' : 'info'">{{item.versionType === 'MASTER'? '主版本': '非主版本' }}</el-tag>
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </el-header>
    <el-container>
      <el-main style="width: calc( 100% - 200px); margin: 0;padding: 0;height: calc( 100vh - 40px);">
        <FlowVersionList
            ref="flowVersionList"
            v-show="activeName === 'versionManage'"
            :model-key="modelKey"
            @on-switch="onSwitch"
            @load="onLoadList"
        />
        <BpmEditor
            v-if="activeName === 'defDesign'"
            ref="bpmEditor"
            :model-info="flowModelInfo"
            @close-def-manager="handleClose"
            @save-process-json="saveProcessJson"
            @publish-bpmn-process="publicBpmnProcess"
            @publish-new-process="createNewVersion"
            @on-render-finish="onRenderFinish"
            @update-bpmn-xml="updateBpmnXml"
        />
      </el-main>
    </el-container>
  </el-dialog>
</template>

<script>
import { EventBus } from '@/helper/eventBus';
import BpmEditor from '../BpmEditor';
import { ModelInfo } from '../../../api';
import FlowVersionList from '../FlowVersionList';
import { Base64 } from 'js-base64';

export default {
  name: 'edit-bpm-dialog',
  components: {
    BpmEditor,
    FlowVersionList,
  },
  props: {
    modelInfo: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      dialogVisible: false,
      curSelectDefId: '',
      isShowSubFlowSet: false,
      flowModelInfo: null,
      // newFlowModelInfo: null,
      flowModelInfoId: null,
      versionList: [],
      activeName: '',
      defNameAndVersionTitle: '',
      loading: '',
      modelKey: '',
    };
  },
  watch: {
    flowModelInfo: {
      deep: true,
      handler(val) {
        // console.log(JSON.stringify(val))
      },
    },
  },
  created() {
    this.show(this.modelInfo)
  },
  mounted() {
    // EventBus.$on('on:config-update', this.onUpdateConfigData);
    EventBus.$on('init-finished', this.onInitFinished);
  },
  beforeDestroy() {
    EventBus.$off(['init-finished']);
  },
  methods: {
    show(modelInfo) {
      this.defNameAndVersionTitle = null;
      window.bpmnInstances = null;
      this.dialogVisible = true;
      this.flowModelInfo = null;
      this.modelKey = modelInfo.modelKey;
      this.flowModelInfoId = modelInfo.id;
      this.activeName = 'defDesign';
      this.loading = this.__Loading();
      setTimeout(async () => {
        const bpmn = await this.$refs.bpmEditor.$refs.processDesigner.initBpmnModeler();
        await this.onInitFinished(bpmn);
      }, 300);
    },
    async onInitFinished(bpmn) {
      this.flowModelInfo = await this.getFlowModelInfo(this.flowModelInfoId).finally(() => this.loading.close());
      this.defNameAndVersionTitle = `【${this.flowModelInfo.tenantId}】 ${this.flowModelInfo.name}(版本：${this.flowModelInfo.version})`;
      if (!this.flowModelInfo) {
        this.dialogVisible = false;
        return;
      }
      await this.$refs.bpmEditor.initFinished(bpmn, this.flowModelInfo, (modelInfo) => {
        this.flowModelInfo = modelInfo;
      });
    },
    onRenderFinish() {
      this.loading && this.loading.close();
    },
    // 获取当前模型
    async getFlowModelInfo(id) {
      if (!id) return false;
      return await this.$request()
        .get(ModelInfo.get.replace('{modelId}', id))
        .then(({ status, data, message }) => {
          if (!status || !data || !data.bpmnXml) {
            this.__Error(message);
            return false;
          }
          data.defConfigData = JSON.parse(data.defConfigData || '{}');
          return data;
        });
    },
    // 更新bpmnXml
    updateBpmnXml() {
      this.$request().get(ModelInfo.get.replace('{modelId}', this.flowModelInfoId)).then(({ status, data, message }) => {
        if (!status || !data || !data.bpmnXml) {
          this.__Error(message);
          return false;
        }
        this.flowModelInfo.bpmnXml = data.bpmnXml
        this.$refs.bpmEditor.modeler.importXML(data.bpmnXml)
      })
    },
    handleClose() {
      this.dialogVisible = false;
      window.bpmnInstances = null;
      this.$refs.bpmEditor && this.$refs.bpmEditor.modeler && this.$refs.bpmEditor.modeler.destroy();
    },
    handlePaneClick(activeName) {
      this.activeName = activeName
      if (this.activeName === 'defDesign') {
        this.show(this.flowModelInfo);
        if (process.env.NODE_ENV === 'development') {
          console.info(this.flowModelInfo);
        }
      }
    },
    handlePaneRemove(data) {
      this.activeName = 'defDesign';
      this.flowConfigShouldRefresh = true;
      this.isShowSubFlowSet = false;
    },
    // 保存当前版本
    async saveProcessJson(bpmnXml, bpmnModeler) {
      if (!bpmnXml) return;
      const loadingInstance = this.__Loading( '保存中...');
      // 这里要处理，defConfigData中会存在bpmnXml不存在的节点，需要剔除
      const elementRegistry = bpmnModeler.get('elementRegistry');
      const elementsIds = Object.keys(elementRegistry._elements).filter((id) => (id.indexOf('Activity') !== -1));
      const originDefConfigData = {};
      elementsIds.map((id) => {
        originDefConfigData[id] = {};
      });

      const originDefConfigDataKeys = Object.keys(originDefConfigData);
      const defConfigDataKeys = Object.keys(this.flowModelInfo.defConfigData || {});

      // 存在defConfigDataKeys 比 originDefConfigData 多的情况
      const diffKey = defConfigDataKeys.filter((key) => !originDefConfigDataKeys.includes(key) && key.indexOf('Activity') !== -1);
      try {
        if(diffKey.length){
          const res = await this.$confirm(`当前流程中存在节点已被删除，是否删除？(${diffKey.join(',')})`)
          if(res === 'confirm') {
           diffKey.map((key) => {
              delete this.flowModelInfo.defConfigData[key];
           })
          }
        }
      } catch (error) {
       // do nothing
      }


      const data = {
        id: this.flowModelInfo.id,
        name: this.flowModelInfo.name,
        modelKey: this.flowModelInfo.modelKey,
        category: this.flowModelInfo.category,
        description: this.flowModelInfo.description,
        defConfigData: Base64.encode(JSON.stringify(this.flowModelInfo.defConfigData || {})),
        bpmnXml,
      };
      const { status, message } = await this.$request()
        .post(ModelInfo.modifyModelAndSetBpmn, data)
        .finally(() => {
          loadingInstance.close();
        });
      // 重新更新bpmnXml
      await this.updateBpmnXml();

      if (status) {
        this.__Success('保存成功！');
        return this.$emit('update');
      }
      return this.__Error(message || '未知错误！');
    },
    // 发布当前流程
    async publicBpmnProcess() {
      const url = ModelInfo.deploy.replace('{modelId}', this.flowModelInfo.id);
      const loadingInstance = this.__Loading( '发布中...');
      const { status, message } = await this.$request().post(url, {});
      loadingInstance.close();
      if (status) {
        this.$emit('update');
        return (this.dialogVisible = false);
      }
      return this.__Error(message);
    },
    // 创建模型新版本
    async createNewVersion(bpmnXml) {
      if (!bpmnXml) return;
      const data = {
        originVersionModelId: this.flowModelInfo.id,
        name: this.flowModelInfo.name,
        modelKey: this.flowModelInfo.modelKey,
        description: this.flowModelInfo.description,
        tenantId: this.flowModelInfo.tenantId,
        category: this.flowModelInfo.category,
        defConfigData: Base64.encode(JSON.stringify(this.flowModelInfo.defConfigData)),
        bpmnXml,
      };
      console.log('创建模型新版本', data);
      const loadingInstance = this.__Loading( '正在创建模型新版本...');
      const { status, message } = await this.$request().post(ModelInfo.createNewVersion, data);
      loadingInstance.close();
      if (status) {
        this.activeName = 'versionManage';
        return this.__Success( '新增成功！');
      }
      return this.__Error(message);
    },
    onSwitch(item) {
      this.activeName = '';
      const loading = this.$loading()
      setTimeout(() => {
        this.flowModelInfoId = item.id;
        this.show(item);
        loading.close()
      }, 300)
    },
    onLoadList(list) {
      this.$emit('update', list)
      this.versionList = list
    },
    onClosed() {
      this.$emit('returnValue', 'update')
      this.$emit('close', 'update')
    }
  },
};
</script>
<style lang="scss" scoped>
.edit-bpmn-dialog{
  height: 100vh;
  background-color: #ffffff;
  overflow: hidden;
  margin: 0 !important;
  padding: 0 !important;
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
  :hover {
    font-weight: 600;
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
</style>
