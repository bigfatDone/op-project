export function camelToPascal(camelCaseStr) {
  if (!camelCaseStr)
    return ''
  return camelCaseStr.replace(/^[a-z]/, match => match.toUpperCase())
}
