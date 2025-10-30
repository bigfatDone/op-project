import dayjs from 'dayjs'

/**
 * 从对象中获取指定路径的值。
 *
 * @param {Record<string, any>} from - 源对象。
 * @param {string[]} selectors - 路径选择器数组，每个选择器表示对象中的一个路径。
 * @returns {any[]} - 返回每个选择器对应的值组成的数组。
 *
 * @example
 * const obj = { a: { b: { c: 1 } }, d: [2, 3] };
 * get(obj, 'a.b.c', 'd[0]'); // [1, 2]
 */
export function get(from: Record<string, any>, ...selectors: string[]) {
  return [...selectors].map(s =>
    s
      .replace(/\[([^[\]]*)\]/g, '.$1.')
      .split('.')
      .filter(t => t !== '')
      .reduce((prev, cur) => prev && prev[cur], from),
  )
}

/**
 * 将时间戳字符串格式化为指定的日期时间格式。
 *
 * @param {string} dataStr - 时间戳字符串。
 * @param {string} [pattern] - 日期时间格式的模式字符串，默认为 'YYYY-MM-DD HH:mm:ss'。
 * @returns {string} - 格式化后的日期时间字符串。如果 `dataStr` 为空，则返回空字符串。
 *
 * @example
 * dataFilter('1633072800000'); // '2021-10-01 00:00:00'
 * dataFilter('1633072800000', 'YYYY/MM/DD'); // '2021/10/01'
 */
export function dateFilter(dataStr: string, pattern = 'YYYY-MM-DD HH:mm:ss') {
  if (dataStr) {
    return dayjs(Number(dataStr)).format(pattern)
  }
  else {
    return ''
  }
}

export function generateRandom8DigitNumber(): string {
  const randomNumber = Math.floor(Math.random() * 100000000) // 生成 0 到 99999999 之间的随机数
  return randomNumber.toString().padStart(8, '0') // 确保结果有 8 位
}

/**
 * 更新对象 a 的所有属性值为对象 b 中对应属性的值，如果 b 中没有该属性，则保持 a 原来的值。
 *
 * @param {Record<string, any>} a - 需要更新的对象。
 * @param {Record<string, any>} b - 提供新值的对象。
 * @returns {Record<string, any>} - 更新后的对象 a。
 *
 * @example
 * const a = { x: 1, y: 2, z: 3 };
 * const b = { x: 10, z: 30, w: 40 };
 * updateObject(a, b); // { x: 10, y: 2, z: 30 }
 */
export function updateObject<T extends Record<string, any>, M extends Record<string, any>>(a: T, b: M): T {
  Object.keys(a).forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(b, key)) {
      a[key as keyof T] = b[key]
    }
  })
  return a
}
