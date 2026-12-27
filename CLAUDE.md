# Church website: start here

Before doing anything, read **PROJECT_NOTES.md** (the brief, decisions, what's built), and the private
**notes/CRM-CONNECTION.md** in the project's shared files (`/mnt/project-files/`, not in this repository) before
touching anything that involves our church management system (CRM). Keep PROJECT_NOTES.md up to date:
a short entry for every feature or decision, so the next session can pick up from it.

## The owner
- Not a developer. Explain things in plain language, without jargon.
- If they ask for copy/paste code, give it as .txt file downloads.
- Show changes as screenshots (phone and computer).

## Going live
- Work on your own branch. Merge to `main` only when the owner says so (once hosting is set up, `main` is the
  live site).
- Don't change DNS, the domain or the current live website without the owner's go-ahead.
- Church email uses the same domain. Never remove or change mail records (MX, SPF, DKIM, DMARC, or any
  email-sending service's records).

## Always
- This repository is public. Never put how the CRM works in it: not in files, commit messages, pull requests or
  code comments. Plain links to the CRM's public pages are fine.
- Never put a secret (API key, password) in the repository or in anything the browser downloads.
- Never publish people's personal details. No names or photos of children without the owner's say-so.
- Phone first. Accessible: readable contrast, alt text, works with a keyboard.
- Test before every commit: the site builds, links work, and pages look right at phone and computer widths.
