import { ref, computed } from "vue-demi";
export function useFlowActionModel(modelKey) {
  // TODO: 根据流程详情确认模块是否使用
  const models = computed(() => {
    let config = {
      flowAction: {
        show: true,
        noCommit: false
      },
      flowRecord: {
        show: true
      },
      flowDiagram: {
        show: true
      }
    };
    if (modelKey.value === "AZFKLC") {
      config.flowAction.noCommit = true;
      config.flowRecord.show = false;
      config.flowDiagram.show = false;
    }
    return config;
  });

  return {
    models
  };
}

export function useSumAccumulation() {}

export function useApplyEsRecord() {}

export function useProcessEsList() {}

export function useOrgSumAcumulation() {}
