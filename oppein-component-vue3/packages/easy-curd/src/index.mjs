import fs from 'node:fs'
import process from 'node:process'
import { createDisplays, createFormItem, createOptions, createSearchConfig, createSmartQuery, eq, handleJson, hasArrayValue, hasFieldType } from './helper.mjs'
import { camelToPascal } from './utils.mjs'
import { optionsControl } from './contract.mjs'
import { API_TS_PATH, DETAIL_PATH, DIALOG_DETAIL_DIALOG_PATH, DIALOG_DETAIL_FORM_PATH, DIALOG_DETAIL_INDEX_PATH, FORM_TS_ONLY_LIST_PATH, FORM_TS_PATH, INDEX_TS_PATH, LIST_PATH, PERMISSION_TS_PATH, ROUTE_JSON_PATH, TABLE_TS_PATH } from './path.mjs'

export default async function (plop) {
  if (process.env.PLOP_INIT_JSON_PATH === undefined) {
    console.log('请指定JSON文件路径')
    return
  }
  const initData = await fs.promises.readFile(process.env.PLOP_INIT_JSON_PATH, 'utf-8')
  const { projectName, name, formConfig, tableConfig, api, pages, collapse } = JSON.parse(initData)

  if ((!pages || !!pages.detail) && !api.read) {
    throw new Error('生成详情页需要指定api.read')
  }

  // 如果api属性中有值，且第一个字符是/，则去掉第一个字符
  Object.keys(api).forEach((key) => {
    if (api[key] && api[key].startsWith('/')) {
      api[key] = api[key].slice(1)
    }
  })

  // 控制需要创建的文件
  const createPages = {
    list: true,
    detail: true,
    dialogDetail: false,
  }
  if (pages) {
    createPages.list = !!pages.list
    createPages.detail = !!pages.detail
    createPages.dialogDetail = !!pages.dialogDetail
  }

  if (!name) {
    throw new Error('请指定name')
  }
  const PageName = camelToPascal(projectName) + camelToPascal(name)

  const keyList = formConfig.map((item) => {
    return {
      property: item.property,
      type: item.type,
    }
  })
  // 可选择的字段
  const optionsFields = formConfig.filter(item => optionsControl.includes(item.type)).map(item => `${item.property}Options`)

  // 提取表单中可搜索的第一个key
  const firstSearchKey = formConfig.find(item => item.search !== false).property

  // 提取所有字典
  const dictKeys = formConfig.filter(item => item.dict).map(item => item.dict)

  plop.setHelper(...eq())
  plop.setHelper(...handleJson())
  plop.setHelper(...createSearchConfig())
  plop.setHelper(...createOptions())
  plop.setHelper(...createFormItem())
  plop.setHelper(...hasArrayValue())
  plop.setHelper(...hasFieldType())
  plop.setHelper(...createDisplays())
  plop.setHelper(...createSmartQuery())

  const actions = [
    {
      type: 'add',
      path: `${process.env.PLOP_PAGE_OUTPUT_PATH}/List.vue`,
      templateFile: LIST_PATH,
      data: {
        name: camelToPascal(PageName),
        createPages,
        firstSearchKey,
      },
    },
    {
      type: 'add',
      path: `${process.env.PLOP_PAGE_OUTPUT_PATH}/composables/table.tsx`,
      templateFile: TABLE_TS_PATH,
      data: {
        name: camelToPascal(PageName),
        tableConfig,
      },
    },
    {
      type: 'add',
      path: `${process.env.PLOP_PAGE_OUTPUT_PATH}/composables/index.ts`,
      templateFile: INDEX_TS_PATH,
      data: {
        createPages,
      },
    },
    {
      type: 'add',
      path: `${process.env.PLOP_PAGE_OUTPUT_PATH}/api.ts`,
      templateFile: API_TS_PATH,
      data: {
        name: camelToPascal(PageName),
        api,
        tableConfig,
      },
    },
    {
      type: 'add',
      path: `${process.env.PLOP_PAGE_OUTPUT_PATH}/route.json`,
      templateFile: ROUTE_JSON_PATH,
      data: {
        name: camelToPascal(PageName),
        subName: name,
        projectName,
      },
    },
  ]
  if (createPages.detail || createPages.dialogDetail) {
    if (createPages.detail) {
      actions.push({
        type: 'add',
        path: `${process.env.PLOP_PAGE_OUTPUT_PATH}/Detail.vue`,
        templateFile: DETAIL_PATH,
        data: {
          name: camelToPascal(PageName),
          formConfig,
          optionsFields,
          collapse,
        },
      })
    }
    else if (createPages.dialogDetail) {
      actions.push({
        type: 'add',
        path: `${process.env.PLOP_PAGE_OUTPUT_PATH}/components/DetailDialog/Dialog.vue`,
        templateFile: DIALOG_DETAIL_DIALOG_PATH,
        data: {
          name: camelToPascal(PageName),
        },
      })
      actions.push({
        type: 'add',
        path: `${process.env.PLOP_PAGE_OUTPUT_PATH}/components/DetailDialog/FormDetail.vue`,
        templateFile: DIALOG_DETAIL_FORM_PATH,
        data: {
          name: camelToPascal(PageName),
          formConfig,
          optionsFields,
          collapse,
        },
      })
      actions.push({
        type: 'add',
        path: `${process.env.PLOP_PAGE_OUTPUT_PATH}/components/DetailDialog/index.ts`,
        templateFile: DIALOG_DETAIL_INDEX_PATH,
        data: {
          name: camelToPascal(PageName),
        },
      })
    }
    actions.push(
      {
        type: 'add',
        path: `${process.env.PLOP_PAGE_OUTPUT_PATH}/composables/form.ts`,
        templateFile: FORM_TS_PATH,
        data: {
          name: camelToPascal(PageName),
          keyList,
          formConfig,
          optionsFields,
          dictKeys,
          api,
        },
      },
    )
    actions.push({
      type: 'add',
      path: `${process.env.PLOP_PAGE_OUTPUT_PATH}/composables/permission.ts`,
      templateFile: PERMISSION_TS_PATH,
      data: {
        name: camelToPascal(PageName),
      },
    })
  }
  else {
    actions.push(
      {
        type: 'add',
        path: `${process.env.PLOP_PAGE_OUTPUT_PATH}/composables/form.ts`,
        templateFile: FORM_TS_ONLY_LIST_PATH,
        data: {
          name: camelToPascal(PageName),
          keyList,
          formConfig,
          optionsFields,
          dictKeys,
          createPages,
        },
      },
    )
  }
  plop.setGenerator('curd-page', {
    description: '快速生成Curd页面',
    prompts: [],
    actions: () => actions,
  })
};
