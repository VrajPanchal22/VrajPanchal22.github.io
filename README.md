# Vraj Panchal's portfolio

My portfolio website: who I am, what I've built and how to reach me. It is a static site made with React, TypeScript, Vite, Tailwind CSS and Motion.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install
npm run dev
```

Open the address shown in the terminal, usually http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site and reloads it as you edit |
| `npm run build` | Checks the types, builds the site and writes the page as plain HTML in `dist` |
| `npm test` | Checks that the job matcher finds the right skills |
| `npm run preview` | Serves the finished build, to check it before publishing |
| `npm run github-data` | Downloads fresh GitHub numbers. Needs a token in `GITHUB_TOKEN` |

## Change the content

| To change | Edit |
| --- | --- |
| Email, links, menu, other jobs, education, strengths | `src/data/site.ts` |
| Projects and their details | `src/data/projects.ts` |
| Skills and where they were used | `src/data/skills.ts` |
| Skills, proof and gaps in the job matcher | `src/data/fit.ts`, then run `npm test` |
| The Thrivos map and results | `src/components/WorkMap.tsx` |
| The app builder at the top | `src/components/AppBuilder.tsx` and `src/components/builder` |
| The four areas under the headline | `src/sections/Hero.tsx` |
| Colours for both themes | The first lines of `src/index.css` |
| Page title and link preview text | `index.html` |
| Link preview image | `public/og.png`, 1200 by 630 pixels |
| Project screenshots | `public/projects`, saved at 1280 by 800 and 720 by 450 |

The email buttons stay hidden until `email` in `src/data/site.ts` has an address.

To update the resume, replace `public/Vraj-Panchal-Resume.pdf` and keep the file name. Or edit `docs/resume.html`, open it in Chrome and print it to PDF.

## Publish on GitHub Pages

1. Create a public repository called `VrajPanchal22.github.io` and push this folder to its `main` branch.
2. In the repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Open the **Actions** tab and run **Deploy to GitHub Pages**, or push another commit.

The site then opens at https://vrajpanchal22.github.io. Every push to `main` publishes again, and a weekly run refreshes the GitHub numbers. GitHub pauses scheduled runs after 60 days without activity in the repository. To start them again, open the **Actions** tab and enable the workflow.

A repository with any other name also works. The workflow reads the address from GitHub Pages, so no paths need changing.

## Use a custom domain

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
6. Run the **Deploy to GitHub Pages** workflow again. It picks up the new address for the sitemap and link previews.

This site is published by a workflow, so it needs no `CNAME` file. The domain is stored in the repository settings.
