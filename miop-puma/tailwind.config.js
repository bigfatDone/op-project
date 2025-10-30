module.exports = {
  // mode: 'jit',
  purge: {
    content: ['./src/**/*.html', './src/**/*.vue', './src/**/*.jsx'],
  },
  corePlugins: {
    preflight: false,
  },
  darkMode: false, // or 'media' or 'class'
  theme: {
    extend: {
      colors: {
        oppein: {
          DEFAULT: '#FF7F26',
        },
        commonRed: {
          DEFAULT: '#ff0000',
        },
      },
      keyframes: {
        leftPopup: {
          '0%': {
            transform: 'translate3d(100%, 0, 0);',
            transition: 'all 0.3s ease-out',
          },
          '100%': {
            transform: 'translate3d(0, 0, 0);',
            transition: 'all 0.3s ease-out',
          },
        },
        unleftPopup: {
          '0%': {
            transform: 'translate3d(0%, 0, 0)',
            transition: 'all 0.3s ease-out',
          },
          '100%': {
            transform: 'translate3d(100%, 0, 0)',
            transition: 'all 0.3s ease-out',
          },
        },
      },
      animation: {
        leftPopup: 'moved 0.5s cubic-bezier(0.165, 0.84, 0.44, 1) forwards',
        unleftPopup: 'unmoved 0.5s cubic-bezier(0.165, 0.84, 0.44, 1) forwards',
      },
    },
  },
  variants: {
    extend: {},
  },
  plugins: [],
}
