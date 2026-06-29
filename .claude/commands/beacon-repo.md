# beacon-repo

Two-person repo (Matt + Scott) on the `main` branch at `scottvandrunen56-a11y/beacon-website`. Netlify auto-deploys on push. No PR workflow — direct pushes to main.

## Every editing session — run these commands in order

```bash
git pull                          # always first, every time
# make your edits
git add <specific-file(s)>        # name files explicitly, never git add -A
git commit -m "what you changed"  # one real sentence, not "update"
git push
```

## Rules

1. **Pull before you touch anything.** Even if you just pushed an hour ago.
2. **Push as soon as you're done.** Don't let changes sit overnight.
3. **Name your files when staging.** `git add offerings.html` not `git add -A` — avoids accidentally committing images, videos, or env files.
4. **Commit messages are searchable history.** Write `"fix mobile nav overlap on services page"` not `"fix stuff"`.
5. **If your push is rejected:** run `git pull` again. Git auto-merges if you and Scott touched different lines. If you touched the same line, open the file, resolve the conflict markers, then commit and push again.
6. **Communicate before editing a shared file.** A quick message — "I'm in offerings.html" — prevents 90% of conflicts before they happen.

## Conflict resolution (when it happens)

Git marks the conflict in the file:
```
<<<<<<< HEAD
your version of the line
=======
Scott's version of the line
>>>>>>> origin/main
```
Delete the markers, keep whichever version is correct (or combine them), then:
```bash
git add <file>
git commit -m "resolve merge conflict in <file>"
git push
```

## Netlify deploy

Every push to `main` triggers an automatic Netlify build. Check the deploy at:
`https://app.netlify.com` → beacon-website → Deploys

If a deploy fails, check the build log there — it's almost always a missing file reference or broken path.

## Files to never commit

- `.env` files
- `node_modules/`
- Large video/image files unless intentional (hero-video.mp4 is already in — don't add more without checking file size)

## Quick reference

| Situation | Command |
|---|---|
| Start of session | `git pull` |
| Stage one file | `git add filename.html` |
| Stage multiple | `git add file1.html file2.html` |
| Commit | `git commit -m "describe what changed"` |
| Push | `git push` |
| Check status | `git status` |
| See recent commits | `git log --oneline -10` |
| Undo unstaged changes | `git checkout -- filename.html` |
| See what changed | `git diff` |
