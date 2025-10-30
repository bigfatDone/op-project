import path from 'path'
const os = require('os')
const platform = os.platform()
export const resolve = (str) => path.resolve(__dirname, str)
/** * 是否为windows系统 * */
export const isWindows = () => platform === 'win32'

export const makePathCompatibly = (path) => (isWindows() ? path.replace(/\\/g, '/') : path)
