import { Icon } from './components.tsx'

const SHARE = 'M12 15V3M8 6.5 12 3l4 3.5M7 10H5.5v11h13V10H17'
const PLUS = 'M4 4h16v16H4zM12 8v8M8 12h8'

/** Two ways to get the icon. The second one does not need Safari's Share menu. */
export const HomeScreenSteps = () => (
  <>
    <section className="card">
      <h2>With Share</h2>
      <ol className="install">
        <li><span className="key"><Icon d={SHARE} /></span><span>Tap <strong>Share</strong> in Safari. Not there? Tap <strong>•••</strong> first.</span></li>
        <li><span className="key"><Icon d={PLUS} /></span><span>Scroll down to <strong>Add to Home Screen</strong> (<span lang="de">Zum Home-Bildschirm</span>).</span></li>
        <li><span className="key toggle" aria-hidden="true"><i /></span><span>Keep <strong>Open as Web App</strong> on, if you see it. Tap <strong>Add</strong>.</span></li>
      </ol>
    </section>
    <section className="card">
      <h2>Without Share</h2>
      <ol className="install">
        <li><span className="key">1</span><span>Tap the button below, then <strong>Download</strong>.</span></li>
        <li><span className="key">2</span><span>Open the <strong>Files</strong> app, then <strong>Downloads</strong>. Tap <strong>wortanker</strong>.</span></li>
        <li><span className="key">3</span><span>Open <strong>Settings</strong>, then <strong>Profile Downloaded</strong> (<span lang="de">Profil geladen</span>).</span></li>
        <li><span className="key">4</span><span>Tap <strong>Install</strong>. “Not Signed” means Apple has not checked who made it.</span></li>
      </ol>
      <a className="button big" href={`${import.meta.env.BASE_URL}wortanker.mobileconfig`}>Download the icon</a>
      <p className="muted small">It only adds the icon. Remove it in Settings, General, VPN &amp; Device Management.</p>
    </section>
  </>
)
