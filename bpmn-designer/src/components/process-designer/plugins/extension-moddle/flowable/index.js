/*
 * @author igdianov
 * address https://github.com/igdianov/activiti-bpmn-moddle
 * */
import flowableModdleExtension from './flowableExtension';

export default {
  __init__: ['FlowableModdleExtension'],
  FlowableModdleExtension: ['type', flowableModdleExtension],
};
