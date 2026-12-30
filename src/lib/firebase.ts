import { getApp, getApps, initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'
import { connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect'
import { connectorConfig } from '@dataconnect/generated'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const hasFirebaseConfig = Object.values(config).every(Boolean)
export const firebaseApp = hasFirebaseConfig
  ? getApps().length ? getApp() : initializeApp(config)
  : null
export const firebaseAuth = firebaseApp ? getAuth(firebaseApp) : null
export const dataConnect = firebaseApp ? getDataConnect(connectorConfig) : null

if (import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATORS === 'true') {
  if (firebaseAuth) connectAuthEmulator(firebaseAuth, 'http://127.0.0.1:9099', { disableWarnings: true })
  if (dataConnect) connectDataConnectEmulator(dataConnect, '127.0.0.1', 9399)
}
