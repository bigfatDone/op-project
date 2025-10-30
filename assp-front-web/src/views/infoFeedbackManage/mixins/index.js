import infoFeedbackManage from "@/api/infoFeedbackManage";
export default {
  data() {
    return {
      // 参数库
      paramsTypeList: [
        { label: "系统字段", value: "SYSTEM" },
        { label: "公共字段", value: "PUBLIC" },
        { label: "业务字段", value: "BUSINESS" }
      ],
      paramsTypeDic: {
        SYSTEM: "系统字段",
        PUBLIC: "公共字段",
        BUSINESS: "业务字段"
      },
      // 信息模板
      templateTypeList: [{ label: "函告", value: "LETTER" }],
      infoTemplateConfigDic: {
        LETTER: "函告",
        ACTIVATED: "已启用",
        DEPRECATED: "已废弃",
        DRAFT: "草稿"
      },
      statusList: [
        { label: "已启用", value: "ACTIVATED" },
        { label: "已废弃", value: "DEPRECATED" },
        { label: "草稿中", value: "DRAFT" }
      ],
      needSealList: [
        { label: "是", value: 1 },
        { label: "否", value: 0 }
      ],
      // 信息发布
      infoTypeList: [
        { label: "函告", value: "NOTIFY" },
        { label: "业绩数据表", value: "REPORT" }
      ],
      classifyInfoTypeList: [],
      infoDeliveryStatusList: [
        { label: "草稿中", value: "NOT_PUBLISH_YET" },
        { label: "待发布", value: "TO_BE_PUBLISH" },
        { label: "发布终止", value: "PUBLISH_STOP" },
        { label: "发布中", value: "IN_PUBLISH" },
        { label: "已发布", value: "PUBLISHED" }
      ],
      deliverFlowStatusList: [
        { label: "驳回", value: "REJECT" },
        { label: "审核中", value: "APPLYING" },
        { label: "办结", value: "END" },
        { label: "终止", value: "STOP" },
        { label: "异常", value: "ERROR", noShow: true },
        { label: "已删除", value: "DELETED", noShow: true }
      ],
      needFeedbackList: [
        { label: "是", value: "1" },
        { label: "否", value: "0" }
      ],
      fetchFromSystemList: [
        { label: "是", value: "1" },
        { label: "否", value: "0" }
      ],
      infoDeliveryDic: {
        NOTIFY: "函告",
        REPORT: "业绩数据表",
        PUBLISHED: "已发布",
        NOT_PUBLISH_YET: "草稿中",
        TO_BE_PUBLISH: "待发布",
        PUBLISH_STOP: "发布终止",
        IN_PUBLISH: "发布中"
      },
      sendStatusList: [
        { label: "未发送", value: "NOT" },
        { label: "发送中", value: "SENDING" },
        { label: "发送成功", value: "SUCCESS" },
        { label: "发送失败", value: "FAILURE" }
      ],
      sendStatusKeyList: ["NOT", "SENDING", "SUCCESS", "FAILURE"],
      // 信息明细
      infoStatusList: [
        { label: "正常", value: "NORMAL" },
        { label: "已废弃", value: "DISCARDED" }
      ],
      flowStatusList: [
        { label: "签署中", value: "SIGNING" },
        { label: "签署完成", value: "SIGNED" },
        { label: "无需签署", value: "NO_SIGN" },
        { label: "已拒签", value: "REJECT" },
        { label: "已过期", value: "EXPIRED" }
      ],
      AllFlowStatusList: [
        { label: "签署中", value: "SIGNING" },
        { label: "签署完成", value: "SIGNED" },
        { label: "已冻结", value: "FREEZE" },
        { label: "已作废", value: "CANCEL" },
        { label: "无需签署", value: "NO_SIGN" },
        { label: "已拒签", value: "REJECT" },
        { label: "已过期", value: "EXPIRED" },
        { label: "无需签署", value: "" },
        { label: "无需签署", value: null }
      ],
      // 活动
      activityTypeList: [{ label: "征订", value: "1" }],
      activeApplyStatusList: [
        { label: "审批中", value: "APPLYING" },
        { label: "驳回", value: "REJECT" },
        { label: "办结", value: "END" },
        { label: "终止", value: "STOP" }
      ]
    };
  },
  methods: {
    getListName(list, key, objKey, objNameKey) {
      let name = "";
      const nameObj = list.find(x => x[objKey] === key);
      if (nameObj) name = nameObj[objNameKey];
      return name;
    },
    getClassifyInfoTypeList(classify, isMarket) {
      this.classifyInfoTypeList = [];
      if (classify) {
        infoFeedbackManage
          .getClassifyInfoTypeList({ belongMarketClassify: classify })
          .then(res => {
            if (res.status) {
              res.data.records.forEach(item => {
                this.classifyInfoTypeList.push({
                  label: this.getListName(
                    this.infoTypeList,
                    item.infoType,
                    "value",
                    "label"
                  ),
                  value: item.infoType
                });
              });
            }
          });
      } else {
        if (isMarket) {
          this.classifyInfoTypeList = this.infoTypeList;
        }
      }
    }
  }
};
