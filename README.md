# Vraj Panchal's portfolio

My portfolio website, live at https://vraj-portfolio.amplify.app. A backup copy runs at https://vrajpanchal22.github.io. It is a static site made with React, TypeScript, Vite and Tailwind CSS.

The site is built around one idea: a feature needs four layers, **Screen**, **Service**, **Data** and **Cloud**. Each layer has one colour. The first screen shows them as a stack, and every piece of work after it shows which layers it touched.

The home page has my experience, two projects, skills, education and contact details. Each project also has a case study page.

`src/lab` is a small payments API with a PostgreSQL database, a background worker and tests. It is not part of the website. It stays here because it shows how I write server code, and its tests run before every release.

## Run it on your computer

You need [Node.js](https://nodejs.org) 24 or newer.

```bash
npm install
npm run dev
```

Open the address shown in the terminal, usually http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site and reloads it as you edit |
| `npm test` | Tests the payments API in `src/lab` against PostgreSQL, and the AI fallback rules |
| `npm run build` | Checks the types, builds the site and writes every page as plain HTML in `dist` |
| `npm run preview` | Serves the finished build, to check it before publishing |
| `npm run excerpts` | Copies the code excerpts again from my public repositories. Needs the GitHub CLI |
| `npm run github-data` | Downloads fresh GitHub numbers. Needs a token in `GITHUB_TOKEN` |

## Where things are

| Folder | Contents |
| --- | --- |
| `src/data` | The website's content |
| `src/sections` | The sections of the home page |
| `src/pages` | The home page and the case study page |
| `src/components` | Parts that are used in more than one place |
| `src/lab` | The payments API and its tests, not part of the website |

| To change | Edit |
| --- | --- |
| Email, links, menu, experience, education | `src/data/site.ts` |
| Projects and case studies | `src/data/projects.ts` |
| Skills and their proof | `src/data/skills.ts` |
| The names and order of the four layers | `src/data/layers.ts` |
| Colours for the layers and both themes, type sizes | `src/index.css` |
| Page title and link preview text | `index.html` |
| Link preview image | `public/og.png`, 1200 by 630 pixels |
| Project screenshots | `public/projects`, saved at 1280 by 800 and 720 by 450 |

A new project in `src/data/projects.ts` gets its own page and sitemap entry on the next build.

To update the resume, replace `public/Vraj-Panchal-Resume.pdf` and keep the file name. Or edit `docs/resume.html`, open it in Chrome and print it to PDF.

## Publish on AWS Amplify, the main site

The build settings are in `amplify.jsonc`, and `.amplifyignore` keeps local tool folders out of the upload. Every push to `main` builds and publishes the site, because Amplify is connected to this repository.

To publish by hand, or to try a change first, use the AWS CLI, signed in with `aws login`:

```sh
aws amplifygen3 deploy --env preview      # a test copy with its own address
aws amplifygen3 deploy --env production   # the main site
```

The main address is the default `siteUrl` in `vite.config.ts` and `scripts/prerender.mjs`. Change it in both files if the main site moves. Link previews, the sitemap and the address given to search engines all use it, on the backup copy too.

## Publish the backup on GitHub Pages

1. Create a public repository called `VrajPanchal22.github.io` and push this folder to its `main` branch.
2. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Open the **Actions** tab and run **Deploy to GitHub Pages**, or push another commit.

The backup then opens at https://vrajpanchal22.github.io. Every push to `main` publishes again, and a weekly run refreshes the GitHub numbers. GitHub pauses scheduled runs after 60 days without activity in the repository. To start them again, open the **Actions** tab and enable the workflow.

A repository with any other name also works. The workflow reads the path from GitHub Pages, so no paths need changing.

## Use a custom domain on GitHub Pages

Hosting on GitHub Pages is free. A domain such as `yourname.dev` is not: you buy it from a domain registrar and renew it every year.

1. Buy the domain.
2. In your GitHub **account** settings, open **Pages** and verify the domain, so nobody else can use it for their site.
3. In the repository, open **Settings > Pages**, enter the domain under **Custom domain** and save.
4. At your registrar, add these DNS records:

   | Type | Name | Value |
   | --- | --- | --- |
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | CNAME | `www` | `vrajpanchal22.github.io` |

5. Wait for the DNS check to pass, which can take up to a day, then turn on **Enforce HTTPS**. Browsers only open `.dev` sites over HTTPS, so the site won't load until the certificate is ready.
6. Change the default `siteUrl` to the new address, as described above, and push. The sitemap and link previews then use it.

This site is published by a workflow, so it needs no `CNAME` file. The domain is stored in the repository settings.
