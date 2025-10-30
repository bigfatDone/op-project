/**
 * @typedef {Object} ConfigData
 * @property {'vue' | 'component' | 'uni' | 'function'} type
 * @property {String} name
 * @property {String} targetPackage
 */

/**
 * @typedef {import('plop').ActionConfig} ActionConfig
 */

function createFunction(name) {
  const targetPath = `packages/${name}/`
  return [
    {
      type: 'addMany',
      destination: targetPath,
      templateFiles: ['template/project/function/**/*'],
      base: 'template/project/function/'
    }
  ]
}

function createVueComponent(packages, name) {
  const targetPath = `packages/${packages}/packages/${name}/`
  return [
    {
      type: 'add',
      path: targetPath + 'index.js',
      templateFile: 'template/component/vue/index.js.hbs'
    },
    {
      type: 'add',
      path: targetPath + 'package.json',
      templateFile: 'template/component/vue/package.json.hbs'
    },
    {
      type: 'add',
      path: targetPath + 'src/props.js',
      templateFile: 'template/component/vue/src/props.js'
    },
    {
      type: 'add',
      path: targetPath + 'src/pc/index.vue',
      templateFile: 'template/component/vue/src/pc/index.vue.hbs'
    },
    {
      type: 'add',
      path: targetPath + 'src/mobile/index.vue',
      templateFile: 'template/component/vue/src/mobile/index.vue.hbs'
    }
  ]
}
function createUniProject(name) {
  return []
}
function createVueProject(name) {
  const targetPath = `packages/${name}/`
  return [
    {
      type: 'addMany',
      destination: targetPath,
      templateFiles: ['template/project/vue/**/*'],
      base: 'template/project/vue/'
    }
  ]
}

/**
 * @description
 * @date 13/10/2022
 * @export
 * @param {ConfigData} answers
 * @return {ActionConfig[]}
 */
export default function createTemplate(answers) {
  let actions = []
  console.log(answers)
  const { type, name, targetPackage } = answers
  if (type === 'component') {
    actions = createVueComponent(targetPackage, name)
  } else if (type === 'vue') {
    actions = createVueProject(name)
  } else if (type === 'function') {
    actions = createFunction(name)
  } else if (type === 'uni') {
    actions = createUniProject(name)
  }

  return actions
}
