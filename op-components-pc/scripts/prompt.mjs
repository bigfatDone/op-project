import { getAllPackagesPath } from './packages.mjs'

export default async function () {
  let questions = []
  const baseQuestions = [
    {
      name: 'type',
      type: 'list',
      message: '选择要创建的类型',
      choices: [
        {
          name: '组件',
          value: 'component',
          checked: true
        },
        {
          name: 'vue项目',
          value: 'vue'
        },
        // {
        //   name: 'uni项目',
        //   value: 'uni'
        // },
        {
          name: '函数库',
          value: 'function'
        }
      ]
    },
    {
      name: 'name',
      type: 'input'
    }
  ]

  const packagesList = await getAllPackagesPath()
  const packageQuestion = {
    message: '目标项目',
    type: 'list',
    name: 'targetPackage',
    choices: packagesList,
    when: (data) => {
      if (data.type === 'component') {
        return true
      } else {
        return false
      }
    }
  }
  questions = [...baseQuestions, packageQuestion]
  return questions
}
