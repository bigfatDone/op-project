export default [
  {
    bpmPluginDef: {
      pluginName: null,
      source: '',
      account: '',
      userName: '',
      var: null,
      extract: 'EXACT_NOEXACT',
      logicCal: 'OR',
    },
    description: '',
    pluginClass: 'com.hotent.bpm.plugin.usercalc.cusers.runtime.CusersPlugin',
    title: '用户',
    pluginXml:
      '<cusers xmlns="http://www.jee-soft.cn/bpm/plugins/userCalc/cusers" extract="no" logicCal="or" source=""/>',
    json: '',
    type: 'cusers',
  },
  {
    bpmPluginDef: {
      pluginName: null,
      posCode: null,
      posName: null,
      extract: 'EXACT_NOEXACT',
      logicCal: 'OR',
    },
    description: null,
    pluginClass: 'com.hotent.bpm.plugin.usercalc.position.runtime.PositionPlugin',
    title: '岗位',
    pluginXml:
      '<position xmlns="http://www.jee-soft.cn/bpm/plugins/userCalc/position" logicCal="or"  extract="no" posCode="null" posName="null" />',
    json: '',
    type: 'position',
  },
  {
    bpmPluginDef: {
      pluginName: null,
      orgCode: null,
      orgName: null,
      extract: 'EXACT_NOEXACT',
      logicCal: 'OR',
    },
    description: null,
    pluginClass: 'com.hotent.bpm.plugin.usercalc.org.runtime.OrgPlugin',
    title: '部门',
    pluginXml:
      '<org xmlns="http://www.jee-soft.cn/bpm/plugins/userCalc/org" logicCal="or"  extract="no" orgCode="null" orgName="null" />',
    json: '',
    type: 'org',
  },
  {
    bpmPluginDef: {
      pluginName: null,
      script: '',
      description: '',
      scriptId: '',
      params: '',
      extract: 'EXACT_NOEXACT',
      logicCal: 'OR',
    },
    description: '',
    pluginClass: 'com.hotent.bpm.plugin.usercalc.hrScript.runtime.HrScriptPlugin',
    title: '人员脚本',
    pluginXml:
      '<hrScript xmlns="http://www.jee-soft.cn/bpm/plugins/userCalc/hrScript"   logicCal="or" extract="no"><content><![CDATA[]]></content><description><![CDATA[]]></description><scriptId><![CDATA[]]></scriptId><params><![CDATA[]]></params></hrScript>',
    json: '',
    type: 'hrScript',
  },
];
