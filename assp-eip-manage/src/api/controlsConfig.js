export const basicComponents = [
  {
    ctrlType: "input",
    name: "",
    desc: "单行文本",
    icon: "icon-single",
    options: {
      width: "100%",
      isWidth: true,
      defaultValue: "",
      isCountDate: false,
      mathExp: "",
      isStartDate: "",
      isEndDate: "",
      countFormat: "day",
      dataType: "string|number",
      validateList: [],
      validate: "",
      validateType:
        "confirmed|email|regex|min|max|min_value|max_value|isAfter|isBefore|isStart|isEnd|numeric|between|is|digits|mobile|required|alpha_spaces|alpha_dash|alpha_num|alpha|frontJSValidate|backendValidate",
      advancedProperty: "isInputEdit|isBindIdentity|inputType|dateCount",
      placeholder: "",
      disabled: false,
      basicsProperty: "input",
      bindIdentityjson: {}, //流水号对象
      formulasDiyJs: "",
      unit: [],
      showFlag: false
    }
  },
  {
    ctrlType: "textarea",
    name: "",
    desc: "多行文本",
    icon: "icon-textarea",
    options: {
      width: "100%",
      isWidth: true,
      defaultValue: "",
      dataType: "string|text",
      validateList: [],
      validateType: "regex|min|max|required|frontJSValidate|backendValidate",
      advancedProperty: "isEditor|isInputEdit",
      disabled: false,
      placeholder: "",
      formulasDiyJs: ""
    }
  },
  {
    ctrlType: "property-text",
    name: "",
    desc: "属性文本",
    icon: "icon-textarea",
    options: {
      width: "100%",
      defaultValue: "",
      dataType: "string|text",
      validateList: [],
      validateType: "regex|min|max|required|frontJSValidate|backendValidate",
      disabled: false,
      placeholder: "",
      basicsProperty: "textValue",
      advancedProperty: "isEditor",
      textValue: "",
      formulasDiyJs: ""
    }
  },
  {
    ctrlType: "number",
    name: "",
    desc: "数字",
    icon: "icon-number",
    options: {
      defaultValue: 0,
      validateType:
        "min_value|max_value|confirmed|numeric|between|digits|required|frontJSValidate|mobile",
      validateList: [],
      dataType: "number",
      filterthousandBit: "",
      filtercurrency: "",
      min: 0,
      max: 99999,
      step: 1,
      decimalDigits: 0,
      maxDecimalDigits: 0,
      mathExp: "",
      disabled: false,
      controlsPosition: "",
      advancedProperty: "inputType",
      basicsProperty: "number|currency",
      formulasDiyJs: ""
    }
  },
  {
    ctrlType: "currency",
    name: "",
    desc: "货币",
    icon: "icon-currency",
    options: {
      required: false,
      dataType: "number",
      defaultValue: 0,
      filterthousandBit: "",
      filtercurrency: "",
      min: 1,
      max: 99999,
      step: 1,
      decimalDigits: 0,
      maxDecimalDigits: 0,
      disabled: false,
      controlsPosition: "",
      mathExp: "",
      advancedProperty: "currencyControl",
      basicsProperty: "currency",
      formulasDiyJs: ""
    }
  },
  {
    ctrlType: "radio",
    name: "",
    desc: "单选框",
    icon: "icon-radio-active",
    options: {
      width: "100%",
      isWidth: true,
      inline: false,
      defaultValue: "",
      showLabel: false,
      validateType: "required|frontJSValidate",
      validateList: [],
      validate: "",
      options: [],
      required: false,
      remote: false,
      remoteOptions: [],
      props: {
        value: "value",
        label: "label"
      },
      remoteFunc: "",
      disabled: false,
      advancedProperty: "isVertical|choiceType", //高级属性
      choiceType: "static", //默认固定值
      customQuery: {}, //动态值对象
      bind: [], //绑定的返回值
      linkage: [], //联动校验表达式
      formulasDiyJs: ""
    }
  },
  {
    ctrlType: "checkbox",
    name: "",
    desc: "多选框",
    icon: "icon-check-box",
    options: {
      width: "100%",
      isWidth: true,
      inline: false,
      defaultValue: [],
      showLabel: false,
      validateType: "required|frontJSValidate",
      validateList: [],
      validate: "",
      options: [],
      required: false,
      remote: false,
      remoteOptions: [],
      props: {
        value: "value",
        label: "label"
      },
      remoteFunc: "",
      formulasDiyJs: "",
      disabled: false,
      advancedProperty: "isVertical|choiceType", //高级属性
      choiceType: "static", //默认固定值
      customQuery: {}, //动态值对象
      bind: [], //绑定的返回值
      linkage: [] //联动校验表达式
    }
  },
  {
    ctrlType: "date",
    name: "",
    desc: "日期",
    icon: "icon-date",
    options: {
      defaultValue: "",
      readonly: false,
      disabled: false,
      dataType: "date",
      editable: true,
      clearable: true,
      placeholder: "",
      startPlaceholder: "",
      validateType: "isAfter|isBefore|isStart|isEnd|required|frontJSValidate",
      validateList: [],
      validate: "",
      endPlaceholder: "",
      type: "date",
      format: "yyyy-MM-dd",
      inputFormat: "yyyy-MM-dd",
      defaultTime: "00:00:00",
      timestamp: false,
      required: false,
      basicsProperty: "date",
      formulasDiyJs: ""
    }
  },
  {
    ctrlType: "time",
    name: "",
    desc: "时间",
    icon: "icon-time",
    options: {
      defaultValue: "21:19:56",
      readonly: false,
      dataType: "date",
      disabled: false,
      editable: true,
      clearable: true,
      placeholder: "",
      startPlaceholder: "",
      type: "select", //选择器格式
      endPlaceholder: "",
      isRange: false,
      arrowControl: true,
      format: "HH:mm:ss",
      inputFormat: "HH:mm:ss",
      required: false,
      basicsProperty: "time",
      formulasDiyJs: ""
    }
  },
  {
    ctrlType: "selector",
    name: "",
    desc: "选择器",
    icon: "icon-user",
    options: {
      width: "100%",
      isWidth: true,
      defaultValue: "",
      validateType: "required|frontJSValidate",
      validateList: [],
      validate: "",
      required: false,
      dataType: "string",
      pattern: "",
      placeholder: "",
      disabled: false,
      selector: { type: { alias: "eip-user-selector" }, tabsConfig: [] }, //选择器对象
      bind: [
        {
          alias: "eip-user-selector",
          key: "id",
          value: "用户ID"
        },
        {
          alias: "eip-user-selector",
          key: "account",
          value: "用户账号"
        },
        {
          alias: "eip-user-selector",
          key: "fullname",
          value: "用户姓名"
        },
        {
          alias: "eip-user-selector",
          key: "mobile",
          value: "用户手机"
        },
        {
          alias: "eip-user-selector",
          key: "email",
          value: "用户邮箱"
        },
        {
          alias: "eip-user-selector",
          key: "departmentId",
          value: "用户部门ID"
        },
        {
          alias: "eip-user-selector",
          key: "departmentName",
          value: "用户部门名称"
        }
      ],
      basicsProperty: "selector"
    }
  },
  {
    ctrlType: "attachment",
    name: "",
    desc: "附件",
    icon: "icon-attachment",
    options: {
      width: "100%",
      validateType: "required",
      validateList: [],
      validate: "",
      defaultValue: "",
      required: false,
      dataType: "string",
      pattern: "",
      placeholder: "",
      disabled: false,
      basicsProperty: "fileupload",
      templateUrl: "",
      propConf: [
        { name: "prop1" },
        { name: "prop2" },
        { name: "prop3" },
        { name: "prop4" },
        { name: "prop5" },
        { name: "prop6" }
      ], //附件扩展属性配置
      file: {
        multiple: true,
        limit: "5",
        accept: [
          "jpg",
          "jpeg",
          "png",
          "gif",
          "bmp",
          "pdf",
          "JPG",
          "JPEG",
          "PNG",
          "GIF",
          "BMP",
          "PDF",
          "doc",
          "docx",
          "xls",
          "xlsx",
          "ppt",
          "pptx",
          "rtf",
          "txt",
          "zip",
          "rar",
          "vsd",
          "dwg"
        ]
      } //文件上传对象
    }
  },
  {
    ctrlType: "mobileattachment",
    name: "",
    desc: "手机端附件",
    icon: "icon-attachment",
    options: {
      width: "100%",
      validateType: "required",
      validateList: [],
      validate: "",
      defaultValue: "",
      required: false,
      dataType: "string",
      pattern: "",
      placeholder: "",
      disabled: false,
      basicsProperty: "mobilefileupload",
      templateUrl: "",
      propConf: [
        { name: "prop1" },
        { name: "prop2" },
        { name: "prop3" },
        { name: "prop4" },
        { name: "prop5" },
        { name: "prop6" }
      ], //附件扩展属性配置
      file: {
        limit: "5",
        multiple: true,
        businessType: "ASSP",
        fuFileCatelog: "subsidy",
        fileMaxSize: "100",
        size: "100",
        fileUploadType: ["camera", "video", "pickImg", "pickVideo"],
        accept: [
          "jpg",
          "jpeg",
          "png",
          "gif",
          "bmp",
          "pdf",
          "JPG",
          "JPEG",
          "PNG",
          "GIF",
          "BMP",
          "PDF",
          "doc",
          "docx",
          "xls",
          "xlsx",
          "ppt",
          "pptx",
          "rtf",
          "txt",
          "zip",
          "rar",
          "vsd",
          "dwg"
        ]
      } //文件上传对象
    }
  },
  {
    ctrlType: "select",
    name: "",
    desc: "下拉框",
    isMultiple: false,
    icon: "icon-select",
    options: {
      width: "100%",
      isWidth: true,
      defaultValue: "",
      checked: false,
      multiple: false,
      disabled: false,
      clearable: false,
      placeholder: "",
      required: false,
      showLabel: false,
      validateType: "required|frontJSValidate",
      validateList: [],
      validate: "",
      options: [],
      remote: false,
      filterable: false,
      allowCreate: false,
      remoteOptions: [],
      props: {
        value: "value",
        label: "label"
      },
      remoteFunc: "",
      basicsProperty: "selectConfig|choiceType",
      choiceType: "static", //默认固定值
      customQuery: { valueBind: "", labelBind: "", conditionfield: [] }, //动态值对象
      bind: [], //绑定的返回值
      linkage: [], //联动校验表达式,
      formulasDiyJs: ""
    }
  },
  {
    ctrlType: "dropdown",
    name: "",
    desc: "下拉树",
    icon: "icon-dropdown-tree",
    isMultiple: false,
    options: {
      width: "100%",
      isWidth: true,
      defaultValue: "",
      multiple: false,
      disabled: false,
      clearable: false,
      placeholder: "",
      required: false,
      showLabel: false,
      validateType: "required|frontJSValidate",
      validateList: [],
      validate: "",
      options: [],
      remote: false,
      filterable: false,
      allowCreate: false,
      remoteOptions: [],
      props: {
        value: "value",
        label: "label"
      },
      remoteFunc: "",
      basicsProperty: "selectConfig|choiceType",
      choiceType: "dynamic", //默认固定值
      customQuery: { valueBind: "", labelBind: "", conditionfield: [] }, //动态值对象
      bind: [], //绑定的返回值,
      formulasDiyJs: ""
    }
  },
  {
    ctrlType: "switch",
    name: "",
    desc: "开关",
    icon: "icon-switch",
    options: {
      defaultValue: "true",
      activeValue: "true",
      inactiveValue: "false",
      activeText: "",
      inactiveText: "",
      disabled: true,
      validateType: "required",
      validateList: [],
      validate: "",
      formulasDiyJs: ""
    }
  },
  {
    ctrlType: "text",
    name: "",
    desc: "文本",
    icon: "icon-text",
    options: {
      showFlags: "",
      defaultValue: "This is a text",
      noBindModel: true,
      customClass: "",
      basicsProperty: "textValue"
    }
  },
  {
    ctrlType: "dic",
    name: "",
    desc: "数据字典",
    icon: "icon-dic",
    options: {
      width: "100%",
      isWidth: true,
      defaultValue: "",
      basicsProperty: "dicConfig",
      bind: [], //绑定
      dic: "", //字典别名
      filterable: false, //字典是否可搜索
      placeholder: ""
    }
  },
  {
    ctrlType: "iframe",
    name: "",
    desc: "iframe面板",
    icon: "icon-iframe",
    noBasics: true,
    options: {
      iframeSrc: "",
      iframeSrcHeight: "300",
      noBindModel: true,
      iframeSrcWidth: "100%",
      frameborder: "1",
      lableColor: "",
      basicsProperty: "iframe"
    }
  },
  {
    ctrlType: "image",
    name: "",
    desc: "图片",
    icon: "icon-image",
    options: {
      defaultValue: [],
      size: {},
      isDisplay: false,
      noBindModel: true,
      imgSrc: "",
      fileJson: "",
      tokenFunc: "funcGetToken",
      basicsProperty: "img"
    }
  }
];

export const advanceComponents = [
  {
    ctrlType: "button",
    name: "",
    desc: "按钮",
    icon: "icon-button",
    options: {
      noBindModel: false,
      defaultType: "String",
      basicsProperty: "onetextBtn",
      bindEventjson: { name: "选择", icon: "", isShowInput: true }
    },
    noTitle: false,
    noPlaceholder: false,
    noTooltip: false
  },
  {
    ctrlType: "dialog",
    name: "",
    desc: "对话框",
    icon: "icon-dialog",
    options: {
      width: "100%",
      isWidth: true,
      validateType: "required|frontJSValidate",
      validateList: [],
      validate: "",
      defaultType: "String",
      basicsProperty: "custDialog",
      customDialogjson: {
        name: "请选择",
        icon: "",
        custDialog: { conditions: [], mappingConf: [] },
        resultField: [],
        isShowInput: true
      }
    }
  },
  // {
  //     ctrlType: 'relation',
  //     name: '',
  //     desc: '关联数据',
  //     icon: 'icon-relation',
  //     options: {
  //         validateType: 'required|frontJSValidate',
  //         validateList: [],
  //         validate: "",
  //         defaultType: 'String',
  //         basicsProperty:'relation',
  //         customQuery:{valueBind:"",labelBind:"",conditionfield:[]},//动态值对象
  //         bind:[],//绑定的返回值
  //     }
  // },
  {
    ctrlType: "related-process",
    name: "",
    desc: "相关流程",
    icon: "icon-flow2",
    options: {
      defaultType: "String",
      basicsProperty: "isPaging",
      isPaging: true, //是否分页
      pageSize: 10 //默认分页大小
    }
  },
  {
    ctrlType: "process-attachments",
    name: "",
    desc: "流程资料",
    icon: "icon-flow2",
    options: {
      defaultType: "String",
      basicsProperty: "attchments",
      validateList: []
    }
  },
  {
    ctrlType: "immediate-single",
    name: "",
    desc: "实时单行",
    icon: "icon-single2",
    options: {
      width: "100%",
      defaultType: "String",
      noBindModel: true,
      basicsProperty: "script"
    }
  },
  {
    ctrlType: "immediate-textarea",
    name: "",
    desc: "实时多行",
    icon: "icon-textarea2",
    options: {
      width: "100%",
      defaultValue: "",
      dataType: "string|text",
      noBindModel: true,
      placeholder: "",
      basicsProperty: "script"
    }
  },
  {
    ctrlType: "milepost",
    name: "",
    desc: "里程碑",
    icon: "icon-milepost",
    noTitle: true,
    noPlaceholder: true,
    noTooltip: true,
    options: {
      placeholder: "",
      defaultValue: "",
      width: "100%",
      basicsProperty: "stepControl",
      steps: [{ title: "", description: "" }]
    }
  },
  {
    ctrlType: "autocomplete",
    name: "",
    desc: "自动完成",
    icon: "icon-autocomplete",
    options: {
      dataType: "string|number",
      validateType:
        "confirmed|email|regex|min|max|min_value|max_value|isAfter|isBefore|isStart|isEnd|numeric|between|is|digits|mobile|required|alpha_spaces|alpha_dash|alpha_num|alpha|frontJSValidate",
      placeholder: "",
      defaultValue: "",
      validateList: [],
      disabled: false,
      validate: "",
      required: false,
      width: "100%",
      basicsProperty: "selectConfig|choiceType", //高级属性
      choiceType: "static", //默认固定值
      customQuery: {}, //动态值对象
      bind: [], //绑定的返回值
      options: []
    }
  },
  {
    ctrlType: "eip-cascader",
    name: "",
    desc: "级联",
    icon: "icon-cascader",
    options: {
      required: false,
      validateType: "required|frontJSValidate",
      validateList: [],
      validate: "",
      defaultValue: [],
      width: "",
      placeholder: "",
      disabled: false,
      clearable: false,
      remote: true,
      remoteOptions: [],
      props: {
        value: "value",
        label: "label",
        children: "children"
      },
      remoteFunc: "",
      basicsProperty: "selectConfig|choiceType",
      choiceType: "dynamic", //默认固定值
      customQuery: { valueBind: "", labelBind: "", conditionfield: [] }, //动态值对象
      bind: [], //绑定的返回值
      linkage: [] //联动校验表达式
    }
  }
];

export const layoutComponents = [
  {
    ctrlType: "flex",
    name: "flex布局",
    desc: "flex布局",
    icon: "icon-table2",
    isLayout: true,
    list: [],
    options: {}
  },
  {
    ctrlType: "tab",
    name: "",
    desc: "tab布局",
    icon: "icon-tab",
    isLayout: true,
    columns: [
      {
        span: "标签页1",
        list: []
      }
    ],
    options: {
      gutter: 0,
      nextCheck: "",
      type: "", //风格类型
      justify: "start",
      align: "top"
    }
  },
  {
    ctrlType: "grid",
    name: "",
    desc: "栅格布局",
    icon: "icon-grid",
    isLayout: true,
    columns: [
      {
        span: 12,
        list: []
      },
      {
        span: 12,
        list: []
      }
    ],
    options: {
      gutter: 0,
      justify: "start",
      align: "top"
    }
  },
  {
    ctrlType: "page",
    name: "",
    desc: "分页布局",
    icon: "icon-page-seprator",
    isLayout: true,
    columns: [
      {
        list: []
      }
    ]
  },
  {
    ctrlType: "accordion",
    name: "",
    desc: "折叠面板",
    icon: "icon-accordion",
    isLayout: true,
    columns: [
      {
        span: "折叠面板",
        idKey: Date.parse(new Date()) + "a",
        isOpen: false,
        list: [],
        showflag: ""
      }
    ],
    options: {
      gutter: 0,
      justify: "start",
      nextCheck: "",
      accordion: "false",
      activeNames: [],
      align: "top",
      diyJs: ""
    }
  },
  {
    ctrlType: "subtable",
    name: "子表",
    desc: "子表",
    icon: "icon-table2",
    isLayout: true,
    customHeader: "",
    list: [],
    options: {
      showLabel: true,
      boSubEntity: "",
      subTablePath: "",
      relation: ""
    },
    customDialogjson: {
      name: "子表回填",
      icon: "",
      custDialog: { conditions: [], mappingConf: [] },
      resultField: []
    },
    subtableBackfill: false
  }
];

export const validateRules = [
  {
    key: "confirmed",
    isInput: true,
    isBoData: true,
    type: "string|number|text|date",
    inputType: "select", //输入框类型
    name: "相同的值 "
  },
  {
    key: "email",
    name: "电子邮箱 "
  },
  {
    key: "regex",
    isInput: true,
    inputType: "input", //输入框类型
    name: "正则表达式 "
  },
  {
    key: "min",
    isInput: true,
    inputType: "input", //输入框类型
    name: "最小文本长度 "
  },
  {
    key: "max",
    isInput: true,
    inputType: "input", //输入框类型
    name: "最大文本长度 "
  },
  {
    key: "min_value",
    isInput: true,
    inputType: "input", //输入框类型
    name: "最小数值 "
  },

  {
    key: "max_value",
    isInput: true,
    inputType: "input", //输入框类型
    name: "最大数值 "
  },
  {
    key: "isAfter",
    isInput: true,
    inputType: "select", //输入框类型
    type: "date",
    name: "日期晚于 "
  },
  {
    key: "isBefore",
    isInput: true,
    inputType: "select", //输入框类型
    type: "date",
    name: "日期早于 "
  },
  {
    key: "isStart",
    isInput: true,
    inputType: "select", //输入框类型
    type: "date",
    name: "日期不早于"
  },
  {
    key: "isEnd",
    isInput: true,
    inputType: "select", //输入框类型
    type: "date",
    name: "日期不晚于"
  },
  {
    key: "numeric",
    name: "整数 "
  },
  {
    key: "between",
    isInput: true,
    inputType: "twoInput", //输入框类型
    name: "指定范围的数字(包含最小/大值) "
  },
  {
    key: "is",
    isInput: true,
    inputType: "input", //输入框类型
    name: "指定的值 "
  },
  {
    key: "digits",
    isInput: true,
    inputType: "input", //输入框类型
    name: "指定位数的数字 "
  },
  {
    key: "mobile",
    name: "手机号码 "
  },
  {
    key: "required",
    name: "必填 "
  },
  {
    key: "alpha_spaces",
    name: "字母空格 "
  },
  {
    key: "alpha_dash",
    name: "字母数字横线下划线 "
  },
  {
    key: "alpha_num",
    name: "字母数字 "
  },
  {
    key: "alpha",
    name: "字母 "
  },
  {
    key: "frontJSValidate",
    isInput: true,
    inputType: "button", //输入框类型
    name: "JS方法校验"
  },
  {
    key: "backendValidate",
    isInput: true,
    inputType: "input", //输入框类型
    name: "后端校验 "
  }
];
export default {
  isLayoutComponents(type) {
    if (
      type == "tab" ||
      type == "subtable" ||
      type == "accordion" ||
      type == "page" ||
      type == "grid"
    ) {
      return true;
    }
    return false;
  },
  isGridLayoutComponents(type) {
    if (type == "tab" || type == "accordion" || type == "page") {
      return true;
    }
    return false;
  },
  handleLayoutComponents(vueInst) {
    let this_ = vueInst;
    let isPass = true;
    vueInst.data.list.forEach(l => {
      if (this.isLayoutComponents(l.ctrlType)) {
        if (l.columns) {
          l.columns.forEach(c => {
            if (c.list) {
              c.list = c.list.filter(element => {
                if (
                  l.ctrlType == "tab" ||
                  l.ctrlType == "accordion" ||
                  l.ctrlType == "subtable"
                ) {
                  if (this.isGridLayoutComponents(element.ctrlType)) {
                    this_.$message.warning("布局字段中不允许再拖入布局字段");
                    isPass = false;
                    return false;
                  }
                } else {
                  if (this.isLayoutComponents(element.ctrlType)) {
                    this_.$message.warning("布局字段中不允许再拖入布局字段");
                    isPass = false;
                    return false;
                  }
                }

                return true;
              });
            }
          });
        } else if (l.list) {
          l.list = l.list.filter(c => {
            if (this.isLayoutComponents(c.ctrlType)) {
              this_.$message.warning("布局字段中不允许再拖入布局字段");
              isPass = false;
              return false;
            }
            return true;
          });
        }
      }
    });
    return isPass;
  }
};
