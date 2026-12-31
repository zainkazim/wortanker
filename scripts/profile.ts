/** Writes public/wortanker.mobileconfig: an Apple Web Clip, which puts the icon on an iPhone without Safari's Share menu. */
import { readFileSync, writeFileSync } from 'node:fs'

const icon = readFileSync('public/apple-touch-icon.png').toString('base64').replace(/.{1,68}/g, '$&\n')
const head = (id: string, uuid: string, type: string) => `<key>PayloadIdentifier</key><string>${id}</string>
<key>PayloadUUID</key><string>${uuid}</string>
<key>PayloadType</key><string>${type}</string>
<key>PayloadVersion</key><integer>1</integer>
<key>PayloadDisplayName</key><string>Wortanker</string>`
writeFileSync('public/wortanker.mobileconfig', `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
${head('io.github.zainkazim.wortanker', '6D0B6C1E-6E0B-4E43-9A53-3B1C7A5D2F01', 'Configuration')}
<key>PayloadDescription</key><string>Adds the Wortanker icon to the Home Screen. It changes nothing else.</string>
<key>PayloadRemovalDisallowed</key><false/>
<key>PayloadContent</key><array><dict>
${head('io.github.zainkazim.wortanker.icon', '0E9B7C52-3E0F-4B8D-8C39-5A7E1D4F6B02', 'com.apple.webClip.managed')}
<key>Label</key><string>Wortanker</string>
<key>URL</key><string>https://zainkazim.github.io/wortanker/</string>
<key>FullScreen</key><true/>
<key>IsRemovable</key><true/>
<key>Precomposed</key><true/>
<key>Icon</key><data>
${icon}</data>
</dict></array>
</dict></plist>
`)
