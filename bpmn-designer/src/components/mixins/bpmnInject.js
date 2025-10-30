export default {
  inject: ['BPMN_DATA','isModel'],
  computed: {
    flowConfigData: {
      get() {
        if (!this.BPMN_DATA) return;
        return this.BPMN_DATA.flowConfigData;
      },
      set(val) {
        this.BPMN_DATA.flowConfigData = val;
        this.$set(this.BPMN_DATA, 'flowConfigData', val);
        console.log('::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::');
        console.log('::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::');
        console.log('::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::');
        console.log('::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::');
        console.log('::::::::::::::::set flowConfigData', this.BPMN_DATA.flowConfigData);
        console.log('::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::');
        console.log('::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::');
        console.log('::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::');
        console.log('::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::');
      },
    },
    defConfigData: {
      get() {
        if (!this.BPMN_DATA || !this.BPMN_DATA.flowConfigData) return;
        return this.flowConfigData.defConfigData;
      },
      set(val) {
        this.flowConfigData.defConfigData = val;
        this.$set(this.flowConfigData, 'defConfigData', val);
        console.log(':::::::::::::::::::::::::::::::::set defConfigData', this.flowConfigData.defConfigData);
      },
    },
    configDataRootKey: {
      get() {
        if (!this.BPMN_DATA || !this.BPMN_DATA.flowConfigData) return;
        return this.flowConfigData.configDataRootKey;
      },
      set(val) {
        this.flowConfigData.configDataRootKey = val;
        this.$set(this.flowConfigData, 'configDataRootKey', val);
        console.log(':::::::::::::::::::::::::::::::::set configDataRootKey', this.flowConfigData.configDataRootKey);
      },
    },
    rootNodeConfig: {
      get() {
        if (!this.BPMN_DATA || !this.BPMN_DATA.flowConfigData || !this.defConfigData) return;
        if (!this.defConfigData[this.configDataRootKey]) {
          this.defConfigData[this.configDataRootKey] = {};
          this.$set(this.defConfigData, this.configDataRootKey, {});
          console.log(':::::::::::::::::::::::::::::::::set init rootNodeConfig', this.defConfigData[this.configDataRootKey]);
        }
        return this.defConfigData[this.configDataRootKey];
      },
      set(val) {
        this.$set(this.flowConfigData.defConfigData, this.configDataRootKey, val);
        console.log(':::::::::::::::::::::::::::::::::set rootNodeConfig', this.defConfigData[this.configDataRootKey]);
        return this.defConfigData[this.configDataRootKey] = val;
      },
    },
    formKey: {
      get() {
        if (!this.rootNodeConfig || !this.rootNodeConfig.form || !this.rootNodeConfig.form.pc) return;
        return this.rootNodeConfig.form.pc.formValue;
      },
      set(val) {
        this.formKey = val;
        this.$set(this.rootNodeConfig.form.pc, 'formValue', val);
        console.log(':::::::::::::::::::::::::::::::::set formKey', this.rootNodeConfig.form.pc.formValue);
      },
    },
  },
  methods: {
    getNodeConfigByElementId(elementId) {
      if (!elementId) return;
      return this.defConfigData[elementId];
    },
  },
};
