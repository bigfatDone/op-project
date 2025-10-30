import { useEventBus } from '@vueuse/core'

// 自定义事件名
enum CUSTOMER_EVENT_ID {
  SEARCH_APP = 'search_app',
  APP_TITLE_FIXED = 'app_title_fixed',
}

// 自定义事件行为码
enum CUSTOMER_TRACK_CODE {
  SEARCH_APP = '1029',
  SCROLL_EVENT = '1029',
}

export const TRACK_EVENT = Object.assign({}, CUSTOMER_EVENT_ID)
type TrackEventValue = (typeof TRACK_EVENT)[keyof typeof TRACK_EVENT]

function initTrack(event: string) {
  window.opCollect.setMtdsId(event)
  window.opCollect.init({
    appCode: 'ASSP',
    subAppCode: 'ASSPPC001',
    eventType: ['click'],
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

  function trackCustomer(id: keyof typeof CUSTOMER_EVENT_ID, code: keyof typeof CUSTOMER_TRACK_CODE, options: Record<string, string> = {}) {
    window.opCollect.trackCustomerEvent({
      actionCode: CUSTOMER_TRACK_CODE[code],
      trackId: CUSTOMER_EVENT_ID[id],
      ...options,
    })
  }

  return {
    emitInitTrack,

    trackClick,
    trackCustomer,
  }
}
