const _dems = [
  { id: '1', name: '行政维度', code: 'xzwd' },
  { id: '2', name: '项目维度', code: 'xzwd' },
  { id: '3', name: '区域维度', code: 'xzwd' },
  { id: '4', name: '行业维度', code: 'xzwd' },
  { id: '5', name: '战略维度', code: 'xzwd' },
  { id: '6', name: '因家维度', code: 'xzwd' },
  { id: '7', name: '庭原维度', code: 'xzwd' },
  { id: '8', name: '因年维度', code: 'xzwd' },
  { id: '9', name: '以后维度', code: 'xzwd' },
  { id: '10', name: '宋建维度', code: 'xzwd' },
  { id: '11', name: '文就维度', code: 'xzwd' },
  { id: '12', name: '没有维度', code: 'xzwd' },
  { id: '13', name: '和村维度', code: 'xzwd' },
  { id: '14', name: '里其维度', code: 'xzwd' },
  { id: '15', name: '他年维度', code: 'xzwd' },
  { id: '16', name: '轻人维度', code: 'xzwd' },
  { id: '17', name: '一样维度', code: 'xzwd' },
  { id: '18', name: '外出维度', code: 'xzwd' },
  { id: '19', name: '务工维度', code: 'xzwd' },
  { id: '20', name: '而是维度', code: 'xzwd' },
  { id: '21', name: '留在维度', code: 'xzwd' },
  { id: '22', name: '家中维度', code: 'xzwd' },
  { id: '23', name: '成了维度', code: 'xzwd' },
  { id: '24', name: '一名维度', code: 'xzwd' },
  { id: '25', name: '土特维度', code: 'xzwd' },
  { id: '26', name: '产搬维度', code: 'xzwd' },
  { id: '27', name: '运工维度', code: 'xzwd' },
  { id: '28', name: '每天维度', code: 'xzwd' },
  { id: '29', name: '他骑维度', code: 'xzwd' },
  { id: '30', name: '着摩维度', code: 'xzwd' },
  { id: '31', name: '托车维度', code: 'xzwd' },
  { id: '32', name: '穿梭维度', code: 'xzwd' },
  { id: '33', name: '在山维度', code: 'xzwd' },
  { id: '34', name: '向村维度', code: 'xzwd' },
  { id: '35', name: '里的维度', code: 'xzwd' },
  { id: '36', name: '老人维度', code: 'xzwd' },
  { id: '37', name: '收购维度', code: 'xzwd' },
  { id: '38', name: '土特维度', code: 'xzwd' },
  { id: '39', name: '产然维度', code: 'xzwd' },
  { id: '40', name: '后通维度', code: 'xzwd' },
  { id: '41', name: '过网维度', code: 'xzwd' },
  { id: '42', name: '店卖维度', code: 'xzwd' },
  { id: '43', name: '到各维度', code: 'xzwd' },
  { id: '44', name: '地年维度', code: 'xzwd' },
  { id: '45', name: '宋建维度', code: 'xzwd' },
  { id: '46', name: '文的维度', code: 'xzwd' },
  { id: '47', name: '销售维度', code: 'xzwd' },
  { id: '48', name: '额突维度', code: 'xzwd' },
  { id: '49', name: '破了维度', code: 'xzwd' },
  { id: '50', name: '万中维度', code: 'xzwd' },
]

import mockUtil from '../mock-util.js'

export default {
  name: 'demData',
  getData(param) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(mockUtil.query(_dems, param))
      }, 500)
    })
  },
}
