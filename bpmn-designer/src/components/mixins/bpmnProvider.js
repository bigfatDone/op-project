export default {
  data() {
    return {
      flowConfigData: {},
    };
  },
  provide() {
    const BPMN_DATA = {};
    Object.defineProperty(BPMN_DATA, 'flowConfigData', {
      enumerable: true,
      get: () => this.flowConfigData,
      set: (val) => this.flowConfigData = val,
    });
    return {
      updateFlowConfigData: this.flowConfigData,
      BPMN_DATA,
      isModel: this.mode && this.mode === 'model'
    };
  },
};
