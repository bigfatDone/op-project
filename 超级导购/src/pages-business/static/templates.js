export const extendInfoDefault = {
  h5url: '',
  linkType: '',
  styleClass: '',
  wechatAppid: '',
  wechatOpenType: '',
  wechatUrl: ''
}
export const imageDefault = {
  extendInfo: extendInfoDefault,
  fullPath: '',
  name: '',
  path: '',
  size: 0,
  sort: 0
}
export const textDefault = {
  content: '',
  extendInfo: extendInfoDefault,
  sort: 0
}
export const imageTextDefault = {
  image: imageDefault,
  text: textDefault
}
export const components = {
  text_24: {
    ctrlType: 'text_24',
    inputType: 'textarea',
    desc: '文字',
    span: 24,
    isAdd: false,
    value: [
      {
        text: textDefault
      }
    ]
  },
  image_6: {
    ctrlType: 'image_6',
    desc: '图片',
    span: 6,
    isAdd: true,
    value: [
      {
        image: imageDefault
      },
      {
        image: imageDefault
      },
      {
        image: imageDefault
      },
      {
        image: imageDefault
      },
      {
        image: imageDefault
      },
      {
        image: imageDefault
      },
      {
        image: imageDefault
      },
      {
        image: imageDefault
      }
    ]
  },
  image_text_24: {
    ctrlType: 'image_text_24',
    inputType: 'text',
    desc: '图文',
    span: 24,
    isAdd: true,
    value: [imageTextDefault]
  },
  image_text_12: {
    ctrlType: 'image_text_12',
    inputType: 'text',
    desc: '图文',
    span: 12,
    isAdd: true,
    value: [imageTextDefault, imageTextDefault]
  },
  image_text_8: {
    ctrlType: 'image_text_8',
    inputType: 'text',
    desc: '图文',
    span: 8,
    isAdd: true,
    value: [imageTextDefault, imageTextDefault, imageTextDefault]
  }
}

export const defaultTemplates = {
  tpl_common_content_1: {
    desc: '图文模板1',
    code: 'tpl_common_content_1',
    columns: [components.image_text_24, components.image_text_12]
  },
  tpl_common_content_2: {
    desc: '图文模板2',
    code: 'tpl_common_content_2',
    columns: [components.text_24, components.image_text_12, components.image_text_8, components.text_24]
  },
  tpl_common_content_3: {
    desc: '图文模板3',
    code: 'tpl_common_content_3',
    columns: [components.image_6, components.text_24]
  },
  tpl_common_wechat_friend: {
    desc: '朋友圈素材',
    code: 'tpl_common_wechat_friend',
    columns: [components.image_text_24]
  }
}
