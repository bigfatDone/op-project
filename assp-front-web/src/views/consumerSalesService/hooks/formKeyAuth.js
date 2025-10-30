import { computed, getCurrentInstance, ref } from "vue-demi";
import consumerSalesServiceRules from "@/views/consumerSalesService/rules/consumerSalesService";

export default function formKeyAuth() {
  // 必填b、编辑w、只读r、隐藏n
  // 必填：:rules="rules"
  // 编辑、只读：disabled=XXX
  // 隐藏 v-if
  // 1：经销商代发起,2:经销商处理页or集团处理页，3：经销商查看页，4：转派服务商，5：集团处理页，6：集团代发起，7集团查看页
  // 字段名：['经销商代发起', '经销商处理页', '1']
  // customProduct: "b"
  // 根据条件获得的必填只能提交按钮做拦截，例如服务单号
  let nodeFormKeyAuth = ref([
    // 基本信息
    { customProduct: ["b", "r", "r", "r", "r", "b", "r"] }, // 定制品or标准品
    { serviceOrderNo: ["b", "r", "r", "r", "b", "b", "r"] }, // 服务单号
    { serviceOrderNoTips: ["r", "n", "n", "n", "n", "r", "n"] }, // 服务单号提示文本
    { contractNo: ["w", "w", "r", "w", "w", "w", "r"] }, // 合同号
    { orderNo: ["n", "r", "r", "r", "r", "n", "r"] }, // 售服单号
    { customerName: ["b", "b", "r", "r", "r", "b", "r"] }, // 客户姓名
    { customerMobile: ["b", "w", "r", "w", "w", "b", "r"] }, // 客户电话
    { customerStandbyMobile: ["w", "w", "r", "r", "r", "w", "r"] }, // 其他联系电话
    { expectTime: ["w", "w", "r", "r", "r", "w", "r"] }, // 期望联系时间段
    { customerRegion: ["b", "b", "r", "b", "b", "b", "r"] }, // 省市区街道
    { customerAddress: ["b", "b", "r", "b", "b", "b", "r"] }, // 详细地址
    //  反馈信息
    { orderTitle: ["n", "r", "r", "r", "r", "n", "r"] }, // 标题
    { orderStatus: ["n", "r", "r", "r", "r", "n", "r"] }, // 售服单状态
    { orderType: ["b", "b", "r", "r", "r", "b", "r"] }, // 反馈类型
    { categoryName: ["r", "r", "r", "r", "r", "r", "r"] }, // 产品类型
    { otherCategory: ["b", "b", "r", "b", "b", "b", "r"] }, // 其他品类
    { goodsCategory: ["w", "w", "r", "r", "r", "w", "r"] }, // 购买类型-产品分类
    { productModel: ["b", "b", "r", "b", "b", "b", "r"] }, // 产品型号
    { serialNumber: ["w", "w", "r", "w", "w", "w", "r"] }, // 追溯码
    { orderAttachmentQrCodeList: ["w", "w", "r", "w", "w", "w", "r"] }, // 拍照喷码区上传
    { label: ["w", "w", "r", "r", "r", "w", "r"] }, // 服务问题标签
    { description: ["b", "b", "r", "b", "b", "b", "r"] }, // 问题描述
    { orderAttachmentMusicList: ["n", "r", "r", "r", "r", "n", "r"] }, // 问题描述录音文件上传
    { onlyImgList: ["n", "r", "r", "r", "r", "w", "r"] }, // 照片上传
    // 消费者补充内容子表展示--仅只读，故不配置
    // 商场判定问题 // 1：经销商代发起,2:经销商处理页or集团处理页，3：经销商查看页，4：转派服务商，5：集团处理页，6：集团代发起，7集团查看页
    { orgName: ["n", "n", "n", "r", "r", "b", "r"] }, // 商场名称
    { orgNo: ["n", "n", "n", "r", "r", "r", "r"] }, // 商场组织编码
    { bigChannel: ["b", "b", "r", "b", "b", "b", "r"] }, // 大渠道
    { midChannel: ["w", "w", "r", "w", "w", "w", "r"] }, // 中渠道
    { belongMarketClassifyName: ["b", "b", "r", "b", "b", "b", "r"] }, // 所属事业线
    { createDt: ["n", "r", "r", "r", "r", "n", "r"] }, // 创建时间
    { timeoutReplyDt: ["n", "r", "r", "r", "r", "n", "r"] }, // 应回复时间
    { timeoutResolutionDt: ["n", "r", "r", "r", "r", "n", "r"] }, // 应解决时间
    { questionType: ["b", "b", "r", "r", "r", "n", "r"] }, // 问题类型
    { marketDescription: ["b", "b", "r", "r", "r", "n", "r"] }, // 商场判定问题
    { orderAttachmentImgList: ["b", "w", "r", "r", "r", "n", "r"] }, // 商场补充附件
    { hasLeaveOrder: ["b", "b", "r", "r", "r", "n", "r"] }, // 已下遗留单
    { inWarranty: ["b", "b", "r", "r", "r", "n", "r"] }, // 是否过保
    { productInstallDt: ["w", "w", "r", "w", "w", "w", "r"] }, // 产品安装时间
    { k3Account: ["r", "r", "r", "r", "r", "n", "r"] }, // k3账户
    { processDescription: ["n", "r", "r", "r", "r", "n", "r"] }, // 最终解决方案描述
    { serviceType: ["n", "r", "r", "r", "r", "n", "r"] }, // 服务类型
    // 集团判断信息-待开发
    { groupJudgeInWarranty: ["n", "r", "r", "r", "r", "b", "r"] }, // 集团判定是否过保
    { maintenanceCost: ["n", "r", "r", "r", "r", "n", "r"] }, // 维修费用(元)
    { accessoriesCost: ["n", "r", "r", "r", "r", "n", "r"] }, // 涉及配件费用(元)
    { jehrts: ["n", "r", "r", "r", "r", "n", "r"] }, // 金额红字提示(元)
    { groupConfirmK3AccountName: ["n", "r", "r", "r", "r", "n", "r"] }, // 集团确认扣款k3账户
    { sqkkId: ["n", "n", "n", "r", "r", "n", "r"] }, // 扣款申请单号
    { bpmSyncStatus: ["n", "n", "n", "r", "r", "n", "r"] }, // 同步费用单状态
    { bpmSettleStatus: ["n", "n", "n", "r", "r", "n", "r"] }, // 结算状态
    { bpmSettleDt: ["n", "n", "n", "r", "r", "n", "r"] }, // 结算时间
    { logisticsNo: ["n", "n", "n", "r", "r", "n", "r"] }, // 配件发出物流单号
    { toSupplierRemark: ["n", "n", "n", "r", "r", "n", "r"] }, // 集团给外部服务商师傅的备注
    // 外部服务商信息
    { scName: ["n", "n", "n", "r", "r", "n", "r"] }, // 转派外部服务商
    { scOrderCreateDt: ["n", "r", "r", "r", "r", "n", "r"] }, // 服务商工单创建时间
    { supplierOrderNo: ["n", "r", "r", "r", "r", "n", "r"] }, // 外部服务商单号-新
    { supplierTransferStatus: ["n", "r", "r", "r", "r", "n", "r"] }, // 转派服务商状态
    { supplierProcessStatus: ["n", "r", "r", "r", "r", "n", "r"] }, // 服务商处理状态
    { supplierOrderCompletedDt: ["n", "r", "r", "r", "r", "n", "r"] }, // 服务商完工时间-新
    { supplierCompletedDtDrawings: ["n", "r", "r", "r", "r", "n", "r"] }, // 完工图-新
    { scProcessRecord: ["n", "r", "r", "r", "r", "n", "r"] }, // 服务商处理记录
    { supplierSettleAmount: ["n", "r", "r", "r", "r", "n", "r"] }, // 转派外部服务商同欧派结算金额(元)-新
    { supplierAdjustAmount: ["n", "r", "r", "r", "r", "n", "r"] }, // 外部服务商调价金额(元)-新
    // 服务单信息-仅展示模块
    // 回复记录
    { replyRecord: ["n", "r", "r", "n", "r", "n", "r"] }, // 回复记录模块
    { addLegacyOrder: ["n", "r", "n", "n", "n", "n", "n"] }, // 新增遗留单描述+按钮
    // 按钮
    { marketInteriorBtn: ["r", "n", "n", "n", "n", "r", "n"] }, // 提交至营销内务按钮
    { applySeriveBtn: ["r", "n", "n", "n", "n", "r", "n"] }, // 申请服务商售后
    { goBackBtn: ["r", "n", "n", "n", "n", "r", "n"] } // 返回按钮
  ]);
  const getFormKey = (node, key, otherCategory) => {
    const keyObj = nodeFormKeyAuth.value.find(x => key in x);
    // 特殊处理：WYBZP", "ZNMT，商场改成可以编辑
    if (
      key === "orgName" &&
      ["WYBZP", "ZNMT"].includes(otherCategory)
    ) {
      const cloned = { ...keyObj, [key]: [...keyObj[key]] };
      cloned[key][3] = "w";
      cloned[key][4] = "w";
      return cloned;
    }
    return keyObj;
  };
  const getAuthIndex = index => {
    let authIndex = index - 1;
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const isGroup = ["oppein", "oppein.com"].includes(
      user.attributes.departmentType.toLocaleLowerCase()
    );
    if (index === 2) {
      if (isGroup) {
        authIndex = 4;
      }
    } else if (index === 3) {
      if (isGroup) {
        authIndex = 6;
      }
    }
    return authIndex;
  };
  const getNodeFormKeyShowAuth = (node, key) => {
    const keyObj = getFormKey(node, key);
    let showFormKey = false;
    if (["b", "w", "r"].includes(keyObj && keyObj[key][getAuthIndex(node)])) {
      showFormKey = true;
    } else {
      showFormKey = false;
    }
    return showFormKey;
  };
  const getNodeFormKeyInputShowAuth = (node, key, otherCategory) => {
    const keyObj = getFormKey(node, key, otherCategory);
    let showFormKey = false;
    if (["b", "w"].includes(keyObj && keyObj[key][getAuthIndex(node)])) {
      showFormKey = true;
    } else {
      showFormKey = false;
    }
    return showFormKey;
  };
  const getNodeFormKeyDisableAuth = (node, key, other) => {
    const keyObj = getFormKey(node, key);
    let showFormKey = false;
    if (["b", "w"].includes(keyObj && keyObj[key][getAuthIndex(node)])) {
      showFormKey = false;
    } else {
      showFormKey = true;
    }
    if (other) {
      showFormKey = true;
    }
    return showFormKey;
  };
  const getFormRules = node => {
    let formRules = {};
    const bAuthKey = [];
    nodeFormKeyAuth.value.forEach(item => {
      for (let key in item) {
        if (item[key][getAuthIndex(node)] === "b") {
          bAuthKey.push(key);
        }
      }
    });
    for (let key in consumerSalesServiceRules) {
      if (bAuthKey.includes(key)) {
        formRules[key] = consumerSalesServiceRules[key];
      }
    }
    return formRules;
  };
  const getFormKeyAuth = (node, key) => {
    const keyObj = getFormKey(node, key);
    const formKeyAuth = keyObj[key][getAuthIndex(node)];
    return formKeyAuth;
  };
  return {
    nodeFormKeyAuth,
    getNodeFormKeyShowAuth,
    getNodeFormKeyInputShowAuth,
    getNodeFormKeyDisableAuth,
    getFormRules,
    getFormKeyAuth
  };
}
