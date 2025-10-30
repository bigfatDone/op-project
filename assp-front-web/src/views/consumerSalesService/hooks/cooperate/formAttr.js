import utils from "@/utils.js";
import { allServiceTypes } from "../../installService/composables/dictionary";
import {
  orderStatusList,
  statusList,
  processStatusList
} from "../collaborativeDic.js";
const serviceRes = [
  [
    {
      label: "转派外部服务商",
      type: "objKey",
      objKey: "orderAssignmentRecord",
      valKey: "serviceProviderName",
      span: 6
    },
    {
      label: "服务类型",
      objKey: "collaborativeOrder",
      valKey: "serviceType",
      type: "objKeySelect",
      options: allServiceTypes,
      span: 6
    },
    {
      label: "服务工单创建时间",
      objKey: "orderAssignmentRecord",
      valKey: "deliveryDt",
      type: "objKeyReadonly",
      format: function(value) {
        return utils.formatDate(value);
      },
      span: 6
    },
    {
      label: "预约客户操作时间",
      objKey: "collaborativeOrder",
      valKey: "appointmentCustomerOperationDt",
      type: "objKeyReadonly",
      format: function(value) {
        return utils.formatDate(value);
      },
      span: 6
    }
  ],
  [
    {
      label: "预约客户内容",
      objKey: "collaborativeOrder",
      valKey: "appointmentCustomerContent",
      type: "objKey",
      span: 6
    },
    {
      label: "预约耗时",
      objKey: "collaborativeOrder",
      valKey: "bookingDurationFormat",
      type: "objKey",
      span: 6,
      tooltip: "预约耗时=预约客户操作时间-服务商工单创建时间 ，按自然日 24小时核算"
    },
    {
      label: "外部服务商单号",
      objKey: "collaborativeOrder",
      valKey: "no",
      type: "objKey",
      span: 6
    },
    {
      label: "服务商最新处理状态",
      objKey: "orderAssignmentRecord",
      valKey: "processStatusDesc",
      type: "objKey",
      span: 6
    },
  ],
  [
    {
      label: "是否过保(服务商)",
      objKey: "orderAssignmentRecord",
      valKey: "serviceWarrantyType",
      type: "objKeyReadonly",
      span: 6,
      format: function(value) {
        if (value === 1 || value === "1") {
          return "保内";
        } else if (value === 2 || value === "2") {
          return "保外";
        }
        return value;
      }
    },
    {
      label: "服务商完工时间",
      objKey: "orderAssignmentRecord",
      valKey: "completionDt",
      type: "objKeyReadonly",
      format: function(value) {
        return utils.formatDate(value);
      },
      span: 6
    },
    {
      label: "完工耗时",
      objKey: "collaborativeOrder",
      valKey: "workCompletionTimeFormat",
      type: "objKey",
      span: 6,
      tooltip: "完工耗时=服务完工时间-预约客户操作时间，按自然日 24小时核算"
    },
    {
      label: "单据总耗时",
      objKey: "collaborativeOrder",
      valKey: "documentTotalHandlingTimeFormat",
      type: "objKey",
      span: 6,
      tooltip: "单据总耗时=服务完工时间-服务商工单创建时间， 按自然日 24小时核算"
    },
    {
      label: "转派外部服务商同欧派结算金额（元）",
      objKey: "orderSettlementDetail",
      valKey: "settlementAmount",
      type: "objKey",
      span: 6
    },
    {
      label: "外部服务商调价金额",
      objKey: "orderSettlementDetail",
      valKey: "adjustmentAmount",
      type: "objKey",
      labeldesc: "在结算金额的基础上调增(为正)或调减(为负)"
    }
  ],
  [
    {
      label: "维修前附件",
      valKey: "preMaintenanceAttachment",
      type: "opAttachment",
      placeholder: "提示: 部分附件浏览器无法预览，请下载后查看",
      span: 24,
      accept:
        "jpg,jpeg,png,gif,bmp,pdf,JPG,JPEG,PNG,GIF,BMP,PDF,doc,docx,xls,xlsx,ppt,pptx,rtf,txt,zip,rar,vsd,dwg",
      limit: 20,
      size: 1000
    }
  ],
  [
    {
      label: "完工附件",
      valKey: "completionAttachment",
      type: "opAttachment",
      placeholder: "提示: 部分附件浏览器无法预览，请下载后查看",
      span: 24,
      accept:
        "jpg,jpeg,png,gif,bmp,pdf,JPG,JPEG,PNG,GIF,BMP,PDF,doc,docx,xls,xlsx,ppt,pptx,rtf,txt,zip,rar,vsd,dwg",
      limit: 20,
      size: 1000
    }
  ]
];
const customerProduct = [
  [
    {
      label: "客户姓名",
      objKey: "collaborativeOrder",
      valKey: "customerName",
      type: "objKey"
    },
    {
      label: "客户电话",
      objKey: "collaborativeOrder",
      valKey: "customerPhone",
      type: "objKey"
    },
    {
      label: "客户其他电话",
      objKey: "collaborativeOrder",
      valKey: "customerOtherPhone",
      type: "objKey"
    }
  ],
  [
    {
      label: "客户地址",
      objKey: "collaborativeOrder",
      valKey: "address",
      type: "objKey",
      span: 24
    }
  ],
  [
    {
      label: "产品",
      valKey: "orderProductDetailList",
      snValKey: "orderProductSnList",
      type: "checkTable",
      span: 24
    }
  ]
];
const otherMsg = [
  [
    {
      label: "派单状态",
      objKey: "orderAssignmentRecord",
      valKey: "status",
      type: "objKeySelect",
      options: orderStatusList.map(item => {
        return { value: item.label, key: item.value };
      })
    },
    {
      label: "订单状态",
      objKey: "collaborativeOrder",
      valKey: "status",
      type: "objKeySelect",
      options: statusList.map(item => {
        return { value: item.label, key: item.value };
      })
    },
    {
      label: "处理状态",
      objKey: "collaborativeOrder",
      valKey: "processStatus",
      type: "objKeySelect",
      options: processStatusList.map(item => {
        return { value: item.label, key: item.value };
      })
    }
  ],
  [
    {
      label: "转派服务商备注",
      objKey: "orderAssignmentRecord",
      valKey: "remark",
      span: 16,
      type: "objKey"
    },
    {
      label: "是否过保(欧派)",
      objKey: "orderAssignmentRecord",
      valKey: "oppeinWarrantyStatus",
      type: "objKeyReadonly",
      format: function(value) {
        if (value === true || value === "true") {
          return "保内";
        } else if (value === false || value === "false") {
          return "保外";
        }
        return "";
      },
      span: 6
    }
  ],
  [
    {
      label: "派单失败原因记录",
      objKey: "orderAssignmentRecord",
      valKey: "failureReason",
      type: "objKey"
    },
    {
      label: "取消原因",
      objKey: "orderAssignmentRecord",
      valKey: "cancelReason",
      type: "objKey"
    },
    {
      label: "取消备注",
      objKey: "orderAssignmentRecord",
      valKey: "cancelRemark",
      type: "objKey"
    }
  ],
  [
    {
      label: "服务商处理记录",
      objKey: "orderAssignmentRecord",
      valKey: "processFollowDesc",
      type: "objKey",
      span: 24
    }
  ],
  [
    {
      label: "业务单号",
      objKey: "collaborativeOrder",
      valKey: "businessOrderNo",
      type: "routeJump",
      handleFn: "toSales"
    },
    {
      label: "申请扣款流水号",
      objKey: "orderSettlementDetail",
      valKey: "settlementOrderNo",
      type: "routeJump",
      handleFn: "toCount"
    }
  ]
];
const process = [
  {
    type: "processRecords"
  }
];
export default [
  {
    name: "serviceRes",
    title: "服务结果",
    attrList: serviceRes
  },
  {
    name: "customerProduct",
    title: "客户和产品信息",
    attrList: customerProduct
  },
  {
    name: "otherMsg",
    title: "其他信息",
    attrList: otherMsg
  },
  {
    name: "process",
    title: "处理记录",
    attrList: [process]
  }
];
