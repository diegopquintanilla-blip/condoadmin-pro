module.exports = ({ config }) => {
  if (process.env.EXPO_PUBLIC_CONDOMINPRO_PREVIEW !== 'demo') return config
  return {
    ...config,
    name: 'CondominPro Demo',
    scheme: 'condominpro-demo',
    android: { ...config.android, package: 'com.condominpro.app.demo' },
    ios: { ...config.ios, bundleIdentifier: 'com.condominpro.app.demo' },
  }
}
