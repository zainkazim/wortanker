import { useState } from 'react'
import { useApp } from '../app/context.tsx'
import { message } from '../app/controller.ts'
import { Page } from '../ui/components.tsx'

export function Login() {
  const { app, error } = useApp()
  const [failed, setFailed] = useState('')
  const problem = failed || error
  return (
    <main className="login">
      <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="72" height="72" />
      <Page title="Wortanker">
        <p className="meaning">Words that stay.</p>
        <p>A German pocket dictionary with a fixed word list. A new batch opens only when you can recall every word on two separate days.</p>
        <button className="primary big" onClick={() => app.backend.auth.signIn().catch((e) => setFailed(message(e)))}>Sign in with Google</button>
        {problem && <p role="alert" className="notice">Sign-in did not finish: {problem} Check that cookies are allowed for this site, or open it in Chrome, Edge or Safari, then try again.</p>}
        <p className="muted small">We store your email, settings and answers, visible only to you. No microphone, ads or tracking. You can export or delete everything.</p>
      </Page>
    </main>
  )
}
