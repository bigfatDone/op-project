const fs = require('fs')
const path = require('path')
const chalk = require('chalk')
const Chokidar = require('chokidar')

/**
 * 生成pages.js文件
 * 请在html中引用
 */
class GeneratePages {
  constructor(options) {
    this.pagesjson = path.resolve(options.pagesjson || '')
    this.output = path.resolve(options.output || '')
    this.prdname = options.prdname || 'production'
  }

  apply(compiler) {
    // 初始化完插件
    compiler.plugin('afterPlugins', this.generate.bind(this))

    const IS_PROD = [...new Set([this.prdname, 'prod', 'test'])].includes(process.env.NODE_ENV)
    // 开发模式下，监听文件变化，实时更新
    if (!IS_PROD) {
      Chokidar.watch([this.pagesjson], {
        persistent: true,
        usePolling: true
      }).on('change', (path) => {
        this.generate()
      })
    }
  }

  /**
   * 生成文件
   * @param {编译过程对象} compilation
   * @param {回调} callback
   */
  generate(compilation, callback) {
    // 提取配置文件
    let pagesjson = {}
    try {
      const content = fs.readFileSync(this.pagesjson, { encoding: 'utf-8' })
      pagesjson = JSON.parse(content)
    } catch (e) {
      console.info(chalk.red(`读取 ${this.pagesjson} 失败：${e}\n`))
    }

    // 生成配置
    const data = {},
      pages = pagesjson.pages || []

    // 提取分包数据
    if (pagesjson.subpackages) {
      pagesjson.subpackages.forEach((p) => {
        const root = p.root
        const subpages = p.pages || []

        subpages.forEach((page) => {
          // page.path = root + page.path
          page.path = root + '/' + page.path
          pages.push(page)
        })
      })
    }

    pages.forEach((page) => {
      // 名称
      let name = page.name
      if (!name) {
        name = page.path.replace(/^(pages\-?)|(\/index)$/g, '')
        name = name.replace(/\/|\-/g, '_')
      }

      // 标题
      const title = page.style ? page.style.navigationBarTitleText || '' : ''

      data[name] = {
        path: '/' + page.path,
        title
      }
    })

    const content = `/* eslint-disable */\nexport default ${JSON.stringify(data, '', '\t')};`

    // 生成文件
    try {
      fs.writeFileSync(this.output, content, { flag: 'w+' })
    } catch (e) {
      console.info(chalk.red(`生成 ${this.output} 失败：${e}\n`))
    }

    console.info(chalk.green(`\npages.js文件已生成${this.output}\n`))
    callback && callback()
  }
}

module.exports = GeneratePages
