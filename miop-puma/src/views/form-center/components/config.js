export const modelStatus = [
  { label: '未发布', value: 'UNPUBLISHED' },
  { label: '已发布', value: 'PUBLISHED' },
]

export const tableRelation = [
  { label: '主表', value: 'MAIN' },
  { label: '一对多', value: 'ONETOMANY' },
  { label: '一对一', value: 'ONETOONE' },
]

export const dataType = [
  { value: 'VARCHAR', label: '字符串' },
  { value: 'NUMBER', label: '数字' },
  { value: 'DATE', label: '日期' },
  { value: 'TEXT', label: '大文本' },
]

export const versionType = [
  { value: 'MASTER', label: '主版本' },
  { value: 'SLAVE', label: '从版本' },
]
