import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App.tsx'
import { CrashScreen } from './app/CrashScreen.tsx'
import { ControllerContext } from './app/context.tsx'
import { Controller, message } from './app/controller.ts'
import { keepStorage } from './app/phone.ts'
import { createBackend } from './data/backend.ts'
import './ui/styles.css'

const root = createRoot(document.getElementById('root')!)
try {
  const app = new Controller(await createBackend())
  void app.start()
  void keepStorage()
  root.render(<StrictMode><CrashScreen app={app}><ControllerContext value={app}><App /></ControllerContext></CrashScreen></StrictMode>)
} catch (err) {
  root.render(<main className="login"><h1>Could not start</h1><p role="alert">{message(err)}</p></main>)
}
