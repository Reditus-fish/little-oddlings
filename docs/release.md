# Preparing the free demo

## Local release checks

1. Run `npm test` and `npm run build` using Node.js 22 or newer.
2. Run `npm run preview` and try every friend, furniture placement, quiet mode,
   a reload, and PNG export. Browser saves are separate from server saves.
3. Review the staged diff. Keep `data/`, saves, secrets, and generated `dist/` out
   of Git. Preserve both concept sheets and their generation notes.
4. Review the MIT license, asset provenance, README, and contribution instructions.
5. Commit the reviewed release and push it to the intended GitHub repository.

## GitHub Pages

GitHub Pages serves static files; use the generated `dist/`, not the Node server.
Repository-relative asset URLs allow a project URL such as `/little-oddlings/`.
Verify the repository visibility and your account's Pages eligibility first:
GitHub Free provides Pages for public repositories, while private repository
support depends on the plan. Do not change visibility accidentally.

Configure a Pages deployment in repository Settings → Pages. A deployment workflow
should run the checks/build and upload `dist/` using GitHub's Pages artifact workflow.
Alternatively, publish the folder through an explicitly selected Pages branch.
Follow GitHub's current setup instructions rather than inventing a live demo URL.
After deploying, verify the actual URL and put that link at the top of the README.

Official guide: https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site

## itch.io alternative

Create a free HTML game page, package the contents of `dist/` with `index.html` at
the ZIP root, and test storage, sizing, and downloads in the embedded player before
publishing. The build has no external API or paid-service dependency. The page can
link back to the source repository and invite contributions.

## A small launch kit

- One attractive habitat screenshot plus a short genuine gameplay recording.
- Three examples of the same object with different character reactions.
- A clear statement: free/open source, local save, browser prototype, generated
  concept art disclosed, native desktop companion for macOS and Windows.
- One feedback question, such as which friend people want to keep around.
- A link to contribution guidance for dialogue, localization, and original art.

No public deployment, announcement, or creator outreach is implied by the local
build. Update this document with the verified release URL once it is published.
