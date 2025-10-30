import { useMediaQuery, useWindowSize } from '@vueuse/core'

export function useScreenInfo() {
  const { width, height } = useWindowSize()

  const isXsScreen = useMediaQuery('(max-width: 599px)')
  const isSmScreen = useMediaQuery('(min-width: 600px) and (max-width: 959px)')
  const isMdScreen = useMediaQuery('(min-width: 960px) and (max-width: 1279px)')
  const isLgScreen = useMediaQuery('(min-width: 1280px)')

  const lessThanSmScreen = useMediaQuery('(max-width: 959px)')
  const lessThanMdScreen = useMediaQuery('(max-width: 1279px)')
  const lessThanLgScreen = useMediaQuery('(max-width: 1919px)')
  const lessThanXlScreen = useMediaQuery('(max-width: 2200px)')

  return {
    width,
    height,
    isLgScreen,
    isXsScreen,
    isSmScreen,
    isMdScreen,
    lessThanSmScreen,
    lessThanMdScreen,
    lessThanLgScreen,
    lessThanXlScreen,
  }
}
