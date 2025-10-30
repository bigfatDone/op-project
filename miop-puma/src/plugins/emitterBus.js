import Emitter from 'tiny-emitter'
const emitter = new Emitter()

export default {
  busEvent: {
    on: (callback) => {
      emitter.on('busEvent', (payload) => {
        callback(payload)
      })
    },
    emit: (payload) => {
      emitter.emit('busEvent', payload)
    },
    off: () => {
      emitter.off('busEvent')
    },
  },
}
