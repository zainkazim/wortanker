import { Component, type ReactNode } from 'react'
import { saveFile } from './phone.ts'
import type { Controller } from './controller.ts'

/** Without this, one faulty screen would leave the whole app blank. Results are on disk, so starting again is safe. */
export class CrashScreen extends Component<{ app: Controller; children: ReactNode }, { failed: boolean; note: string }> {
  override state = { failed: false, note: '' }
  static getDerivedStateFromError() { return { failed: true } }
  backup = async () => {
    try {
      const data = await this.props.app.exportData()
      if (await saveFile(`wortanker-export-${data.exportedAt.slice(0, 10)}.json`, JSON.stringify(data, null, 2)) === 'saved') { this.setState({ note: 'Backup saved.' }); await this.props.app.backupSaved() }
    } catch { this.setState({ note: 'The backup did not work. Start the app again first.' }) }
  }
  override render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="login">
        <h1>Something went wrong</h1>
        <p>Your saved answers are still on this device.</p>
        <div className="row"><button className="primary" onClick={() => location.assign(import.meta.env.BASE_URL)}>Start again</button><button onClick={() => void this.backup()}>Save a backup</button></div>
        <p role="status">{this.state.note}</p>
      </main>
    )
  }
}
