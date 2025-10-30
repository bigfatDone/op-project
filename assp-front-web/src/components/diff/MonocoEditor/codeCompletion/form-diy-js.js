import file from '!raw-loader!./dyjs.d.ts'

export function addExtraLib(monaco, customStr = ';') {
  // compiler options
  monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
    target: monaco.languages.typescript.ScriptTarget.ES6,
    allowNonTsExtensions: true,
    allowJs: true,
  })
  // extra libraries
  monaco.languages.typescript.javascriptDefaults.addExtraLib(file + customStr, 'diyjs.d.ts')
}
