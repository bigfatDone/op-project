import { defineConfig } from 'windicss/helpers'
import plugin from 'windicss/plugin'

export default defineConfig({
  preflight: true,
  shortcuts: {
    'box-warp': 'w-full bg-white rounded-lg shadow-md',
    'page-container': 'max-pw min-h-screen mx-auto bg-gray-200',
  },
  theme: {
    extend: {
      typography: {
        'break-normal': { 'word-break': 'normal' },
        'break-all': { 'word-break': 'break-all' },
        'keep-all': { 'word-break': 'keep-all' },
      },
    },
  },
  plugins: [
    plugin(({ addUtilities }) => {
      const newUtilities = {
        '.max-pw': {
          'max-width': '600px',
        },
      }
      addUtilities(newUtilities)
    }),
    require('windicss/plugin/line-clamp'),
  ],
})
