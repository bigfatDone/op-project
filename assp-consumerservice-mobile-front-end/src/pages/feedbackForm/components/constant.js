import {fullOssUrl} from "../../../utils/format";

export const INTELLIGENT_CLOSE_STOOL = 'IntelligentClosestool'
export const INTELLIGENT_CLOSE_STOOL_TIP_PNG = fullOssUrl("miniprogram/assp-consumer-service/IntelligentClosestoolTip.png")

export const SUB_CATEGORY = 'SUB_CATEGORY'
export const SPECIFICATION = 'SPECIFICATION'
export const BRAND = 'BRAND_'
export const BRAND_SUB_CATEGORY_SPECIFICATION = 'BRAND_SUB_CATEGORY_SPECIFICATION'
export const ZNMT = 'ZNMT'
export const ZNMT_TEXT = '智能马桶'
export const CDBH = 'CDBH'
export const CDBH_TEXT = '厨电百货'
export const SERVICE_LIST = 'SERVICE_LIST'
export const QR_CODE = 'QR_CODE'
export const CUSTOMER = 'CUSTOMER'

export const toText = (type) => {
  switch (type) {
    case ZNMT:
      return ZNMT_TEXT;
    case CDBH:
      return CDBH_TEXT;
  }
}


