#!/usr/bin/env node
import process from 'node:process'
import { dirname, resolve } from 'node:path'
import { program } from 'commander'
import { Plop, run } from 'plop'
import { PLOP_INDEX } from './src/path.mjs'
import { transferToJson, transferToTypescript } from './src/transferHandler.mjs'
import { exportTemplateJson } from './src/exportTemplateJson.mjs'

async function runPlop() {
  Plop.prepare({
    configPath: PLOP_INDEX,
    cwd: process.cwd(),
  }, (env) => {
    return Plop.execute(env, run)
  })
}

async function main() {
  program
    .option('-s, --src <source>')
    .option('-o, --output <output>')
    .option('-j, --json <json>')
    .option('-temp, --template <template>')
    .option('-ts, --typeScript <template>')
    .action((options) => {
      if (options.src) {
        process.env.PLOP_INIT_JSON_PATH = resolve(process.cwd(), options.src)
        if (options.output) {
          process.env.PLOP_PAGE_OUTPUT_PATH = resolve(process.cwd(), options.output)
        }
        else {
          // 获取options.src路径的最后一层目录
          const srcDir = dirname(options.src)
          process.env.PLOP_PAGE_OUTPUT_PATH = resolve(process.cwd(), srcDir)
        }
        runPlop()
      }

      else if (options.json) {
        transferToJson(options.json)
        transferToTypescript(options.json)
      }
      else if (options.typeScript) {
        transferToTypescript(options.typeScript)
      }
      else if (options.template) {
        exportTemplateJson(options.template)
      }
    })

  await program.parseAsync(process.argv)
}

main()
