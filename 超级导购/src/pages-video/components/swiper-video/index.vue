<template>
  <view class="container">
    <swiper
      class="video-swiper"
      :circular="true"
      :easing-function="easingFunction"
      vertical
      :current="1"
      :duration="duration"
      @animationfinish="animationfinish"
    >
      <!-- curQueue 循环会导致video重新插入，objectFit 不可变更 -->
      <swiper-item v-for="(item, index) in curQueue" :key="index">
        <video
          :id="'video_' + index"
          class="video_item"
          :loop="loop"
          enable-play-gesture
          enable-progress-gesture
          :show-center-play-btn="false"
          :controls="false"
          :src="item.url"
          :data-id="item.id"
          :object-fit="item.objectFit || 'contain'"
          :data-index="index"
          :bindplay="onPlay"
          :bindpause="onPause"
          :bindended="onEnded"
          :binderror="onError"
          :bindtimeupdate="onTimeUpdate"
          :bindwaiting="onWaiting"
          :bindprogress="onProgress"
          :bindloadedmetadata="onLoadedMetaData"
        ></video>
      </swiper-item>
    </swiper>
  </view>
</template>

<script>
const urls = [
  'https://mtdsosscdn.oppein.com/CMS/Public/838501313923006464.mp4',
  // eslint-disable-next-line max-len
  'https://mtdsosscdn.oppein.com/2022/4/21/1650512118864-98940448-df432f6c6ad20a36/10%E6%99%BA%E8%83%BD%E6%84%9F%E5%BA%94%E5%B9%B3%E6%9D%BF%E7%81%AF.mp4',
  'https://mtdsosscdn.oppein.com/2022/4/21/1650512431621-61479091-764e9e61ae4181b5/03%E7%A7%98%E5%AF%86%E4%B8%8B%E6%8B%89%E7%AF%AE.mp4',
  'https://mtdsosscdn.oppein.com/CMS/Public/833789949275029504.mp4',
  'https://mtdsosscdn.oppein.com/2022/4/20/1650433140496-35611725-903f4dc6f3ea0a61/07%E9%A3%98%E7%AA%97%E6%8A%98%E5%8F%A0%E6%A1%8C.mp4',
  'https://mtdsosscdn.oppein.com/2022/4/21/1650512310245-62704262-2a9a31f1355ee2d2/06%E6%94%B6%E7%BA%B3%E6%A0%BC%E5%AD%90%E6%8A%BD.mp4',
  // eslint-disable-next-line max-len
  'https://mtdsosscdn.oppein.com/2022/4/21/1650512386179-97199421-8a358d79696c5d74/04%E7%B2%BE%E8%87%B4%E9%A4%90%E5%8E%85%E7%B3%BB%E7%BB%9F.mp4',
  'https://mtdsosscdn.oppein.com/2022/4/12/1649753704694-35061219-180808e939f3e089/%E4%B8%89%E8%A7%92%E6%98%8E%E8%A3%85%E7%81%AF.mp4'
]

const testVideoList = urls.map((url, index) => ({ id: index + 1, url }))
export default {
  props: {
    duration: {
      type: Number,
      default: 500
    },
    easingFunction: {
      type: String,
      default: 'default'
    },
    loop: {
      type: Boolean,
      default: true
    },
    videoList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      testVideoList,
      nextQueue: [],
      prevQueue: [],
      curQueue: [],
      circular: false,
      v_last: 1,
      v_change: -1,
      v_invalidUp: 0,
      v_invalidDown: 0,
      v_videoContexts: []
    }
  },
  watch: {
    videoList: {
      handler(newVal) {
        console.log('newVal', newVal)
        if (!this.v_videoContexts.length) {
          this.v_videoContexts = [
            wx.createVideoContext('video_0', this),
            wx.createVideoContext('video_1', this),
            wx.createVideoContext('video_2', this)
          ]
        }
        newVal.forEach((item) => {
          this.nextQueue.push(item)
        })
        if (this.curQueue.length === 0) {
          this.curQueue = this.nextQueue.splice(0, 3)
          this.playCurrent(1)
        }
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    animationfinish(e) {
      console.log('??', e)
      const v_last = this.v_last
      const v_change = JSON.parse(JSON.stringify(this.v_change))
      const curQueue = JSON.parse(JSON.stringify(this.curQueue))
      const prevQueue = JSON.parse(JSON.stringify(this.prevQueue))
      const nextQueue = JSON.parse(JSON.stringify(this.nextQueue))
      const current = e.detail.current
      const diff = current - v_last
      if (diff === 0) {
        return
      }
      this.v_last = current
      this.playCurrent(current)
      // this.triggerEvent('change', { activeId: curQueue[current].id })
      const direction = diff === 1 || diff === -2 ? 'up' : 'down'
      if (direction === 'up') {
        if (this.v_invalidDown === 0) {
          const change = (v_change + 1) % 3
          const add = nextQueue.shift()
          const remove = curQueue[change]
          if (add) {
            prevQueue.push(remove)
            curQueue[change] = add
            this.v_change = change
          } else {
            this.v_invalidUp += 1
          }
        } else {
          this.v_invalidDown -= 1
        }
      }
      if (direction === 'down') {
        if (this.v_invalidUp === 0) {
          const _change2 = v_change
          const _remove = curQueue[_change2]
          const _add = prevQueue.pop()
          if (_add) {
            curQueue[_change2] = _add
            nextQueue.unshift(_remove)
            this.v_change = (_change2 - 1 + 3) % 3
          } else {
            this.v_invalidDown += 1
          }
        } else {
          this.v_invalidUp -= 1
        }
      }
      let circular = true
      if (nextQueue.length === 0 && current !== 0) {
        circular = false
      }
      if (prevQueue.length === 0 && current !== 2) {
        circular = false
      }
      console.log('curQueue', curQueue)
      console.log('prevQueue', prevQueue)
      console.log('nextQueue', nextQueue)
      this.curQueue = curQueue
      this.prevQueue = prevQueue
      this.nextQueue = nextQueue
      this.circular = circular
    },
    playCurrent(current) {
      console.log(current, this.v_videoContexts)
      this.v_videoContexts.forEach((ctx, index) => {
        index !== current ? ctx.pause() : ctx.play()
      })
    },
    onPlay(e) {
      this.trigger(e, 'play')
    },
    onPause(e) {
      this.trigger(e, 'pause')
    },
    onEnded(e) {
      this.trigger(e, 'ended')
    },
    onError(e) {
      this.trigger(e, 'error')
    },
    onTimeUpdate(e) {
      this.trigger(e, 'timeupdate')
    },
    onWaiting(e) {
      this.trigger(e, 'wait')
    },
    onProgress(e) {
      this.trigger(e, 'progress')
    },
    onLoadedMetaData(e) {
      this.trigger(e, 'loadedmetadata')
    },
    trigger(e, type) {
      console.log(e, type)
      const ext = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {}

      const detail = e.detail
      const activeId = e.target.dataset.id
      this.triggerEvent(type, Object.assign(Object.assign(Object.assign({}, detail), { activeId: activeId }), ext))
    }
  }
}
</script>

<style>
.container {
  width: 100%;
  height: 100%;
}
.video-swiper {
  width: 100%;
  height: 100%;
}
.video_item {
  height: 100%;
  width: 100%;
}
</style>
