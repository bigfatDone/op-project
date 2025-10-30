import { useEventBus } from '@vueuse/core'
import { MARKET_LIFE_CYCLE } from './useLinkToApp'
import { inPc } from '@/utils/browser'

enum CLICK_ITEM_ID {
  MORE = 'more',
  APP_TYPE_SWITCH = 'app_type_switch',
  OPEN_SEARCH = 'open_search',
  HISTORY_SEARCH = 'history_search',
  HOT_SEARCH = 'hot_search',
  INTEL_APP = 'intel_app',
  NOMARL_APP = 'nomarl_app',
}

// 自定义事件名
enum CUSTOMER_TRACK_ID {
  SEARCH_APP = 'search_app',
  APP_TITLE_FIXED = 'app_title_fixed',
}

// 自定义事件行为码
enum CUSTOMER_TRACK_CODE {
  SEARCH_APP = '1029',
  SCROLL_EVENT = '1029',
}

export const TRACK_EVENT = Object.assign({}, MARKET_LIFE_CYCLE, CLICK_ITEM_ID, CUSTOMER_TRACK_ID)
type TrackEventValue = (typeof TRACK_EVENT)[keyof typeof TRACK_EVENT]

function initTrack(event: string) {
  window.opCollect.setMtdsId(event)
  window.opCollect.init({
    appCode: 'ASSP',
    subAppCode: 'ASSPAP003',
    eventType: inPc() ? ['click'] : ['touchend'],
  })
  console.info('opCollect init')
}
const track = useEventBus<string>('track')
track.on(initTrack)

export function useTrack() {
  function emitInitTrack(id: string) {
    track.emit(id)
    track.off(initTrack)
  }

  function trackClick(id: TrackEventValue, options: Record<string, string> = {}) {
    window.opCollect.trackCustomerEvent({
      actionCode: '1029',
      trackId: id,
      ...options,
    })
  }

  function trackCustomer(
    id: keyof typeof CUSTOMER_TRACK_ID,
    code: keyof typeof CUSTOMER_TRACK_CODE,
    options: Record<string, string> = {}
  ) {
    window.opCollect.trackCustomerEvent({
      actionCode: CUSTOMER_TRACK_CODE[code],
      trackId: CUSTOMER_TRACK_ID[id],
      ...options,
    })
  }

  return {
    emitInitTrack,

    trackClick,
    trackCustomer,
  }
}
