# How to Deploy Strategic Intellectual History Timeline to GitHub Pages

Everything you need is already in this folder. Follow these steps.

## Prerequisites

You need two things installed on your computer:
- **Git** (you probably already have this)
- **Node.js** (version 18 or higher) -- download from https://nodejs.org if you don't have it

To check, open Terminal (Mac) or Command Prompt (Windows) and run:
```
git --version
node --version
```
If both return version numbers, you're good.

---

## Step 1: Create the GitHub Repository

1. Go to https://github.com/new
2. Name the repo **strategic-timeline** (must match the `base` in vite.config.js)
3. Set it to **Public** (required for free GitHub Pages)
4. Do NOT initialize with a README (we already have files)
5. Click **Create repository**
6. Leave that page open -- you'll need the URL it shows you

---

## Step 2: Push This Folder to GitHub

Open Terminal and navigate to this folder. If you're on a Mac and this folder is on your Desktop:

```bash
cd ~/Desktop/"zz - Claude Working Stuff"/strategic-timeline-site
```

Then run these commands (replace YOUR_USERNAME with your GitHub username):

```bash
git init
git add .
git commit -m "Initial commit: Strategic Intellectual History Timeline"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/strategic-timeline.git
git push -u origin main
```

GitHub will ask for your credentials. If you haven't set up Git auth before,
the easiest method is a Personal Access Token:
1. Go to https://github.com/settings/tokens
2. Generate new token (classic)
3. Check the "repo" scope
4. Use your GitHub username as the username and the token as the password

---

## Step 3: Enable GitHub Pages

1. Go to your repo on GitHub: https://github.com/YOUR_USERNAME/strategic-timeline
2. Click **Settings** (top menu bar)
3. Click **Pages** (left sidebar, under "Code and automation")
4. Under "Build and deployment", set **Source** to **GitHub Actions**
5. That's it. The workflow file (.github/workflows/deploy.yml) is already in the repo.

---

## Step 4: Wait for the First Deploy

1. Go to the **Actions** tab in your repo
2. You should see a workflow run called "Deploy to GitHub Pages" already running
3. Wait for the green checkmark (usually takes 1-2 minutes)
4. Your site is now live at:

```
https://YOUR_USERNAME.github.io/strategic-timeline/
```

---

## Updating the Timeline Later

Whenever you make changes to the code:

```bash
cd ~/Desktop/"zz - Claude Working Stuff"/strategic-timeline-site
git add .
git commit -m "Description of what you changed"
git push
```

GitHub Actions will automatically rebuild and redeploy. Takes about a minute.

---

## Testing Locally Before Pushing

If you want to preview changes before pushing:

```bash
npm install        # only needed the first time
npm run dev        # starts a local server
```

Then open http://localhost:5173/strategic-timeline/ in your browser.
Press Ctrl+C in Terminal to stop the server.

---

## If You Want a Different Repo Name

If you named your repo something other than `strategic-timeline`:

1. Open `vite.config.js`
2. Change the `base` value to match: `base: '/your-repo-name/'`
3. Commit and push the change

---

## Sharing

Once deployed, share the URL with anyone:
```
https://YOUR_USERNAME.github.io/strategic-timeline/
```
No login required. Works on desktop and mobile browsers.
