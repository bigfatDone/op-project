export const formObj = {
  base_info: {
    title: '基础信息',
    icon: 'jibenxinxi',
    show: true,
    sort: 0,
    field: [
      {
        show: true,
        require: true,
        label: '房屋面积',
        type: 'input',
        inputType: 'digit',
        maxlength: 10,
        value: '',
        placeholder: '请输入面积',
        unit: '㎡'
      },
      {
        show: true,
        require: true,
        label: '房型',
        type: 'multipleInput',
        inputType: 'number',
        maxlength: 2,
        values: [
          { value: '', unit: '房' },
          { value: '', unit: '厅' }
        ]
      },
      {
        show: true,
        require: true,
        label: '入住时间',
        value: '',
        code: '',
        type: 'picker',
        dictKey: 'ruzhushijian',
        options: []
      },
      {
        show: true,
        require: true,
        label: '装修进度',
        value: '',
        code: '',
        type: 'picker',
        dictKey: 'zhuangxiujindu',
        options: []
      },
      {
        show: true,
        require: true,
        label: '装修类型',
        value: '',
        code: '',
        type: 'picker',
        dictKey: 'zhuangxiuleixing',
        options: []
      }
    ]
  },
  family_info: {
    title: '家庭情况',
    icon: 'jiatingqingkuang',
    show: true,
    sort: 1,
    field: [
      {
        show: true,
        require: true,
        label: '业主年龄',
        value: '',
        code: '',
        type: 'picker',
        dictKey: 'yezhunianling',
        options: []
      },
      {
        show: true,
        require: true,
        label: '家庭常住人口数量',
        labelWidth: 200,
        value: '',
        code: '',
        type: 'picker',
        dictKey: 'jiatingchangzhurenkoushuliang',
        options: []
      },
      {
        show: true,
        require: true,
        label: '家里是否有小孩',
        value: '',
        code: '',
        type: 'picker',
        dictKey: 'jialishifouyouxiaohai',
        options: []
      },
      {
        show: false,
        require: false,
        label: '小孩数量',
        value: '',
        code: '',
        key: 'childrenNum',
        type: 'picker',
        dictKey: 'xiaohaishuliang',
        options: []
      },
      {
        show: true,
        require: true,
        label: '家里是否有老人',
        value: '',
        code: '',
        type: 'picker',
        dictKey: 'jialishifouyoulaoren',
        options: []
      }
    ]
  }
}
export const spaceObj = {
  chufang_space: {
    addTitle: '厨房',
    category: 'category_chugui',
    title: '厨房空间',
    icon: 'kongjian',
    show: true,
    sort: 2,
    field: [
      {
        show: true,
        require: true,
        label: '厨房使用者',
        value: '',
        code: '',
        type: 'radio',
        dictKey: 'chufangshiyongzhe',
        options: [],
        showOther: false,
        otherValue: ''
      },
      {
        show: true,
        require: true,
        label: '使用者身高',
        value: '',
        code: '',
        type: 'picker',
        dictKey: 'shiyongzheshengao',
        defaultIndex: 65,
        min: 100,
        max: 250,
        unit: 'cm'
      },
      {
        show: true,
        require: false,
        label: '风格色调偏好',
        fontSize: '30rpx',
        fontWeight: '600',
        type: 'title'
      },
      {
        show: true,
        require: true,
        label: '材质偏好',
        value: '',
        code: '',
        type: 'radio',
        dictKey: 'caizhipianhao',
        options: []
      },
      {
        show: true,
        require: true,
        label: '色彩偏好',
        value: '',
        code: '',
        type: 'radio',
        dictKey: 'secaipianhao',
        options: []
      },
      {
        show: true,
        require: true,
        label: '纹理偏好(多选)',
        value: [],
        code: [],
        type: 'checkbox',
        dictKey: 'wenlipianhao',
        options: []
      },
      {
        require: false,
        show: true,
        label: '烹饪习惯(多选)',
        type: 'title',
        fontSize: '30rpx',
        fontWeight: '600'
      },
      {
        show: true,
        require: true,
        label: '中厨',
        value: [],
        code: [],
        type: 'checkbox',
        dictKey: 'zhongchu',
        options: []
      },
      {
        show: true,
        require: true,
        label: '西厨',
        value: [],
        code: [],
        type: 'checkbox',
        dictKey: 'xichu',
        options: []
      },
      {
        show: true,
        require: true,
        label: '厨房电器(多选)',
        value: [],
        code: [],
        type: 'checkbox',
        dictKey: 'chufangdianqi',
        options: [],
        showOther: false,
        otherValue: ''
      },
      {
        show: true,
        require: true,
        label: '厨房面积',
        value: '',
        code: '',
        type: 'picker',
        dictKey: 'chufangmianji',
        options: []
      },
      {
        show: true,
        require: true,
        label: '厨房预算',
        value: '',
        code: '',
        type: 'picker',
        dictKey: 'chufangyusuan',
        options: []
      }
    ]
  },
  weiyu_space: {
    addTitle: '卫浴',
    category: 'category_weiyu',
    title: '卫浴空间',
    icon: 'kongjian',
    show: true,
    sort: 3,
    field: [
      {
        show: true,
        require: true,
        label: '选择产品(多选)',
        value: [],
        code: [],
        type: 'checkbox',
        dictKey: 'xuanzeshanpin',
        options: []
      },
      {
        show: true,
        require: true,
        label: '卫生间面积',
        value: '',
        code: '',
        type: 'picker',
        dictKey: 'weishengjianmianji',
        options: []
      },
      {
        show: true,
        require: true,
        label: '卫生间数量',
        value: '',
        code: '',
        type: 'picker',
        dictKey: 'weishengjianshuliang',
        options: []
      },
      {
        show: true,
        require: true,
        label: '卫浴预算',
        value: '',
        code: '',
        type: 'picker',
        dictKey: 'weiyuyusuan',
        options: []
      }
    ]
  },
  zhuwokongjian: {
    addTitle: '主卧',
    title: '主卧空间',
    icon: 'kongjian',
    show: true,
    sort: 4,
    field: [
      {
        show: true,
        require: true,
        label: '主卧空间(多选)',
        value: [],
        code: [],
        type: 'checkbox',
        dictKey: 'zhuwokongjian',
        options: [],
        showOther: false,
        otherValue: ''
      }
    ]
  },
  ertongfangchanpin: {
    addTitle: '儿童房',
    title: '儿童房',
    icon: 'kongjian',
    show: true,
    sort: 5,
    field: [
      {
        show: true,
        require: true,
        label: '儿童房产品(多选)',
        value: [],
        code: [],
        type: 'checkbox',
        dictKey: 'ertongfangchanpin',
        options: [],
        showOther: false,
        otherValue: ''
      }
    ]
  },
  duogongnengfang: {
    addTitle: '多功能房',
    title: '多功能房',
    icon: 'kongjian',
    show: true,
    sort: 6,
    field: [
      {
        show: true,
        require: true,
        label: '相关用途(多选)',
        value: [],
        code: [],
        type: 'checkbox',
        dictKey: 'duogongnengfang',
        options: []
      }
    ]
  },
  kewokongjian: {
    addTitle: '客卧',
    title: '客卧空间',
    icon: 'kongjian',
    show: true,
    sort: 7,
    field: [
      {
        show: true,
        require: true,
        label: '客卧产品(多选)',
        value: [],
        code: [],
        type: 'checkbox',
        dictKey: 'kewokongjian',
        options: []
      },
      {
        show: true,
        require: false,
        label: '常卧常住人',
        type: 'input',
        inputType: 'text',
        value: '',
        placeholder: '请输入'
      },
      {
        show: true,
        require: false,
        label: '床的尺寸',
        type: 'multipleInput',
        inputType: 'number',
        values: [
          { value: '', pre: '长', unit: 'm' },
          { value: '', pre: '宽', unit: 'm' }
        ]
      }
    ]
  },
  yangtaikongjian: {
    addTitle: '阳台',
    title: '阳台空间',
    icon: 'kongjian',
    show: true,
    sort: 8,
    field: [
      {
        show: true,
        require: true,
        label: '阳台空间(多选)',
        value: [],
        code: [],
        type: 'checkbox',
        dictKey: 'yangtaikongjian',
        options: []
      }
    ]
  },
  muhuchanpin: {
    addTitle: '木户',
    title: '木户产品',
    icon: 'kongjian',
    show: true,
    sort: 9,
    field: [
      {
        show: true,
        require: true,
        label: '木户产品(多选)',
        value: [],
        code: [],
        type: 'checkbox',
        dictKey: 'muhuchanpin',
        options: [],
        showOther: false,
        otherValue: ''
      },
      {
        show: true,
        require: true,
        label: '樘数',
        placeholder: '请输入',
        value: '',
        maxlength: 10,
        type: 'input',
        inputType: 'number'
      }
    ]
  },
  ketingkongjian: {
    addTitle: '客厅',
    title: '客厅空间',
    icon: 'kongjian',
    show: true,
    sort: 10,
    field: [
      {
        show: true,
        require: true,
        label: '客厅空间(多选)',
        value: [],
        code: [],
        type: 'checkbox',
        dictKey: 'ketingkongjian',
        options: [],
        showOther: false,
        otherValue: ''
      }
    ]
  },
  cantingkongjian: {
    addTitle: '餐厅',
    title: '餐厅空间',
    icon: 'kongjian',
    show: true,
    sort: 11,
    field: [
      {
        show: true,
        require: true,
        label: '餐厅空间(多选)',
        value: [],
        code: [],
        type: 'checkbox',
        dictKey: 'cantingkongjian',
        options: [],
        showOther: false,
        otherValue: ''
      }
    ]
  },
  ruhukongjian: {
    addTitle: '入户',
    title: '入户空间',
    icon: 'kongjian',
    show: true,
    sort: 12,
    field: [
      {
        show: true,
        require: true,
        label: '入户空间(多选)',
        value: [],
        code: [],
        type: 'checkbox',
        dictKey: 'ruhukongjian',
        options: [],
        showOther: false,
        otherValue: ''
      }
    ]
  }
}
