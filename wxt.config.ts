import { defineConfig } from 'wxt';

// See https://wxt.dev/api/reference/wxt/interfaces/inlineconfig.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'Велопогода',
    description: 'Погода для велопоїздки, попередження про дощ, вітер і мороз та знижки магазину під погоду.',
    permissions: ['storage', 'geolocation'],
  },
});
