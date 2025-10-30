import getPrompt from './scripts/prompt.mjs'
import createTemplate from './scripts/actions.mjs'

export default async function (
  /** @type {import('plop').NodePlopAPI} */
  plop
) {
  const questions = await getPrompt()

  plop.setGenerator('create', {
    prompts: questions,
    actions: createTemplate
  })
}
