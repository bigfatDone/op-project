import utils from "@/utils.js";
import { otherCategorys } from "./dictionary";

const curOtherCategorys = otherCategorys.filter(item => item.key != "ZNMT");

const apply = [
  [
    {
      label: "类型",
      valKey: "applyType",
      type: "radio",
      options: [
        { value: "报装", key: "install" },
        { value: "报修", key: "sales" }
      ]
    }
  ],
  [
    {
      label: "服务单号",
      valKey: "serviceOrderNo",
      type: "dialog",
      custdialog: {
        name: "请选择",
        icon: "icon-dialog",
        custDialog: {
          conditions: [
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
            { from: "customerName", target: ["customerName"] },
            { from: "customerId", target: ["customerId"] },
            { from: "customerTel", target: ["customerPhone"] },
            { from: "no", target: ["serviceOrderNo"] },
            { from: "customerRegion", target: ["areaCode"] },
            { from: "customerRegionText", target: ["areaDescribe"] },
            { from: "category", target: ["category"] },
            { from: "customerAddress", target: ["address"] },
            { from: "contractNo", target: ["contractNo"] }
          ],
          alias: "fwdh",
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
            field: "customerAddress",
            comment: "customerAddress",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          }
        ],
        isShowInput: true
      }
    }
  ],
  [
    {
      label: "工厂合同自编号",
      valKey: "productioOrderContractNo",
      type: "dialog",
      tips: "选中客户单号能自动带出客户信息",
      custdialog: {
        name: "请选择",
        icon: "icon-dialog",
        custDialog: {
          conditions: [
            {
              field: "orgId",
              comment: "商场id",
              condition: "EQ",
              dbType: "varchar",
              defaultType: "3",
              defaultValue: "",
              controllerType: "1",
              bind: "orgId"
            },
            {
              field: "category",
              comment: "category",
              condition: "EQ",
              dbType: "varchar",
              defaultType: "3",
              defaultValue: "category_chugui",
              controllerType: "1",
              bind: "category"
            }
          ],
          mappingConf: [
            { from: "customerName", target: ["customerName"] },
            { from: "customerId", target: ["customerId"] },
            { from: "customerTel", target: ["customerPhone"] },
            {
              from: "productionOrderContractNo",
              target: ["productioOrderContractNo"]
            },
            { from: "customerRegion", target: ["areaCode"] },
            { from: "customerRegionName", target: ["areaDescribe"] },
            { from: "category", target: ["category"] },
            { from: "receiveAddress", target: ["address"] },
            { from: "serviceOrderNo", target: ["serviceOrderNo"] },
            { from: "mainContractNo", target: ["contractNo"] },
            { from: "channelCode", target: ["channelCode"] }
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
          },
          {
            field: "channelCode",
            comment: "channelCode",
            idKey: "0",
            AggFuncOp: "",
            columnType: "varchar"
          }
        ],
        isShowInput: true
      }
    }
  ],
  [{ label: "合同号", valKey: "contractNo" }],
  [{ label: "客户姓名", valKey: "customerName" }],
  [{ label: "客户电话", valKey: "customerPhone", validate: "mobile" }],
  [
    {
      label: "产品安装日期",
      valKey: "productInstallDt",
      type: "timeRange",
      inputFormat: "yyyy-MM-dd"
    }
  ],
  [{ label: "客户地址行政区划", valKey: "areaCode", type: "region", span: 12 }],
  [{ label: "客户详细地址", valKey: "address", span: 12 }],
  [
    {
      label: "是否过保",
      valKey: "inWarranty",
      type: "radio",
      options: [
        { value: "保内", key: true },
        { value: "保外", key: false }
      ]
    }
  ],
  [{ label: "产品型号", valKey: "productData", type: "checkTable", span: 24 }],
  [
    {
      label: "客户反馈内容及希望如何解决",
      valKey: "distributorRemark",
      type: "textarea",
      span: 20,
      validate: "max:200"
    }
  ],
  [
    {
      label: "附件",
      valKey: "distributorFiles",
      type: "attachment",
      span: 24,
      accept:
        "jpg,jpeg,png,JPG,JPEG,gif,PNG,GIF,avi,wmv,mpg,mpeg,mov,rm,ram,swf,flv,mp4,wma,rm,rmvb,flv,mpg,mkv",
      limit: 20,
      salesLimit: 9,
      size: 100,
      placeholder:
        "最多20个，每个100M以内，为了更加清晰知道您需安装的产品，可上传商品图、产品效果图等",
      salesPlaceholder: "最多9张，上传照片可以更快解决问题"
    }
  ],
  [{ label: "商场名称", valKey: "orgName" }],
  [{ label: "商场编码", valKey: "orgNo" }],
  [{ label: "大渠道", valKey: "bigChannel", type: "select" }],
  [{ label: "中渠道", valKey: "midChannel", type: "select" }],
  [{ label: "所属事业线", valKey: "belongMarketClassifyName" }]
];

export default [
  {
    name: "apply",
    title: "经销商申请信息",
    attrList: apply,
    showKey: "type"
  }
];
