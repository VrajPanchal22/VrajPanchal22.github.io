# Vraj Panchal's portfolio

My portfolio website, live at https://vrajpanchal22.github.io. It is a static site made with React, TypeScript, Vite and Tailwind CSS.

Its main part is the **Full-Stack Engineering Lab**: a small payments product with a real API, a real PostgreSQL database and a background worker, all running in the visitor's browser.

## How the lab works

```mermaid
flowchart LR
  subgraph page [The page]
    form[React screens] --> client[API client]
  end
  subgraph thread [Worker thread]
    api[Routes] --> rules[Business rules] --> db[(PostgreSQL)]
    db -- NOTIFY --> worker[Background worker]
    worker --> provider[Payment provider, simulated]
    worker --> db
  end
  client -- messages --> api
```

- **Real:** the API code, the SQL, the transactions and constraints, the job queue, the retries and every time shown. PostgreSQL runs through [PGlite](https://pglite.dev), a build of it for the browser.
- **Simulated:** the payment company, including its delay and its failures. The customers and payments are made up.
- **Private:** nothing a visitor types leaves the page.

The server code in `src/lab/server` doesn't know it runs in a browser. The tests start the same code in Node. To use a deployed API instead, replace the `transport` in `src/lab/browser/client.ts` with one that calls `fetch`.

The lab loads after the page, and the 5.7 MB database only when a visitor reaches the lab. Phones and visitors with data saver on are asked first.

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
| `npm test` | Tests the lab's API against PostgreSQL, and the AI fallback rules |
| `npm run build` | Checks the types, builds the site and writes every page as plain HTML in `dist` |
| `npm run preview` | Serves the finished build, to check it before publishing |
| `npm run excerpts` | Copies the code excerpts again from my public repositories. Needs the GitHub CLI |
| `npm run github-data` | Downloads fresh GitHub numbers. Needs a token in `GITHUB_TOKEN` |

## Where things are

| Folder | Contents |
| --- | --- |
| `src/lab/server` | The lab's API, rules, SQL, worker and tests |
| `src/lab/browser` | The worker thread and the client that talks to it |
| `src/lab/ui` | The lab's screens |
| `src/lab/scenarios.ts` | The six failure scenarios |
| `src/sections` and `src/pages` | The home page's sections, and the case study page |
| `src/data` | The website's content |

| To change | Edit |
| --- | --- |
| Email, links, menu, jobs, education, strengths | `src/data/site.ts` |
| Projects and case studies | `src/data/projects.ts` |
| Skills and their proof | `src/data/skills.ts` |
| The Thrivos layers and changes | `src/components/WorkMap.tsx` |
| The engineering notes under the lab | `src/sections/LabSection.tsx` |
| Colours for both themes | The first lines of `src/index.css` |
| Page title and link preview text | `index.html` |
| Link preview image | `public/og.png`, 1200 by 630 pixels |
| Project screenshots | `public/projects`, saved at 1280 by 800 and 720 by 450 |

A new project in `src/data/projects.ts` gets its own page and sitemap entry on the next build.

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
