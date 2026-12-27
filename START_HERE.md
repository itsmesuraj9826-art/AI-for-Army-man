# VeerSetu AI · Phase 14 for Netlify

Competition demo only. Use fictional profiles. There is no Army database connection, official endorsement or live company agreement.

## Deploy from GitHub

1. Extract the ZIP. Put its contents at the root of a private GitHub repository. Check that netlify.toml, package.json, package-lock.json, public, netlify/functions, web, worker, engine, scripts and drizzle are present. Keep private data, local databases and secrets out of Git.
2. In Netlify choose Add new project → Import a Git repository → GitHub. Authorise the repository. Leave the base directory at its root. netlify.toml specifies Node 24, the build check, public as publish directory and netlify/functions for server code. Do not drag the ZIP or offline/index.html into Netlify Drop.
3. In the Netlify project environment variables add the first three required values below. Use three distinct random strings, ideally 40–64 characters from a password manager. Include Functions scope and Production context. Do not paste secrets into netlify.toml. If you already deployed, trigger a new production deploy after saving.

| Variable | Use |
| --- | --- |
| ADMIN_PASSWORD | ADMIN13 only. Minimum 13 characters, maximum 128. Keep private. |
| DEMO_PASSWORD | DEMO1001 and EMP-DEMO. Minimum 12 characters, maximum 128. |
| ROSTER_SECRET | At least 32 random characters. Preserve the original for this site's database across deploys. |
| OPENAI_API_KEY | Optional server credential for OpenAI web search and tailored CV text. |
| ANTHROPIC_API_KEY | Optional server credential for Claude web search and tailored CV text. |
| AUTO_AI | Set to both, openai or claude to enable paid scheduled searches. Default off. |
| AI_DAILY_LIMIT | Site-wide ceiling on provider requests per UTC day, including failed attempts and scheduled calls. Default 20. Set 0 to disable calls. Not a dollar limit. |
| OPENAI_MODEL | Optional override for gpt-5-mini. Requires Responses API web search, low reasoning effort and JSON output. |
| ANTHROPIC_MODEL | Optional override for claude-sonnet-4-6. Requires Messages API and web_search_20250305. |

4. Open the production HTTPS URL, check /healthz for a successful response and sign in. Use three browser profiles or sign out between roles. A normal tab shares its cookies with other normal tabs. Test a partner application before pitching. Branch previews are intentionally restricted where the deploy context is available.
5. For a repeat demo, publish a new job or use sample-candidates.csv in the admin panel to invite another fictional applicant. To change a hosted password, update the appropriate variable and redeploy. Keep ROSTER_SECRET unchanged. If lost, restore the original value or use a fresh project with empty storage.

## Phase 14 setup

For an existing Phase 13 Netlify project, replace the repository files with the extracted project. Keep the original three secrets and site to retain the demo database. A fresh project starts a separate demo. Do not upload secrets to Git or send them in chat. Enter optional provider credentials only in Netlify's server environment. Enable web search in the provider account if necessary. Check billing, model access and provider spending limits before enabling these calls.

The app works with one provider, both or neither. The dropdown reflects configured keys, not a live billing or model check. With neither, use the local CV builder and board feeds. The user must approve the target, experience text and language before cloud CV generation. Dedicated name and contact fields are excluded, but free text can still contain sensitive material. Omit it manually. Review suggested claims before accepting them. AI never decides whom to hire.

- boards runs at 00, 06, 12 and 18 UTC, checking a different group of three or four Greenhouse boards each time. Each of the 13 boards is checked once per day. The previous success is left in place on an error. Results older than 36 hours drop from the scheduled cache view. The historical snapshot is still available and can be stale. Use Refresh jobs for a manual check.
- discover runs at 01:15 UTC. With AUTO_AI enabled it rotates a public career category and searches once per configured selected provider. Both means up to two scheduled provider requests a day before manual use. Each request can involve multiple billable tool calls. The schedule is for the published Netlify site. Local npm start does not run cron.
- Search is limited to the selected Greenhouse employers and categories in India. At most eight unique citation IDs per provider request are rechecked. Unconfirmed URLs, unsupported companies, off-topic categories and expired pages may yield zero results. Always check the company page. No CV or profile is sent for job discovery.
- In Job matches select a provider and category to run a manual search. In any CV editor open Personalise with cloud AI. Review the editable text before sending. Read the proposed summary and bullets and choose Use revision or Keep current.
- In Recruitment select Build CV & apply on a partner job. Fill the CV, enter an alias and tick the job-specific approval box. Apply now sends the displayed CV into that partner inbox. Alternatively, use Choose what to share to stage a smaller card and click Apply now on that job. A staged packet lives only in the current tab. No automatic application is triggered by searching, generating or staging.
- The app has no credential for external company hiring systems. Company-site applications stay manual. No automatic emails are sent.

## Verify after deploying

Check /healthz. Sign in as DEMO1001 and test one manual search and one fictional CV per configured provider. Inspect the server function logs for scheduled counts. If the site has just deployed, scheduled listings may not have run yet. In Netlify, run the scheduled handlers manually if desired after checking billing. Try an application to Cedar Transit using a fictional CV, switch to EMP-DEMO to see receipt, then withdraw as the candidate. Never use actual service records.

## Storage and limits

Netlify Functions handles login, authorisation, jobs and CV sharing. Netlify Blobs holds the site-wide demo database in veersetu-demo-v13. Each request uses a temporary SQLite copy. Changes are saved conditionally using the previous version, with retries for conflicts. Separate deployments on the same site may share data. Netlify project administrators have technical access. This whole-file approach is designed for a small demonstration. It is unsuitable for sensitive records or high traffic. For real recruitment, move to a managed relational database and complete authorisation, access and security reviews first.

The hosted function always uses demo mode. It requires no separate database account. Neither historical records nor local accounts are imported into a new Netlify site. External job availability depends on the source. Partner applications go to an in-app employer inbox.

## Run on a laptop

Unzip. Open a terminal in the folder containing package.json. Install Node.js 24 and run **npm start**. Visit http://127.0.0.1:3000 in Chrome or Edge. No package install, Python, Docker or API key is needed to run the prepared app. Keep the terminal open. Ctrl+C stops it. Run **npm ci** before **npm test** to run the portable checks in temporary databases.

| Role | Local ID | Local demo password |
| --- | --- | --- |
| Candidate | DEMO1001 | Veer!Practice26 |
| Employer | EMP-DEMO | Veer!Practice26 |
| Administrator | ADMIN13 | Admin!Demo2026 |

Sign out before changing roles or use three separate browser profiles. Tabs share the same login. Shared demo IDs expose saved records to anyone holding the same credentials. Each candidate can apply once to a given vacancy. Post another vacancy or invite another demo candidate for repeat demonstrations.

## Pitch in three minutes

- Candidate → My profile → review the sample transport duties → Update matches. Show a recommendation, evidence, skill gaps and one interview question. Confirm only true skills.
- Job matches → Refresh checks 13 selected Greenhouse boards. An archived set of 60 listings supports the demo during outages. Recheck availability and requirements at source. Tracking is private. The candidate completes the company application and uploads a CV there. No automatic submission.
- Recruitment → Transport coordinator → Build CV & apply → edit fictional details → Keep for application → close the editor → Choose what to share. Review or paste the text, enter an alias, confirm CV attachment and application consent, then submit. For a card without a CV, clear the CV field and select a skill or add a summary.
- Employer → Applicant inbox → View attached CV → Shortlisted → Update status. The employer can also publish or close its own roles. Sign back in as candidate → Recruitment → My applications to see the change. Revocation removes portal access after refresh. Previously copied information cannot be recalled. No automatic email or company ATS transfer occurs.
- Administrator → see counts and approve or suspend employer requests. Suspension closes that employer's jobs. Roster & access manages enrolment, resets, session revocation and access events. The admin dashboard does not show CV content. Hosting and database administrators still have technical access to stored data.

## Enrolment rehearsal

In Roster & access select candidate, import sample-candidates.csv (one ID per line, no heading, up to 100) or type DEMO2001. Issue codes. Use a separate browser → First time? Activate account → ID, code and a new password of 12–128 characters. Codes are displayed on issue, valid once for 24 hours. Test employer enrolment with EMP-DEMO2, submit an organisation reference, verify it externally and approve the pending request from ADMIN13. A staff login alone does not grant posting rights.

For an isolated local rehearsal only set APP_MODE=pilot, a new DATA_DIR, a new ROSTER_SECRET and ADMIN_PASSWORD. Only ADMIN13 is seeded. Number formats are configurable prototype rules, independent of actual Army numbering. The administrator must obtain an authorised roster, verify each person's identity and deliver codes privately. There is no automatic military verification. Check ID suffixes for collisions before managing access. The app stores keyed number lookups and the last four characters. It stores application and CV text in SQLite. Avoid sensitive data. Separate employer suspension from login disabling.

Before any real use obtain formal data authorisation, validate ID formats and employer agreements, implement reviewed identity checks and administrator MFA, encrypted storage and backups, retention and deletion procedures, independent security and privacy testing, and a consented, blinded pilot. Replace the 1.5 MB recruitment record with indexed tables before scaling. Speech recognition may use browser providers. Optional model downloads and browser writing assistance may be unavailable. Typed workflows remain available.

## Rebuild and evidence

The prebuilt worker is included. After changing engine files run python -m pip install -r requirements-training.txt then python engine/train.py then npm run build and npm run validate (Bash). On Windows use WSL or Git Bash for rebuilds. Run bash qa/retest.sh with python-docx installed. See qa/phase13 for local tests. To rerun exact vacancy comparisons run node qa/compare.mjs offline/index.html repeat <qa/bilingual13.json and repeat with qa/phase72/profiles.json using a different output name. With this command both slots use the current build. To compare releases substitute the original Phase 12 HTML for the first argument. Suffixes 71 and 72 in the comparison script mean first and second inputs. The stored evidence has descriptive phase names.

Synthetic exact vacancy top 1 on the same archived jobs was 13/14 in English for both versions and 6/8 to 8/8 on developer-authored bilingual examples. The missed English network engineer target moved from third to second. All 22 targets appeared in the top three. The bilingual examples reuse job IDs and exercise vocabulary added during development. These results cannot estimate success with real candidates. The sample dashboard shortlist changed from 31 to 17 using a stronger evidence filter. Measure lost relevant recommendations with independent reviewers before claiming improved precision or fairness. No live Netlify deployment, real employer delivery or official identity verification was tested.

## Verification and references

Run npm ci and npm test on Node 24. The test suite uses temporary records and the official local Netlify Blobs emulator. See qa/phase14 for Phase 14 checks. The AI and employer feed tests use simulated responses. Live provider requests, real employers, production deployment and cross-instance load testing remain outstanding.

- https://docs.netlify.com/start/quickstarts/deploy-from-repository/
- https://docs.netlify.com/build/functions/environment-variables/
- https://docs.netlify.com/build/data-and-storage/netlify-blobs/
- https://docs.greenhouse.io/job-board.html

- https://docs.netlify.com/build/functions/scheduled-functions/
- https://developers.openai.com/api/docs/guides/tools-web-search
- https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool
