import { DefineConfig, Form } from '@/api';
import { getBpmnNodeInstance } from '@/components/util';
import { EventBus } from '@/helper/eventBus';

export default {
  data() {
    return {
      nodeConfigButtonList: [],
      formAuthConfigData: [],
    };
  },
  async mounted() {
    await this.getButtons().catch(() => {});
    // 当全局表单切换，清除时，表单权限跟随初始化
    EventBus.$on('permission-update', (formKey) => {
      if (!this.modeler) return;
      const { _elements } = this.modeler.get('elementRegistry');
      // 忽略非用户任务节点
      const nodes = Object.keys(_elements).filter((key) => (key.indexOf('Activity') !== -1));
      if (!nodes || !Array.isArray(nodes) || !nodes.length) return;
      if (!formKey) {
        nodes.forEach(async (node) => {
          if (this.flowConfigData.defConfigData[node] && this.flowConfigData.defConfigData[node].permission) {
            this.flowConfigData.defConfigData[node].permission = [];
          }
        });
      } else {
        nodes.forEach(async (node) => {
          if (!this.flowConfigData.defConfigData[node]) {
            this.flowConfigData.defConfigData[node] = await this.getConfigInitData();
          }
          this.flowConfigData.defConfigData[node].permission = await this.getPermissionStructureByFormKey();
        });
      }
    });
  },
  destroyed() {
    this.$data.nodeConfigButtonList = null;
  },
  watch: {
    'flowConfigData.defConfigData': {
      deep: true,
      handler(val, oVal) {
        // console.log(Object.keys(val))
      },
    },
  },
  methods: {
    // 节点按钮配置信息
    async getButtons() {
      const { status, data } = await this.$request().get(DefineConfig.buttonList);
      if (status) this.$data.nodeConfigButtonList = data;
    },
    // 根据formKey获取权限列表
    async getPermissionStructureByFormKey() {
      const rootNodeConfig = this.flowModelInfo?.defConfigData[this.flowModelInfo?.configDataRootKey];
      if (!rootNodeConfig || !rootNodeConfig.form || !rootNodeConfig.form.pc) return [];
      const formKey = rootNodeConfig?.form?.pc?.formValue;
      if (!formKey) return [];
      const url = Form.getPermissionStructureByFmkAndClType;
      const { status, data } = await this.$request()
        .get(url, { clientType: 'PC', formKey });
      if (!status) return [];
      if (status) {
        return data.table;
      }
      return [];
    },
    async getConfigInitData() {
      const targetVNode = getBpmnNodeInstance.call(this);
      const permission = await this.getPermissionStructureByFormKey() || [];
      const buttonList = [targetVNode?.$data?.nodeConfigButtonList[0]];
      return {
        user: null,
        toReadUser: null,
        permission,
        buttonList,
        properties: {
          backNode: [],
          skipHistoryNode: false,
          isBatchCheck: false,
          isBatchReject: false,
          rejectionHandler: 'NODE_CURRENT', // 驳回后处理人
          extendProperties: ''
        },
      };
    },
  },
};
