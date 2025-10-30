// 户型
export const huxing = [
  { type: 'huxing', code: 'yijushi', name: '一居室' },
  { type: 'huxing', code: 'liangjushi', name: '两居室' },
  { type: 'huxing', code: 'sanjushi', name: '三居室' },
  { type: 'huxing', code: 'sijushi', name: '四居室' },
  { type: 'huxing', code: 'wujushijiyishang', name: '五居室及以上' },
  { type: 'huxing', code: 'lofegongyu', name: 'loft公寓' },
  { type: 'huxing', code: 'bieshuhaozhai', name: '别墅豪宅' },
  { type: 'huxing', code: 'qita', name: '其他' }
]

// 空间
export const kongjian = [
  { type: 'kongjian', code: 'ruhu', name: '入户', bindCategory: 'category_yigui,category_mumen' },
  { type: 'kongjian', code: 'keting', name: '客厅', bindCategory: 'category_yigui,category_mumen' },
  { type: 'kongjian', code: 'chufang', name: '厨房', bindCategory: 'category_chugui,category_weiyu' },
  { type: 'kongjian', code: 'canting', name: '餐厅', bindCategory: 'category_chugui,category_weiyu,category_yigui,category_mumen' },
  { type: 'kongjian', code: 'zhuwo', name: '主卧', bindCategory: 'category_yigui,category_mumen' },
  { type: 'kongjian', code: 'ciwo', name: '次卧', bindCategory: 'category_yigui,category_mumen' },
  { type: 'kongjian', code: 'ertongfang', name: '儿童房', bindCategory: 'category_yigui,category_mumen' },
  { type: 'kongjian', code: 'duogongnengfang', name: '多功能房', bindCategory: 'category_yigui,category_mumen' },
  { type: 'kongjian', code: 'yangtai', name: '阳台', bindCategory: 'category_yigui,category_mumen,category_chugui,category_weiyu' },
  { type: 'kongjian', code: 'weishengjian', name: '卫生间', bindCategory: 'category_chugui,category_weiyu' },
  { type: 'kongjian', code: 'yimaojian', name: '衣帽间', bindCategory: 'category_yigui,category_mumen' },
  { type: 'kongjian', code: 'shufang', name: '书房', bindCategory: 'category_yigui,category_mumen' },
  { type: 'kongjian', code: 'qita1', name: '其他' }
]

// 风格
export const fengge = [
  { type: 'fengge', code: 'xiandaijianyue', name: '简约' },
  { type: 'fengge', code: 'xinzhongshi', name: '新中式' },
  { type: 'fengge', code: 'beiou', name: '北欧' },
  { type: 'fengge', code: 'jianou', name: '简欧' },
  { type: 'fengge', code: 'qingshe', name: '轻奢' },
  { type: 'fengge', code: 'rishi', name: '日式' },
  { type: 'fengge', code: 'qita', name: '其他' }
]

// 面积
export const mianji = [
  // 橱柜、卫浴标签
  { type: 'mianji', code: '4m²yixia', name: '4m²以下', bindCategory: 'category_chugui,category_weiyu', min: 0, max: 4 },
  { type: 'mianji', code: '4m²-8m²', name: '4m²-8m²', bindCategory: 'category_chugui,category_weiyu', min: 4, max: 8 },
  { type: 'mianji', code: '8m²-12m²', name: '8m²-12m²', bindCategory: 'category_chugui,category_weiyu', min: 8, max: 12 },
  { type: 'mianji', code: '12m²yishang', name: '12m²以上', bindCategory: 'category_chugui,category_weiyu', min: 12, max: 9999999 },

  // 集成家居、木门标签
  { type: 'mianji', code: '60㎡yixia', name: '60㎡以下', bindCategory: 'category_yigui,category_mumen', min: 0, max: 60 },
  { type: 'mianji', code: '60-90㎡', name: '60-90㎡', bindCategory: 'category_yigui,category_mumen', min: 60, max: 90 },
  { type: 'mianji', code: '90-130㎡', name: '90-130㎡', bindCategory: 'category_yigui,category_mumen', min: 90, max: 130 },
  { type: 'mianji', code: '130㎡yishang', name: '130㎡以上', bindCategory: 'category_yigui,category_mumen', min: 130, max: 9999999 }
]
// 面积 多品牌品类时
export const mianji2 = [
  { type: 'mianji', code: '4m²yixia', name: '4m²以下', min: 0, max: 4 },
  { type: 'mianji', code: '4m²-8m²', name: '4m²-8m²', min: 4, max: 8 },
  { type: 'mianji', code: '8m²-12m²', name: '8m²-12m²', min: 8, max: 12 },
  { type: 'mianji', code: '12m²yishang', name: '12m²以上', min: 12, max: 30 },
  { type: 'mianji', code: '60㎡yixia', name: '60㎡以下', min: 30, max: 60 },
  { type: 'mianji', code: '60-90㎡', name: '60-90㎡', min: 60, max: 90 },
  { type: 'mianji', code: '90-130㎡', name: '90-130㎡', min: 90, max: 130 },
  { type: 'mianji', code: '130㎡yishang', name: '130㎡以上', min: 130, max: 9999999 }
]
// 布局
export const buju = [
  { type: 'buju', code: 'Lxing', name: 'L型' },
  { type: 'buju', code: 'Uxing', name: 'U型' },
  { type: 'buju', code: 'yizixing', name: '一字型' },
  { type: 'buju', code: 'Fxing', name: 'F型' },
  { type: 'buju', code: 'daotaixing', name: '岛台型' },
  { type: 'buju', code: 'qitabuju', name: '其他' }
]

// 门板 - 只有橱柜显示
export const menbanfenlei = [
  { type: 'menbanfenlei', code: 'aijiaban', name: '爱家板' },
  { type: 'menbanfenlei', code: 'sanweimo', name: '三维膜' },
  { type: 'menbanfenlei', code: 'chaojingban', name: '超晶板' },
  { type: 'menbanfenlei', code: 'baofumo', name: '包覆膜' },
  { type: 'menbanfenlei', code: 'shimu', name: '实木' },
  { type: 'menbanfenlei', code: 'kaoqi', name: '烤漆' }
]

// 热门小区
export const remenxiaoqu = [
  { type: 'remenxiaoqu', code: 'hengda', name: '恒大' },
  { type: 'remenxiaoqu', code: 'baoli', name: '保利' },
  { type: 'remenxiaoqu', code: 'wanke', name: '万科' },
  { type: 'remenxiaoqu', code: 'biguiyuan', name: '碧桂园' },
  { type: 'remenxiaoqu', code: 'rongchuang', name: '融创' },
  { type: 'remenxiaoqu', code: 'lvdi', name: '绿地' },
  { type: 'remenxiaoqu', code: 'huarun', name: '华润' },
  { type: 'remenxiaoqu', code: 'jinmaofu', name: '金茂府' },
  { type: 'remenxiaoqu', code: 'shimao', name: '世茂' },
  { type: 'remenxiaoqu', code: 'wanda', name: '万达' }
]

// 色系
export const sexi = [
  { type: 'sexi', code: 'shense', name: '深色' },
  { type: 'sexi', code: 'qianse', name: '浅色' },
  { type: 'sexi', code: 'zhongxingse', name: '中性色' }
]
