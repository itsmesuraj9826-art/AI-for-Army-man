VeerSetu AI | Phase 17 | Independent competition prototype

Keep this working package private. Only use fictional records. See VeerSetu17_Guide.pdf for the demonstration, deployment, test limits and pilot proposal.

1. Extract the outer ZIP once. Open UPLOAD_TO_GITHUB. Copy netlify.toml and veersetu-app.tar.gz together to the root of the connected GitHub repository. Keep the .tar.gz file intact. Do not delete unrelated files or upload the whole ZIP.
2. Use private Netlify environment settings. Configure ADMIN_PASSWORD (13+ characters), DEMO_PASSWORD (12+) and ROSTER_SECRET (random, 32+). Set a separate EMPLOYER_PASSWORD (12+) to isolate employer access. Replace any exposed passwords. Preserve the original roster secret for existing records until you migrate them. Start a clean site with new credentials for a public demonstration. Never commit secrets.
3. Use the main production branch and repository root. The supplied configuration extracts the code, installs locked dependencies and checks the build. No paid API credentials are needed. Leave optional AI variables unset. If AUTO_AI is set to none, keep this ordinary setting unmarked as a secret. Keep secret scanning enabled.
4. The full build attempts a 1.1 GB checkpoint download. Optional VS_TRANSLATION_MODE=lite skips the model. A failed model download keeps the interface usable with 22 language packs. Check /mt163/status17.json before showing automatic translation. A true available flag means the device can download about 214 MB of weights. Use Wi-Fi. Extra hosting costs depend on usage.
5. Open /healthz and /login. Candidate DEMO1001 uses DEMO_PASSWORD. Employer EMP-DEMO uses EMPLOYER_PASSWORD or DEMO_PASSWORD when unset. ADMIN13 uses ADMIN_PASSWORD. Only provide candidate access to judges and only via a private channel. Shared demo accounts expose edits to other testers.
6. Check the sample before presenting. Job results change with current feeds. Confirm vacancy status on the employer site. No public job link sends an application automatically.

FULL_SOURCE contains editable code, earlier phase notes and qa/phase17 test evidence. The presentation is supplied separately as editable slides. The companion walkthrough is a silent, captioned recording made from local application screenshots. No submission or live deployment has been made.
