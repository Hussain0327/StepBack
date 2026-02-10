# StepBack Codebase Documentation

## What is this?

This folder explains **every single file** in the StepBack project in plain language. If you read these documents in order, you will understand the entire codebase — what each file does, why it exists, how files connect to each other, and how to rebuild the whole thing from scratch.

## Reading Order

| # | File | What You'll Learn |
|---|------|-------------------|
| 1 | [01-BIG-PICTURE.md](./01-BIG-PICTURE.md) | What StepBack is, the tech stack, and how the pieces fit together |
| 2 | [02-FOLDER-MAP.md](./02-FOLDER-MAP.md) | Every folder and file in the project, with one-line descriptions |
| 3 | [03-ROOT-CONFIG-FILES.md](./03-ROOT-CONFIG-FILES.md) | The 7 config files at the project root — what each one does line by line |
| 4 | [04-SHARED-PACKAGES.md](./04-SHARED-PACKAGES.md) | The reusable TypeScript and ESLint config packages |
| 5 | [05-FRONTEND-WEB.md](./05-FRONTEND-WEB.md) | The Next.js frontend app — every file explained |
| 6 | [06-BACKEND-API.md](./06-BACKEND-API.md) | The FastAPI backend — every Python file explained |
| 7 | [07-DOCKER.md](./07-DOCKER.md) | Docker Compose and Dockerfile setups for dev and production |
| 8 | [08-CI-GITHUB.md](./08-CI-GITHUB.md) | GitHub Actions CI pipeline and PR template |
| 9 | [09-HOW-THINGS-CONNECT.md](./09-HOW-THINGS-CONNECT.md) | Data flow diagrams — how frontend talks to backend, how config flows |
| 10 | [10-REBUILD-FROM-SCRATCH.md](./10-REBUILD-FROM-SCRATCH.md) | Step-by-step instructions to recreate the entire project from an empty folder |
| 11 | [11-GLOSSARY.md](./11-GLOSSARY.md) | Plain-English definitions of every technical term used in this project |

## Quick Answers

**"How do I run this project?"** See [10-REBUILD-FROM-SCRATCH.md](./10-REBUILD-FROM-SCRATCH.md), "Running the Project" section.

**"What does file X do?"** See [02-FOLDER-MAP.md](./02-FOLDER-MAP.md) for a quick answer, or the detailed doc for that area.

**"How does the frontend talk to the backend?"** See [09-HOW-THINGS-CONNECT.md](./09-HOW-THINGS-CONNECT.md).

**"What does [technical term] mean?"** See [11-GLOSSARY.md](./11-GLOSSARY.md).
