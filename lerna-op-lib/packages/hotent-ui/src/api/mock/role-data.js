const _roles = [
  { id: '1', name: '行政角色', code: 'aa' },
  { id: '2', name: '项目角色', code: 'bb' },
  { id: '3', name: '区域角色', code: 'cc' },
  { id: '4', name: '行业角色', code: 'dd' },
  { id: '5', name: '战略角色', code: 'ee' },
  { id: '6', name: '因家角色', code: 'ff' },
  { id: '7', name: '庭原角色', code: 'gg' },
  { id: '8', name: '因年角色', code: 'ee' },
  { id: '9', name: '以后角色', code: 'ff' },
  { id: '10', name: '宋建角色', code: 'qq' },
  { id: '11', name: '文就角色', code: 'ww' },
  { id: '12', name: '没有角色', code: 'ee' },
  { id: '13', name: '和村角色', code: 'rr' },
  { id: '14', name: '里其角色', code: 'tt' },
  { id: '15', name: '他年角色', code: 'yy' },
  { id: '16', name: '轻人角色', code: 'xuuzwd' },
  { id: '17', name: '一样角色', code: 'ii' },
  { id: '18', name: '外出角色', code: 'oo' },
  { id: '19', name: '务工角色', code: 'xzppwd' },
  { id: '20', name: '而是角色', code: 'xzllwd' },
  { id: '21', name: '留在角色', code: 'xkkzwd' },
  { id: '22', name: '家中角色', code: 'xzjjwd' },
  { id: '23', name: '成了角色', code: 'xzwhhd' },
  { id: '24', name: '一名角色', code: 'xzggwd' },
  { id: '25', name: '土特角色', code: 'xzffwd' },
  { id: '26', name: '产搬角色', code: 'xzwddd' },
  { id: '27', name: '运工角色', code: 'xsszwd' },
  { id: '28', name: '每天角色', code: 'xzaawd' },
  { id: '29', name: '他骑角色', code: 'xzwzzd' },
  { id: '30', name: '着摩角色', code: 'xxxzwd' },
  { id: '31', name: '托车角色', code: 'xzwccd' },
  { id: '32', name: '穿梭角色', code: 'xvvzwd' },
  { id: '33', name: '在山角色', code: 'xzbbwd' },
  { id: '34', name: '向村角色', code: 'xnnzwd' },
  { id: '35', name: '里的角色', code: 'xzmmwd' },
  { id: '36', name: '老人角色', code: 'xzfgwd' },
  { id: '37', name: '收购角色', code: 'xrtzwd' },
  { id: '38', name: '土特角色', code: 'xerzwd' },
  { id: '39', name: '产然角色', code: 'xzwewd' },
  { id: '40', name: '后通角色', code: 'xzqwwd' },
  { id: '41', name: '过网角色', code: 'xzaswd' },
  { id: '42', name: '店卖角色', code: 'xzAwd' },
  { id: '43', name: '到各角色', code: 'xzwd' },
  { id: '44', name: '地年角色', code: 'xzSDFwd' },
  { id: '45', name: '宋建角色', code: 'xzRTwd' },
  { id: '46', name: '文的角色', code: 'xzYUwd' },
  { id: '47', name: '销售角色', code: 'xzFwd' },
  { id: '48', name: '额突角色', code: 'xzwXZd' },
  { id: '49', name: '破了角色', code: 'xzDFwd' },
  { id: '50', name: '万中角色', code: 'xEWzwd' },
]
import mockUtil from '../api/mock-util.js'

export default {
  name: 'demData',
  getData(param) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(mockUtil.query(_roles, param))
      }, 500)
    })
  },
}
