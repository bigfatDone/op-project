/**
 * 接口响应类型
 */
export enum ResponseType {
  /** 业务提示 */
  BUSINESS_NOTICE = 'BUSINESS_NOTICE',
  /** 业务异常 */
  BUSINESS_ERROR = 'BUSINESS_ERROR',
  /** 系统异常 */
  SYSTEM_ERROR = 'SYSTEM_ERROR'
}

type Range = [number, number]

interface ResponseRangeConfig {
  noticeRange: Range | Range[]
  businessErrorRange: Range | Range[]
  systemErrorRange: Range | Range[]
}

const urlPrefixMap: Record<string, ResponseRangeConfig> = {
  '/designapi': {
    noticeRange: [230000, 230400],
    businessErrorRange: [230401, 230800],
    systemErrorRange: [230801, 230999]
  },
  '/unifiedcheck': {
    noticeRange: [240000, 240400],
    businessErrorRange: [240401, 240900],
    systemErrorRange: [240901, 240999]
  },
  '/designordercenter': {
    noticeRange: [360000, 360400],
    businessErrorRange: [360401, 360800],
    systemErrorRange: [360801, 360999]
  },
  '/quotation': {
    noticeRange: [330000, 330400],
    businessErrorRange: [330401, 330800],
    systemErrorRange: [330801, 330999]
  },
  '/ma': {
    noticeRange: [241000, 241400],
    businessErrorRange: [241401, 241800],
    systemErrorRange: [241801, 241999]
  },
  '/bffmall': {
    noticeRange: [280000, 280400],
    businessErrorRange: [280401, 280800],
    systemErrorRange: [280801, 280999]
  },
  '/ucenterapi': {
    noticeRange: [0, 0],
    businessErrorRange: [201000, 202000],
    systemErrorRange: [0, 0]
  },
  '/commoditycenter': {
    noticeRange: [
      [516100, 516500],
      [515000, 515400]
    ],
    businessErrorRange: [
      [516501, 516900],
      [515401, 515800]
    ],
    systemErrorRange: [
      [516900, 516999],
      [515801, 515999]
    ]
  }
}

/**
 * 检查响应代码是否在指定范围内
 * @param code 响应代码
 * @param ranges 单个区间或区间数组
 */
function isInRange(code: number, ranges: Range | Range[]): boolean {
  if (Array.isArray(ranges[0])) {
    // 多区间情况
    return (ranges as Range[]).some((range) => code >= range[0] && code <= range[1])
  }
  // 单区间情况
  const [min, max] = ranges as Range
  return code >= min && code <= max
}

/**
 * 从 URL 中提取路径
 * 如果包含完整域名,则提取域名后的第一段路径
 */
function extractPath(url: string): string {
  // 确保 url 以 / 开头
  let normalizedUrl = url.startsWith('/') ? url : `/${url}`

  try {
    // 尝试解析 URL,看是否包含域名
    const urlObj = new URL(url)
    normalizedUrl = urlObj.pathname
  } catch (error) {
    // 如果解析失败,说明不是完整的 URL,使用原始路径
  }

  // 分割路径,取第一段
  const segments = normalizedUrl.split('/')
  // 过滤掉空字符串,取第一个有效路径段
  const firstPath = segments.filter(Boolean)[0]
  return firstPath ? `/${firstPath}` : ''
}

/**
 * 判断接口响应类型
 * @param url 接口URL
 * @param code 响应代码
 * @returns ResponseType | undefined 响应类型,如果无法匹配返回 undefined
 */
export function checkResponseType(url: string, code: number | string): ResponseType | undefined {
  const path = extractPath(url)
  if (!path) {
    return undefined
  }

  // 查找匹配的 URL 前缀
  const prefix = Object.keys(urlPrefixMap).find((key) => path === key)
  if (!prefix) {
    return undefined
  }

  const ranges = urlPrefixMap[prefix]
  const numericCode = typeof code === 'string' ? parseInt(code) : code

  if (isInRange(numericCode, ranges.noticeRange)) {
    return ResponseType.BUSINESS_NOTICE
  }
  if (isInRange(numericCode, ranges.businessErrorRange)) {
    return ResponseType.BUSINESS_ERROR
  }
  if (isInRange(numericCode, ranges.systemErrorRange)) {
    return ResponseType.SYSTEM_ERROR
  }

  return undefined
}
