import { defineConfig, presetUno, presetAttributify } from 'unocss'

export default defineConfig({
  presets: [
    presetUno({ dark: 'class' }),
    presetAttributify(),
  ],
  shortcuts: {
    'btn': 'px-5 py-2.5 rounded-lg inline-block bg-teal-600 text-white cursor-pointer hover:bg-teal-700 disabled:cursor-default disabled:bg-gray-600 disabled:opacity-50 mx-2 transition-all duration-200',
    'icon-btn': 'inline-block cursor-pointer select-none opacity-75 transition duration-200 ease-in-out hover:opacity-100',
    'nav-link': 'block px-4 py-3 text-slate-600 dark:text-slate-300 font-medium no-underline transition-all duration-200 border-l-3 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 hover:border-l-primary',
    'menu-trigger': 'fixed top-4 left-4 z-50 w-10 h-10 flex items-center justify-center bg-slate-800 text-white rounded-lg shadow-lg cursor-pointer transition-all duration-300 hover:bg-slate-700 hover:scale-105',
    'styled-select': 'px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-slate-700 dark:text-slate-200 focus:ring-2 focus:ring-primary focus:border-transparent outline-none cursor-pointer',
  },
  theme: {
    colors: {
      primary: '#3692be',
      'slate-dark': '#2c3e50',
    },
  },
})
