import { ref, onMounted } from "vue-demi";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;

export function useAbnormalExport() {
  const dicDataAll = useDictData([
    "ROOT_ASSP_reform_type",
    "ROOT_ASSP_new_shop_type",
    "ROOT_ASSP_decoration_sample_subsidy_project",
    "ROOT_ASSP_shop_channel",
    "ROOT_ASSP_shop_location",
    "ROOT_ASSP_market_type",
    "ROOT_ASSP_maket_arrangement",
    "ROOT_ASSP_customer_properties"
  ]);
  dicDataAll.getDictData();
  function getDictList(type) {
    let peeks = dicDataAll[type].value;
    return peeks
      ? peeks.map(item => ({ key: item.value, value: item.label }))
      : [];
  }
  function getDictOrginal(type) {
    let peeks = dicDataAll[type].value;
    return peeks || [];
  }
  const standardHeader = ref([
    {
      headerName: "是否特批",
      field: "dyfo_ad_subsidy_assp_ba.tepi",
      format: {
        type: "DICT",
        enumFormat: [
          {
            key: "1",
            value: "常规特批"
          },
          {
            key: "2",
            value: "特殊特批"
          },
          {
            key: "0",
            value: "不是特批"
          }
        ]
      }
    },
    {
      headerName: "代理商类型",
      field: "dyfo_ad_subsidy_assp_ba.org_type"
    },
    {
      headerName: "法人",
      field: "dyfo_ad_subsidy_assp_ba.legal_person"
    },
    {
      headerName: "法人电话",
      field: "dyfo_ad_subsidy_assp_ba.legal_person_phone"
    },
    {
      headerName: "加盟时间",
      field: "dyfo_ad_subsidy_assp_ba.join_time",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "省份",
      field: "dyfo_ad_subsidy_assp_ba.province"
    },
    {
      headerName: "商场地址",
      field: "dyfo_ad_subsidy_assp_ba.org_address"
    },
    {
      headerName: "市场级别",
      field: "dyfo_ad_subsidy_assp_ba.market_level"
    },
    {
      headerName: "所属线别",
      field: "dyfo_ad_subsidy_assp_ba.belong_classify"
    },
    {
      headerName: "所属经销部",
      field: "dyfo_ad_subsidy_assp_ba.belong_department"
    },
    {
      headerName: "所属版本号",
      field: "dyfo_ad_subsidy_assp_ba.project_version"
    },
    {
      headerName: "填报项目",
      field: "dyfo_ad_subsidy_assp_ba.project_name"
    },
    {
      headerName: "申请人",
      field: "dyfo_ad_subsidy_assp_ba.applicant"
    },
    {
      headerName: "申请人电话",
      field: "dyfo_ad_subsidy_assp_ba.applicant_phone"
    },
    {
      headerName: "申请时间",
      field: "dyfo_ad_subsidy_assp_ba.applicant_time",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "是否需预发",
      field: "dyfo_subsidy_apply_info_assp_ba.shi_fou_xu_yf",
      format: {
        type: "DICT",
        enumFormat: [
          {
            key: "0",
            value: "否"
          },
          {
            key: "1",
            value: "是"
          }
        ]
      }
    },
    {
      headerName: "补贴项目",
      field: "dyfo_subsidy_apply_info_assp_ba.bu_tie_xiang_mu",
      format: {
        type: "DICT",
        enumFormat: getDictList("ROOT_ASSP_decoration_sample_subsidy_project")
      }
    },
    {
      headerName: "店面总面积（㎡）",
      field: "dyfo_subsidy_apply_info_assp_ba.dian_mian_zong_mian_ji"
    },
    {
      headerName: "整改类型",
      field: "dyfo_subsidy_apply_info_assp_ba.zheng_gai_lei_xing",
      format: {
        type: "DICT",
        enumFormat: getDictList("ROOT_ASSP_reform_type")
      }
    },
    {
      headerName: "店面类型",
      field: "dyfo_subsidy_apply_info_assp_ba.dian_mian_lei_xing",
      format: {
        type: "DICT",
        enumFormat: getDictList("ROOT_ASSP_new_shop_type")
      }
    },
    {
      headerName: "店面渠道",
      field: "dyfo_subsidy_apply_info_assp_ba.dian_mian_qu_dao",
      format: {
        type: "DICT",
        enumFormat: getDictList("ROOT_ASSP_shop_channel")
      }
    },
    {
      headerName: "店面位置",
      field: "dyfo_subsidy_apply_info_assp_ba.dian_mian_wei_zhi",
      format: {
        type: "DICT",
        enumFormat: getDictList("ROOT_ASSP_shop_location")
      }
    },
    {
      headerName: "卖场类型",
      field: "dyfo_subsidy_apply_info_assp_ba.mai_chang_lei_xing",
      format: {
        type: "DICT",
        enumFormat: getDictList("ROOT_ASSP_market_type")
      }
    },
    {
      headerName: "卖场布局",
      field: "dyfo_subsidy_apply_info_assp_ba.mai_chang_bu_ju",
      format: {
        type: "DICT",
        enumFormat: getDictList("ROOT_ASSP_maket_arrangement")
      }
    },
    {
      headerName: "客户性质",
      field: "dyfo_subsidy_apply_info_assp_ba.ke_hu_xing_zhi",
      format: {
        type: "DICT",
        enumFormat: getDictList("ROOT_ASSP_customer_properties")
      }
    },
    {
      headerName: "项目编码",
      field: "dyfo_subsidy_apply_info_assp_ba.xian_mu_bian_ma"
    },
    {
      headerName: "首套下样时间",
      field: "dyfo_yf_subsidy_assp.shou_tao_xia_yang_shi_jian",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "最后一套下样时间",
      field: "dyfo_yf_subsidy_assp.zui_hou_yi_tao_xia_yang_shi_jian",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "实际下样间隔天数",
      field: "dyfo_yf_subsidy_assp.shi_ji_xia_yang_jian_ge_tian_shu"
    },
    {
      headerName: "要求下样间隔天数",
      field: "dyfo_yf_subsidy_assp.yao_qiu_xia_yang_jian_ge_tian_shu"
    },
    {
      headerName: "是否下样间隔超期",
      field: "dyfo_yf_subsidy_assp.shi_fou_xia_yang_jian_ge_chao_qi"
    },
    {
      headerName: "本次换样率(%)",
      field: "dyfo_yf_subsidy_assp.ben_ci_huan_yang_lv"
    },
    {
      headerName: "上一次全新装修时间",
      field: "dyfo_yf_subsidy_assp.shang_yi_ci_quan_xin_zhuang_xiu_shi_jian",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "要求最晚全新装修时间",
      field:
        "dyfo_yf_subsidy_assp.yao_qiu_zui_wan_quan_xin_zhuang_xiu_shi_jian",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "全新装修是否延期",
      field: "dyfo_yf_subsidy_assp.shi_fou_yan_qi_quan_xin_zhuang_xiu"
    },
    {
      headerName: "预发装修-拟验收面积(㎡)",
      field: "dyfo_yf_subsidy_assp.ni_yan_shou_mian_ji"
    },
    {
      headerName: "预发装修-拟补贴面积(㎡)",
      field: "dyfo_yf_subsidy_assp.ni_bu_tie_mian_ji"
    },
    {
      headerName: "预发装修-拟定制区面积(㎡)",
      field: "dyfo_yfhx_assp_biz.yf_zx_ni_ding_zhi_qu_mian_ji"
    },
    {
      headerName: "预发装修-拟非定制区面积(㎡)",
      field: "dyfo_yfhx_assp_biz.yf_zx_ni_fei_ding_zhi_qu_mian_ji"
    },
    {
      headerName: "预发装修-是否仅含非定制区",
      field: "dyfo_yfhx_assp_biz.yf_zx_shi_fou_jin_bao_han_fei_ding_zhi_qu"
    },
    {
      headerName: "预发装修-非标率(%)",
      field: "dyfo_yfhx_assp_biz.yf_zx_ni_fei_biao_qu"
    },
    {
      headerName: "预发装修-补贴金额(元)",
      field: "dyfo_yf_subsidy_assp.bu_tie_jin_e"
    },
    {
      headerName: "预发装修-补贴上限",
      field: "dyfo_yf_subsidy_assp.bu_tie_shang_xian"
    },
    {
      headerName: "预发装修-补贴要求说明",
      field: "dyfo_yf_subsidy_assp.bu_tie_yao_qiu_shuo_ming"
    },
    {
      headerName: "预发装修-补贴调整金额(元)",
      field: "dyfo_yf_subsidy_assp.zx_bu_tie_tiao_zhen_jin_e"
    },
    {
      headerName: "预发装修-调整金额的原因",
      field: "dyfo_yf_subsidy_assp.zx_tiao_zheng_jin_er_yuan_yin"
    },
    {
      headerName: "预发装修-预发补贴比例(%)",
      field: "dyfo_yf_subsidy_assp.zx_yu_fa_bu_tie_bi_li"
    },
    {
      headerName: "实际提交资料时间",
      field: "dyfo_hx_subsidy_assp.shi_ji_ti_jiao_zi_liao_ri_qi",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "资料提交要求时间",
      field: "dyfo_hx_subsidy_assp.zi_liao_ti_jiao_yao_qiu_shi_jian",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "是否超期提交资料",
      field: "dyfo_hx_subsidy_assp.shi_fou_chao_qi_ti_jiao_zi_liao"
    },
    {
      headerName: "首次验收时间",
      field: "dyfo_hx_subsidy_assp.shou_ci_yan_shou_shi_jian",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "应验收时间",
      field: "dyfo_hx_subsidy_assp.ying_yan_shou_ri_qi",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "是否验收超期",
      field: "dyfo_hx_subsidy_assp.shi_fou_yan_shou_chao_qi"
    },
    {
      headerName: "延期验收天数",
      field: "dyfo_hx_subsidy_assp.yan_qi_yan_shou_tian_shu"
    },
    {
      headerName: "二次验收时间",
      field: "dyfo_hx_subsidy_assp.er_ci_yan_shou_shi_jian",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "首验不合格整改期限(天)",
      field: "dyfo_hx_subsidy_assp.shou_yan_bu_he_ge_zheng_gai_qi_xian"
    },
    {
      headerName: "二次验收是否超期",
      field: "dyfo_hx_subsidy_assp.er_ci_yan_shou_shi_fou_chao_qi"
    },
    {
      headerName: "验收面积(㎡)",
      field: "dyfo_hx_subsidy_assp.yan_shou_mian_ji"
    },
    {
      headerName: "验收结果",
      field: "dyfo_hx_subsidy_assp.yan_shou_jie_guo"
    },
    {
      headerName: "核销-补贴面积(㎡)",
      field: "dyfo_hx_subsidy_assp.zx_bu_tie_mian_ji"
    },
    {
      headerName: "核销-定制区面积(㎡)",
      field: "dyfo_yfhx_assp_biz.hx_zx_ding_zhi_qu_mian_ji"
    },
    {
      headerName: "核销-非定制区面积(㎡)",
      field: "dyfo_yfhx_assp_biz.hx_zx_fei_ding_zhi_qu_mian_ji"
    },
    {
      headerName: "核销-是否仅含非定制区",
      field: "dyfo_yfhx_assp_biz.hx_zx_shi_fou_jin_bao_han_fei_ding_zhi_qu"
    },
    {
      headerName: "核销-非标率(%)",
      field: "dyfo_yfhx_assp_biz.hx_zx_fei_biao_qu"
    },
    {
      headerName: "核销-补贴金额(元)",
      field: "dyfo_hx_subsidy_assp.zx_bu_tie_zong_jin_e"
    },
    {
      headerName: "核销-补贴上限",
      field: "dyfo_hx_subsidy_assp.zx_bu_tie_shang_xian"
    },
    {
      headerName: "核销-补贴要求说明",
      field: "dyfo_hx_subsidy_assp.zx_bu_tie_yao_qiu_shuo_ming"
    },
    {
      headerName: "核销-补贴调整金额(元)",
      field: "dyfo_hx_subsidy_assp.zx_bu_tie_tiao_zhen_jin_e"
    },
    {
      headerName: "核销-调整金额的原因",
      field: "dyfo_hx_subsidy_assp.zx_tiao_zheng_jin_er_yuan_yin"
    },
    {
      headerName: "备注",
      field: "dyfo_ad_subsidy_assp_ba.remark"
    },
    {
      headerName: "K3客户编码",
      field: "dyfo_subsidy_bpm.k3Code"
    },
    {
      headerName: "K3客户名称",
      field: "dyfo_subsidy_bpm.k3Name"
    }
  ]);
  const shopHeader = ref([
    {
      headerName: "是否特批",
      field: "dyfo_ad_subsidy_assp_ba.tepi",
      format: {
        type: "DICT",
        enumFormat: [
          {
            key: "1",
            value: "常规特批"
          },
          {
            key: "2",
            value: "特殊特批"
          },
          {
            key: "0",
            value: "不是特批"
          }
        ]
      }
    },
    {
      headerName: "代理商类型",
      field: "dyfo_ad_subsidy_assp_ba.org_type"
    },
    {
      headerName: "法人",
      field: "dyfo_ad_subsidy_assp_ba.legal_person"
    },
    {
      headerName: "法人电话",
      field: "dyfo_ad_subsidy_assp_ba.legal_person_phone"
    },
    {
      headerName: "加盟时间",
      field: "dyfo_ad_subsidy_assp_ba.join_time",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "省份",
      field: "dyfo_ad_subsidy_assp_ba.province"
    },
    {
      headerName: "商场地址",
      field: "dyfo_ad_subsidy_assp_ba.org_address"
    },
    {
      headerName: "市场级别",
      field: "dyfo_ad_subsidy_assp_ba.market_level"
    },
    {
      headerName: "所属线别",
      field: "dyfo_ad_subsidy_assp_ba.belong_classify"
    },
    {
      headerName: "所属经销部",
      field: "dyfo_ad_subsidy_assp_ba.belong_department"
    },
    {
      headerName: "所属版本号",
      field: "dyfo_ad_subsidy_assp_ba.project_version"
    },
    {
      headerName: "填报项目",
      field: "dyfo_ad_subsidy_assp_ba.project_name"
    },
    {
      headerName: "申请人",
      field: "dyfo_ad_subsidy_assp_ba.applicant"
    },
    {
      headerName: "申请人电话",
      field: "dyfo_ad_subsidy_assp_ba.applicant_phone"
    },
    {
      headerName: "申请时间",
      field: "dyfo_ad_subsidy_assp_ba.applicant_time",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "是否需预发",
      field: "dyfo_subsidy_apply_info_assp_ba.shi_fou_xu_yf",
      format: {
        type: "DICT",
        enumFormat: [
          {
            key: "0",
            value: "否"
          },
          {
            key: "1",
            value: "是"
          }
        ]
      }
    },
    {
      headerName: "补贴项目",
      field: "dyfo_subsidy_apply_info_assp_ba.bu_tie_xiang_mu",
      format: {
        type: "DICT",
        enumFormat: getDictList("ROOT_ASSP_decoration_sample_subsidy_project")
      }
    },
    {
      headerName: "项目编码",
      field: "dyfo_subsidy_apply_info_assp_ba.xian_mu_bian_ma"
    },
    {
      headerName: "实际下样间隔天数",
      field: "dyfo_yf_subsidy_assp.shi_ji_xia_yang_jian_ge_tian_shu"
    },
    {
      headerName: "要求下样间隔天数",
      field: "dyfo_yf_subsidy_assp.yao_qiu_xia_yang_jian_ge_tian_shu"
    },
    {
      headerName: "是否下样间隔超期",
      field: "dyfo_yf_subsidy_assp.shi_fou_xia_yang_jian_ge_chao_qi"
    },
    {
      headerName: "本次换样率(%)",
      field: "dyfo_yf_subsidy_assp.ben_ci_huan_yang_lv"
    },
    {
      headerName: "要求最晚全新装修时间",
      field:
        "dyfo_yf_subsidy_assp.yao_qiu_zui_wan_quan_xin_zhuang_xiu_shi_jian",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "全新装修是否延期",
      field: "dyfo_yf_subsidy_assp.shi_fou_yan_qi_quan_xin_zhuang_xiu"
    },
    {
      headerName: "预发装修-拟补贴面积(㎡)",
      field: "dyfo_yf_subsidy_assp.ni_bu_tie_mian_ji"
    },
    {
      headerName: "预发装修-拟定制区面积(㎡)",
      field: "dyfo_yfhx_assp_biz.yf_zx_ni_ding_zhi_qu_mian_ji"
    },
    {
      headerName: "预发装修-拟非定制区面积(㎡)",
      field: "dyfo_yfhx_assp_biz.yf_zx_ni_fei_ding_zhi_qu_mian_ji"
    },
    {
      headerName: "预发装修-是否仅含非定制区",
      field: "dyfo_yfhx_assp_biz.yf_zx_shi_fou_jin_bao_han_fei_ding_zhi_qu"
    },
    {
      headerName: "预发装修-非标率(%)",
      field: "dyfo_yfhx_assp_biz.yf_zx_ni_fei_biao_qu"
    },
    {
      headerName: "预发装修-补贴金额(元)",
      field: "dyfo_yf_subsidy_assp.bu_tie_jin_e"
    },
    {
      headerName: "预发装修-补贴上限",
      field: "dyfo_yf_subsidy_assp.bu_tie_shang_xian"
    },
    {
      headerName: "预发装修-补贴要求说明",
      field: "dyfo_yf_subsidy_assp.bu_tie_yao_qiu_shuo_ming"
    },
    {
      headerName: "预发装修-补贴调整金额(元)",
      field: "dyfo_yf_subsidy_assp.zx_bu_tie_tiao_zhen_jin_e"
    },
    {
      headerName: "预发装修-调整金额的原因",
      field: "dyfo_yf_subsidy_assp.zx_tiao_zheng_jin_er_yuan_yin"
    },
    {
      headerName: "预发装修-预发补贴比例(%)",
      field: "dyfo_yf_subsidy_assp.zx_yu_fa_bu_tie_bi_li"
    },
    {
      headerName: "实际提交资料时间",
      field: "dyfo_hx_subsidy_assp.shi_ji_ti_jiao_zi_liao_ri_qi",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "资料提交要求时间",
      field: "dyfo_hx_subsidy_assp.zi_liao_ti_jiao_yao_qiu_shi_jian",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "是否超期提交资料",
      field: "dyfo_hx_subsidy_assp.shi_fou_chao_qi_ti_jiao_zi_liao"
    },
    {
      headerName: "应验收时间",
      field: "dyfo_hx_subsidy_assp.ying_yan_shou_ri_qi",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "是否验收超期",
      field: "dyfo_hx_subsidy_assp.shi_fou_yan_shou_chao_qi"
    },
    {
      headerName: "延期验收天数",
      field: "dyfo_hx_subsidy_assp.yan_qi_yan_shou_tian_shu"
    },
    {
      headerName: "二次验收时间",
      field: "dyfo_hx_subsidy_assp.er_ci_yan_shou_shi_jian",
      format: {
        type: "TIME",
        timeFormat: "yyyy-MM-dd HH:mm:ss"
      }
    },
    {
      headerName: "首验不合格整改期限(天)",
      field: "dyfo_hx_subsidy_assp.shou_yan_bu_he_ge_zheng_gai_qi_xian"
    },
    {
      headerName: "二次验收是否超期",
      field: "dyfo_hx_subsidy_assp.er_ci_yan_shou_shi_fou_chao_qi"
    },
    {
      headerName: "核销-补贴面积(㎡)",
      field: "dyfo_hx_subsidy_assp.zx_bu_tie_mian_ji"
    },
    {
      headerName: "核销-定制区面积(㎡)",
      field: "dyfo_yfhx_assp_biz.hx_zx_ding_zhi_qu_mian_ji"
    },
    {
      headerName: "核销-非定制区面积(㎡)",
      field: "dyfo_yfhx_assp_biz.hx_zx_fei_ding_zhi_qu_mian_ji"
    },
    {
      headerName: "核销-是否仅含非定制区",
      field: "dyfo_yfhx_assp_biz.hx_zx_shi_fou_jin_bao_han_fei_ding_zhi_qu"
    },
    {
      headerName: "核销-非标率(%)",
      field: "dyfo_yfhx_assp_biz.hx_zx_fei_biao_qu"
    },
    {
      headerName: "核销-补贴金额(元)",
      field: "dyfo_hx_subsidy_assp.zx_bu_tie_zong_jin_e"
    },
    {
      headerName: "核销-补贴上限",
      field: "dyfo_hx_subsidy_assp.zx_bu_tie_shang_xian"
    },
    {
      headerName: "核销-补贴要求说明",
      field: "dyfo_hx_subsidy_assp.zx_bu_tie_yao_qiu_shuo_ming"
    },
    {
      headerName: "核销-补贴调整金额(元)",
      field: "dyfo_hx_subsidy_assp.zx_bu_tie_tiao_zhen_jin_e"
    },
    {
      headerName: "核销-调整金额的原因",
      field: "dyfo_hx_subsidy_assp.zx_tiao_zheng_jin_er_yuan_yin"
    },
    {
      headerName: "备注",
      field: "dyfo_ad_subsidy_assp_ba.remark"
    },
    {
      headerName: "K3客户编码",
      field: "dyfo_subsidy_bpm.k3Code"
    },
    {
      headerName: "K3客户名称",
      field: "dyfo_subsidy_bpm.k3Name"
    }
  ]);
  return {
    standardHeader,
    shopHeader,
    getDictOrginal
  };
}
