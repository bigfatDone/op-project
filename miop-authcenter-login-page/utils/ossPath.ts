import { useRuntimeConfig } from "nuxt/app";

export function fullPathByOSS (path: string, version: string = '') {
  const config = useRuntimeConfig()
  if(!path) return ''
  if(path.indexOf('http') > -1) {
      return path
  }
  const imgUrl = config.public.OSS_PATH + path
  return imgUrl+'?v='+new Date().getMonth() + version;
}