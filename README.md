# nodejs-demo-app — CI/CD with GitHub Actions + DockerHub

**DevOps Internship – Task 1:** Automate code deployment using a CI/CD pipeline.

On every push to `main`, GitHub Actions automatically **tests** the Node.js app, **builds** a Docker image, and **pushes** it to DockerHub.

```
push to main ──► [ Job 1: test ] ──(pass)──► [ Job 2: build & push ] ──► DockerHub
                  npm ci, npm test            docker build, docker push
```

## Project structure

```
nodejs-demo-app/
├── .github/workflows/main.yml   # CI/CD pipeline
├── app.js                       # Express app (routes: / and /health)
├── index.js                     # Starts the server on PORT (default 3000)
├── test/app.test.js             # Tests (Node's built-in test runner)
├── Dockerfile                   # node:20-alpine image, runs as non-root user
├── .dockerignore
├── package.json
└── screenshots/                 # Pipeline run + DockerHub screenshots
```

## Tools used
GitHub, GitHub Actions, Node.js 20 (Express), Docker, DockerHub

## What I did
1. Created a sample Node.js (Express) app with two routes: `/` and `/health`.
2. Wrote automated tests using Node's built-in `node:test` runner (`npm test`).
3. Wrote a `Dockerfile` to containerise the app.
4. Created a DockerHub access token and stored it in GitHub as repository secrets:
   - `DOCKERHUB_USERNAME`
   - `DOCKERHUB_TOKEN`
5. Defined the pipeline in `.github/workflows/main.yml`:
   - **Trigger:** push (and pull request) to `main`
   - **Job `test`:** checkout → set up Node 20 → `npm ci` → `npm test`
   - **Job `build-and-push`:** runs only if tests pass (`needs: test`) and only on push → log in to DockerHub → build image → push with tags `latest` and the commit SHA
6. Pushed to `main` and verified the run in the **Actions** tab and the image on DockerHub.

## Run locally

```bash
npm install
npm test
npm start            # http://localhost:3000
```

With Docker:

```bash
docker build -t nodejs-demo-app .
docker run -p 3000:3000 nodejs-demo-app
```

Pull the image built by the pipeline:

```bash
docker pull <dockerhub-username>/nodejs-demo-app:latest
docker run -p 3000:3000 <dockerhub-username>/nodejs-demo-app:latest
```

## Screenshots
See the `screenshots/` folder (successful Actions run, DockerHub repository).

---

## Interview questions

**1. What is CI/CD?**
Continuous Integration: every code change is automatically built and tested when pushed, so bugs are caught early. Continuous Delivery/Deployment: changes that pass are automatically packaged and released (here, pushed to DockerHub) without manual steps.

**2. How do GitHub Actions work?**
Workflows are YAML files in `.github/workflows/`. An event (push, pull request, schedule, manual) triggers the workflow; it contains jobs, each job runs on a runner and executes steps — either shell commands (`run:`) or reusable actions (`uses:`).

**3. What are runners?**
Machines that execute jobs. GitHub-hosted runners (e.g. `ubuntu-latest`) are fresh VMs provided by GitHub for each job; self-hosted runners are your own servers registered with the repo.

**4. Difference between jobs and steps?**
A job is a group of steps that runs on one runner; jobs run in parallel by default and can depend on each other with `needs:`. Steps are the individual commands/actions inside a job, run in order and sharing the same filesystem.

**5. How to secure secrets in GitHub Actions?**
Store them under *Settings → Secrets and variables → Actions* and reference them as `${{ secrets.NAME }}`. They are encrypted and masked in logs. Use access tokens instead of passwords, give minimal permissions, never hard-code or `echo` them, and use environments with required reviewers for production.

**6. How to handle deployment errors?**
Gate deployment on tests (`needs:`), so a failure stops the pipeline. Read the failed step's logs, fix and re-run. Use immutable tags (commit SHA) so you can roll back to a previous image, add health checks, notifications, `continue-on-error`/retries where appropriate, and `if: failure()` steps for cleanup or alerts.

**7. Explain the Docker build-push workflow.**
Check out code → authenticate to the registry (`docker/login-action`) → set up Buildx → build the image from the Dockerfile and tag it (`latest` + SHA) → push to DockerHub (`docker/build-push-action`). Anyone can then `docker pull` and run that exact image.

**8. How can you test a CI/CD pipeline locally?**
Use [`act`](https://github.com/nektos/act) to run GitHub Actions workflows locally in Docker; run the same commands manually (`npm test`, `docker build`); validate YAML with `actionlint`; or test on a feature branch / pull request before merging to `main`.
