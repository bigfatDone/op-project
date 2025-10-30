import utils from "@/utils.js";
import { otherCategorys } from "./dictionary";
const curOtherCategorys = otherCategorys.filter(item => item.key != "ZNMT");
const apply = [
  [
    {
      label: "单号",
      valKey: "serviceTicketNo",
      span: 6
    },
    {
      label: "创建端口",
      valKey: "createEndpoint",
      type: "readonly",
      format: val => {
        if (!val) return "";
        return val == "MARKET" ? "经销商发起" : "集团发起";
      },
      span: 6
    },
    {
      label: "工厂合同自编号",
      valKey: "productioOrderContractNo",
      type: "dialog",
      span: 6,
      custdialog: {
        name: "请选择",
        icon: "icon-dialog",
        custDialog: {
          conditions: [
            // {
            //   field: "category",
            //   comment: "品类",
            //   condition: "EQ",
            //   dbType: "varchar",
            //   defaultType: "3",
            //   defaultValue: "",
            //   controllerType: "1",
            //   bind: "category"
            // },
            {
              field: "orgId",
              comment: "商场id",
              condition: "EQ",
              dbType: "varchar",
              defaultType: "3",
              defaultValue: "",
              controllerType: "1",
              bind: "orgId"
            }
          ],
          mappingConf: [
            {
              from: "customerName",
              target: ["customerName"]
            },
            {
              from: "customerId",
              target: ["customerId"]
            },
            {
              from: "customerTel",
              target: ["customerPhone"]
            },
            {
              from: "productionOrderContractNo",
              target: ["productioOrderContractNo"]
            },
            {
              from: "customerRegion",
              target: ["areaCode"]
            },
            {
              from: "customerRegionName",
              target: ["areaDescribe"]
            },
            {
              from: "category",
              target: ["category"]
            },
            {
              from: "receiveAddress",
              target: ["address"]
            },
            {
              from: "mainContractNo",
              target: ["contractNo"]
            },
            {
              from: "serviceOrderNo",
              target: ["serviceOrderNo"]
            }
          ],
          alias: "gchtzbhcx",
          type: "custDialog"
        },
        resultField: [
          {
            field: "category",
            comment: "category",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          },
          {
            field: "customerName",
            comment: "customerName",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          },
          {
            field: "customerTel",
            comment: "customerTel",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          },
          {
            field: "productionOrderContractNo",
            comment: "productionOrderContractNo",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          },
          {
            field: "receiverRegion",
            comment: "receiverRegion",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          },
          {
            field: "receiveAddress",
            comment: "receiveAddress",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          },
          {
            field: "mainContractNo",
            comment: "mainContractNo",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          }
        ],
        isShowInput: true
      }
    },
    {
      label: "合同号",
      valKey: "contractNo",
      span: 6
    }
  ],
  [
    {
      label: "客户姓名",
      valKey: "customerName",
      span: 6
    },
    {
      label: "客户电话",
      valKey: "customerPhone",
      validate: "mobile",
      span: 6
    },
    {
      label: "其他联系电话",
      valKey: "customerOtherPhone",
      validate: "mobile",
      span: 6
    }
  ],
  [
    {
      label: "期望联系时间段",
      valKey: "acceptContactStartDt",
      type: "timeRange",
      validate:
        "frontJSValidate:bGV0IGVuZCA9IG5ldyBEYXRlKCkuZ2V0VGltZSgpOwppZiAodmFsdWUgPCBlbmQpIHsKICByZXR1cm4ge3ZhbGlkOmZhbHNlLGRhdGE6e21lc3NhZ2U6ICLml7bpl7TojIPlm7TplJnor6/vvIzlvIDlp4vml7bpl7Tlj6rog73mmZrkuo7lvZPliY3ml7bpl7QiIH19Cn0KcmV0dXJuIHRydWU7",
      span: 8
    },
    {
      label: "",
      type: "text",
      value: "至",
      labelWidth: "0px",
      span: 0.5
    },
    {
      label: "",
      valKey: "acceptContactEndDt",
      type: "timeRange",
      defaultTime: "23:59:59",
      validate:
        "frontJSValidate:aWYgKHBhcnNlSW50KGRhdGEuYWNjZXB0Q29udGFjdFN0YXJ0RHQpID4gcGFyc2VJbnQodmFsdWUpKSB7cmV0dXJuIHsgdmFsaWQ6IGZhbHNlLCBkYXRhOiB7IG1lc3NhZ2U6ICLnu5PmnZ/ml7bpl7TmmZrkuo7lvIDlp4vml7bpl7QiIH0gfTt9cmV0dXJuIHRydWU7",
      labelWidth: "0px",
      span: 6
    }
  ],
  [
    {
      label: "客户地址行政区划",
      valKey: "areaCode",
      type: "region",
      span: 12
    },
    {
      label: "客户详细地址",
      valKey: "address",
      span: 12
    }
  ],
  [
    {
      label: "品类",
      valKey: "category",
      type: "select",
      span: 6
    },
    {
      label: "其他品类",
      valKey: "otherCategory",
      type: "select",
      options: curOtherCategorys,
      span: 6
    },
    {
      label: "服务类型",
      valKey: "serviceType",
      type: "select",
      span: 6
    },
    {
      label: "大渠道",
      valKey: "bigChannel",
      type: "select",
      span: 6
    },
    {
      label: "中渠道",
      valKey: "midChannel",
      type: "select",
      span: 6
    }
  ],
  [
    {
      label: "产品型号",
      valKey: "productData",
      type: "checkTable",
      span: 24
    }
  ],
  [
    {
      label: "经销商补充附件",
      valKey: "distributorFiles",
      type: "attachment",
      span: 24,
      accept:
        "jpg,jpeg,png,gif,bmp,pdf,JPG,JPEG,PNG,GIF,BMP,PDF,doc,docx,xls,xlsx,ppt,pptx,rtf,txt,zip,rar,vsd,dwg",
      limit: 20,
      size: 100,
      placeholder:
        "最多20个，每个100M以内，为了更加清晰知道您需安装的产品，可上传商品图、产品效果图等"
    }
  ],
  [
    {
      label: "经销商备注",
      valKey: "distributorRemark",
      type: "textarea",
      span: 20,
      validate: "max:200"
    }
  ],
  [
    {
      label: "商场名称",
      valKey: "orgName",
      span: 6
    },
    {
      label: "商场编码",
      valKey: "orgNo",
      span: 6
    },
    {
      label: "所属事业部",
      valKey: "belongMarketClassify",
      type: "select",
      span: 6
    }
  ]
];
const settlement = [
  [
    {
      valKey: "priceButton",
      label: "",
      type: "buttonList",
      buttonName: "查看价格表",
      placeholder: "暂无该品类价格表",
      click: data => {
        window.open(
          "https://fileview.oppein.com/onlinePreview?url=" +
            Base64.encode(`${window.context.fileViewPath}${data.ossKey}`)
        );
      }
    }
  ],
  [
    {
      label: "",
      labelWidth: "80px",
      type: "labeldesc",
      span: 24,
      content:
        "外部服务商师傅与客户预约上门后，系统将自动从K3账户扣款；服务金额以集团审核的金额为准。"
    }
  ],
  [
    {
      label: "是否过保",
      valKey: "inWarranty",
      type: "radio",
      options: [
        { value: "保内", key: "1" },
        { value: "保外", key: "2" }
      ]
    },
    {
      label: "k3账户",
      valKey: "k3Name",
      type: "dialog",
      handleButtonName: "点击切换“输入/选择”K3账户(工程营销线)",
      custdialog: {
        name: "请选择",
        icon: "icon-dialog",
        custDialog: {
          conditions: [
            {
              field: "orgId",
              comment: "商场组织id",
              condition: "EQ",
              dbType: "varchar",
              defaultType: "3",
              defaultValue: "",
              controllerType: "1",
              bind: "orgId"
            }
          ],
          mappingConf: [
            { from: "orgK3Name", target: ["k3Name"] },
            { from: "orgK3Code", target: ["k3Code"] },
            {
              from: "orgBelongMarketClassifyName",
              target: ["belongMarketClassifyName"]
            },
            {
              from: "orgBelongMarketClassify",
              target: ["belongMarketClassify"]
            }
          ],
          alias: "qxzK3khmc",
          type: "custDialog"
        },
        resultField: [
          {
            field: "orgK3Name",
            comment: "orgK3Name",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          },
          {
            field: "orgK3Code",
            comment: "orgK3Code",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          },
          {
            field: "orgBelongMarketClassifyName",
            comment: "orgBelongMarketClassifyName",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          },
          {
            field: "orgBelongMarketClassify",
            comment: "orgBelongMarketClassify",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          },
          {
            field: "orgBelongClassifySalesId",
            comment: "orgBelongClassifySalesId",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          },
          {
            field: "orgBelongClassifySalesName",
            comment: "orgBelongClassifySalesName",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          },
          {
            field: "orgBelongClassifyName",
            comment: "orgBelongClassifyName",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          },
          {
            field: "orgMarketRank",
            comment: "orgMarketRank",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          },
          {
            field: "orgBelongDepartmentId",
            comment: "orgBelongDepartmentId",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          }
        ],
        isShowInput: true
      }
    },
    {
      label: "k3编码",
      valKey: "k3Code"
    }
  ]
];
const examine = [
  {
    label: "经销商需付金额(元)",
    valKey: "distributorOrderFee",
    validate:
      "frontJSValidate:aWYgKCEoL15cZCsoXC5cZHsxLDJ9KT8kLy50ZXN0KHZhbHVlKSkpIHtyZXR1cm4geyB2YWxpZDogZmFsc2UsIGRhdGE6IHsgbWVzc2FnZTogIuWPquiDvei+k+WFpeato+aVsCzlj6rog73kv53nlZky5L2N5bCP5pWwIiB9IH19cmV0dXJuIHRydWU7"
  },
  {
    label: "集团给经销商备注",
    valKey: "toDistributorRemark",
    type: "textarea",
    span: 20,
    validate: "max:200"
  }
];
const outside = [
  {
    label: "外部服务商单号",
    valKey: "supplierOrderNo",
    type: "readonly"
  },
  {
    label: "转派外部服务商",
    valKey: "supplierName",
    type: "readonly"
  },
  {
    label: "服务商工单创建时间",
    valKey: "supplierOrderCreateDt",
    format: function(value) {
      return utils.formatDate(value);
    },
    type: "readonly"
  },
  {
    label: "外部服务商处理状态",
    valKey: "supplierOrderProcessStatus",
    type: "readonly"
  },
  {
    label: "外部服务商完工时间",
    valKey: "supplierOrderCompletedDt",
    format: function(value) {
      return utils.formatDate(value);
    },
    type: "readonly"
  },
  {
    label: "服务商处理记录",
    valKey: "supplierProcessRecords",
    type: "readonly",
    span: 24
  },
  {
    label: "转派外部服务商同欧派结算金额(元)",
    valKey: "supplierSettleAmount",
    type: "readonly"
  },
  {
    label: "外部服务商调价金额(元)",
    valKey: "supplierAdjustAmount",
    labeldesc: "在结算金额的基础上调增(为正)或调减(为负)",
    span: 16,
    type: "readonly"
  },
  {
    label: "完工图",
    valKey: "supplierCompletedDtDrawings",
    span: 24,
    type: "image"
  }
];
export default [
  {
    name: "apply",
    title: "经销商申请信息",
    attrList: apply,
    showKey: "productioOrderContractNo"
  },
  {
    name: "settlement",
    title: "经销商结算信息",
    attrList: settlement,
    showKey: "k3Name"
    //labeldesc: ""
  },
  {
    name: "examine",
    title: "集团内务审核",
    attrList: [examine],
    showKey: "toDistributorRemark"
  }
  // {
  //   name: "outside",
  //   title: "外部服务商信息",
  //   attrList: [outside],
  //   showKey: "supplierOrderNo"
  // }
];
