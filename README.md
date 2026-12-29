<div align="center">

# DualMind AI

### One question. Three perspectives. A clearer answer.

**Ask multiple AI models, compare their reasoning, and bring the strongest ideas together.**

[English](README.md) · [हिन्दी](README.hi.md) · [简体中文](README.zh-CN.md) · [Español](README.es.md)

<p>
  <a href="https://github.com/UserAdityaKhawale/DualMind-AI"><img alt="GitHub repository" src="https://img.shields.io/badge/GitHub-DualMind--AI-181717?logo=github&logoColor=white"></a>
  <img alt="Node.js 22 or newer" src="https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white">
  <img alt="React" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white">
</p>

</div>

Change the interface language in **Settings & Keys → Language**. Your preference stays in this browser and is not sent with model requests. Provider-generated answers are not automatically translated by this setting.

DualMind AI is a web app for asking several AI models the same question, comparing their answers, asking them to review one another, and producing a final summary. You bring the API keys for the providers you want to use. This is called **Bring Your Own Key (BYOK)**.

This guide is written for people who are new to the project. It explains what the app does, how to run it on your computer, how provider keys and history work, and how to troubleshoot common problems.

> **Important:** AI models can make mistakes. Agreement between several models does not prove that an answer is true. Check important claims using reliable, independent sources.

## Contents

- [What the app does](#what-the-app-does)
- [Pages in the app](#pages-in-the-app)
- [How a debate works](#how-a-debate-works)
- [Privacy and API keys](#privacy-and-api-keys)
- [What you need](#what-you-need)
- [Run the app on your computer](#run-the-app-on-your-computer)
- [Set up provider API keys](#set-up-provider-api-keys)
- [Configuration options](#configuration-options)
- [Provider usage and costs](#provider-usage-and-costs)
- [Where your history is saved](#where-your-history-is-saved)
- [How the project is organized](#how-the-project-is-organized)
- [Useful development commands](#useful-development-commands)
- [HTTP API reference](#http-api-reference)
- [Build and deploy](#build-and-deploy)
- [Troubleshooting](#troubleshooting)
- [Current limitations](#current-limitations)

## What the app does

DualMind AI can:

- Send the same question to multiple supported AI models independently.
- Show each answer as it streams into the workspace.
- Ask selected models to review other models' successful answers.
- Show the reviews and the final synthesis separately from the original answers.
- Show operation statuses, elapsed time, and token usage when a provider reports it.
- Keep your provider keys in the current browser tab's memory.
- Save debate history in the browser, on the device where you used the app.
- Search history, reopen a debate, delete it, or export it as Markdown.
- Switch between light and dark themes.

The application has two parts:

1. The **client** is the website you see in your browser. It is built with React and Vite.
2. The **server** is a Node.js and Express API. It validates requests and sends model operations to the selected provider.

The app does not require an account or a PostgreSQL database for its current workflow.

## Pages in the app

| Address | What you can do there |
| --- | --- |
| `/` | Learn how the product works and review its privacy approach. |
| `/debate` | Add provider keys, choose models, ask a question, and inspect answers, reviews, and synthesis. |
| `/history` | Search and manage debates saved in this browser. |
| `/how-to-use` | Read the guide to keys, local history, and cross-model review. |

You can use the navigation bar to move between these pages. Your provider keys are kept in browser memory and are not intentionally saved when you navigate between pages in the same tab.

## How a debate works

1. **Choose models.** Select the models you want to compare. The models currently available are listed in [Supported models](#supported-models).
2. **Enter a question.** Type a prompt in the workspace.
3. **Get independent answers.** Each selected model receives the original prompt. The first model's answer is not included in another model's initial request.
4. **Review other answers.** A selected model can review another selected model's successful answer. A model does not review its own answer.
5. **Synthesize.** An eligible model receives the available answers and reviews and creates a final synthesis. The workspace can try another eligible model if a synthesis attempt fails.
6. **Inspect and save.** Read the individual answers, reviews, statuses, usage information, and synthesis. The run is saved to this browser's history.

### How many model calls can a debate make?

For **N** selected models, a complete run can make:

- Up to **N** independent answer calls.
- Up to **N x (N - 1)** directed review calls. Each ordered reviewer-and-answer pair is a separate call; self-reviews are excluded.
- A synthesis call. If a synthesis attempt fails, another eligible model may be tried.

For example, three models can make three answer calls and up to six review calls, followed by one or more synthesis attempts. Connection tests and retries add calls. The workspace's call overview is an operation count, **not** a price estimate. Calls that cannot run because a key is missing or an answer failed may be skipped.

Reviews and synthesis are generated by AI too. They are useful perspectives, not independent fact-checking or a guarantee of correctness.

## Privacy and API keys

It is important to understand where information goes:

- **Provider keys** are kept in the active browser tab's JavaScript memory. They are not written to the app's browser history database. Reloading or closing the tab clears the in-memory keys.
- **Provider operations** send the relevant key, prompt, and operation data from the browser to the DualMind Express API. The API uses the key to make the requested provider call. The key is not a server-side app setting.
- **Provider accounts** receive the requests sent to their services. Each provider applies its own terms, retention, privacy, quota, and billing policies.
- **Debate history** is stored locally in the browser using IndexedDB. It can contain prompts, model answers, reviews, synthesis, statuses, timestamps, and usage metadata. It is not synced to another browser or device by this app.
- **Theme preference** may be saved in browser local storage. This is separate from provider keys.
- **Server history** is not part of the active workflow. The app does not save debate history to PostgreSQL.

Local browser storage is not a secure vault. Anyone who can use your browser profile may be able to access its saved history. Clearing site data, using private browsing, or browser storage restrictions may remove or prevent history.

For a remote deployment, use **HTTPS**. The client blocks sending provider keys to a remote site over plain HTTP. Local development on `localhost` is allowed to use HTTP.

This project does not include user login or account-based access control. Do not expose a public instance to untrusted users without adding appropriate authentication, authorization, abuse controls, and operational monitoring. Never put provider keys in source code, a checked-in `.env` file, or frontend build variables.

## What you need

Install these before starting:

- **Node.js 22 or newer.** Node.js includes npm.
- **npm 10 or newer** is recommended for the included npm workspace setup.
- An API account and a usable API key for each provider you want to call.
- A terminal: PowerShell on Windows, or Terminal on macOS/Linux.

You can install Node.js from [nodejs.org](https://nodejs.org/). After installing it, open a new terminal and check:

~~~text
node --version
npm --version
~~~

The Node.js version should be `v22` or higher.

## Run the app on your computer

### 1. Open the project folder in a terminal

Change directory to the folder containing this README and `package.json`.

For example, in PowerShell:

~~~powershell
cd C:\path\to\DualMind-AI
~~~

Replace `C:\path\to\DualMind-AI` with the actual location of your downloaded or cloned project.

### 2. Install the project dependencies

On Windows PowerShell:

~~~powershell
npm.cmd ci
~~~

On macOS or Linux:

~~~bash
npm ci
~~~

This reads `package-lock.json` and installs the exact dependency versions recorded for the project. You normally only need to do this once, and again whenever dependencies change.

### 3. Start the app

On Windows PowerShell:

~~~powershell
npm.cmd run dev
~~~

On macOS or Linux:

~~~bash
npm run dev
~~~

This starts both the Express API and the Vite website. Leave this terminal open while using the app. The terminal will show startup messages and errors.

### 4. Open the website

Open **http://localhost:3000** in your browser. The API's health check is **http://localhost:3001/api/health**. If the API is running, the health check returns JSON with `"status": "ok"`.

The health check only confirms that the API process is responding. It does not test your provider keys, account balance, or provider availability.

The development website and API use separate ports: Vite serves the browser app on `3000`, and Express serves `/api` on `3001`. If you already have a root `.env` file from an older setup, change its `PORT` to `3001` and its `CLIENT_ORIGIN` to `http://localhost:3000` before starting both services. Do not overwrite a local `.env` file if it contains settings you need.

### Stop the app

Return to the terminal running the app and press **Ctrl+C**.

### Start the client and API in separate terminals

You can run the two parts separately when you want to see their logs independently.

Terminal 1, start the API (port 3001 by default):

~~~powershell
npm.cmd run dev --workspace=server
~~~

Terminal 2, start the website (port 3000 by default):

~~~powershell
npm.cmd run dev --workspace=client
~~~

On macOS or Linux, use `npm` instead of `npm.cmd`. The client calls the API through Vite's `/api` development proxy.

## Set up provider API keys

1. Open **http://localhost:3000/debate**.
2. Find the API key card for the provider you want to use.
3. Paste that provider's key into its field. You can use **Show** to check what you typed.
4. Optionally select **Test**. This sends a real, small request to the provider.
5. Choose one or more models, enter your question, and select **Run debate**.

You need a valid provider key with API access. A subscription to a provider's chat website does not necessarily include API access. Check the provider's own developer dashboard if a key is rejected.

Connection tests and retries are real requests. They may use quota or create a charge. Keep keys private and remove them from the workspace when you are finished. Never paste a real key into an issue, screenshot, chat, or source file.

## Supported models

The model registry is currently fixed in `server/src/providers/registry.js`; model IDs are not discovered dynamically.

| Provider | Model ID shown to the API |
| --- | --- |
| OpenAI | `gpt-5.5` |
| Google Gemini | `gemini-3.8-flash` |
| Anthropic Claude | `claude-sonnet-4-6` |

Provider model names, API availability, pricing, access requirements, and capabilities can change. The account associated with your key must be allowed to use the selected model.

## Configuration options

The server has safe defaults. You can optionally create a root `.env` file to change them.

In Windows PowerShell:

~~~powershell
Copy-Item .env.example .env
~~~

In macOS or Linux:

~~~bash
cp .env.example .env
~~~

Open `.env` in a text editor and change only the settings you need. These settings are read by the server at startup, so restart the server after changing them.

| Setting | Default | Meaning |
| --- | --- | --- |
| `PORT` | `3001` | Port where the Express API listens. |
| `CLIENT_ORIGIN` | `http://localhost:3000` | Website origin allowed to make cross-origin API requests. Use the exact origin for your deployed website. |
| `REQUEST_TIMEOUT_MS` | `45000` | Maximum time, in milliseconds, to wait for a provider request. |
| `MAX_PROMPT_CHARS` | `12000` | Maximum number of prompt characters accepted by the API. |
| `MAX_OUTPUT_TOKENS` | `2048` | Output-token limit requested from providers. |
| `MAX_SELECTED_MODELS` | `4` | Maximum selected model count accepted by the API (the current registry has three models). |
| `MAX_PARALLEL_REQUESTS` | `4` | Maximum parallel operation limit advertised by the API. |

The server validates these values at startup. Invalid values stop the server with an error. Do **not** add provider API keys to `.env`; users enter those keys in the browser for the operations they request.

### Use a different API port during development

If the Express API's port is already being used, set `PORT` for Express and `API_ORIGIN` for Vite to the same available port. Keep that port different from the Vite website port.

In PowerShell, from the project root:

~~~powershell
$env:PORT = '3001'
$env:API_ORIGIN = 'http://localhost:3001'
npm.cmd run dev
~~~

In macOS/Linux:

~~~bash
PORT=3001 API_ORIGIN=http://localhost:3001 npm run dev
~~~

Then open **http://localhost:3000** and check **http://localhost:3001/api/health**. These variables only affect the terminal where you set them. Open a fresh terminal to return to the default.

If Vite cannot bind to website port 3000, choose an available browser port explicitly:

~~~powershell
npm.cmd run dev --workspace=client -- --port 3002
~~~

~~~bash
npm run dev --workspace=client -- --port 3002
~~~

The API proxy continues to use the port selected by `PORT` or `API_ORIGIN`.

## Provider usage and costs

DualMind AI does not sell model inference. Providers may charge the account connected to a key for answers, peer reviews, synthesis attempts, and connection tests. Each provider controls its own prices and billing.

The app displays estimated operation counts and token usage when a provider returns it. It does **not** calculate a monetary estimate. Check the provider's current pricing and billing dashboard before running large prompts or selecting many models. Retries can make additional billable calls.

## Where your history is saved

History is stored in **IndexedDB**, a database built into your web browser. It stays in the browser profile and device where you used DualMind AI. It does not automatically follow you to another browser or computer.

The History page lets you:

- Search saved debates.
- Reopen a saved debate in the workspace.
- Export one debate or all debates as Markdown.
- Delete a debate or purge the local history.

Exports may include your original prompt, model answers, reviews, and synthesis. Read an export before sharing it. Deleting local history does not recall a file you already exported, erase a copy saved elsewhere, or delete information retained by a provider under its own policies.

If history is unavailable, check that browser storage is enabled and that you are using the same browser profile. Private browsing or cleared site data can remove it.

## How the project is organized

~~~text
DualMind-AI/
|-- client/                         # Website that runs in the browser
|   |-- public/
|   |   |-- dualmind-wordmark.png   # Brand image used in the navigation
|   |   `-- duamind-logo.png        # Existing logo asset
|   |-- src/
|   |   |-- AppV2.jsx               # Active pages and debate workspace
|   |   |-- HowToUse.jsx            # Security and usage guide page
|   |   |-- SiteHeader.jsx          # Shared navigation and theme control
|   |   |-- ShineBorder.jsx         # Decorative animated border
|   |   |-- debate.js               # Review-pair and synthesis helpers
|   |   |-- history.js              # IndexedDB history helpers
|   |   |-- index.css               # Theme, layout, and component styles
|   |   `-- main.jsx                # React application entry point
|   |-- index.html
|   `-- vite.config.js              # Vite config and /api development proxy
|-- server/
|   |-- migrations/                 # Retained SQL from an older design; inactive
|   `-- src/
|       |-- config.js               # Validates server environment settings
|       |-- debate-app.js           # Express API routes and request validation
|       |-- index.js                # Starts the Express server
|       |-- providers/              # Model registry, provider adapters, errors
|       |-- db/                     # Retained PostgreSQL helpers; inactive
|       `-- *.test.js               # Automated server and rendering tests
|-- .env.example                   # Safe example server settings
|-- package.json                   # Root commands and npm workspaces
`-- package-lock.json              # Locked dependency versions
~~~

`client/src/main.jsx` loads `AppV2.jsx`. `client/src/App.jsx` is an older file and is not the active entry point. The active debate history is stored in browser IndexedDB; the retained SQL migration and database helper files are not used by the current app.

## Useful development commands

Run commands from the project root unless the command includes `--workspace`.

| Command | What it does |
| --- | --- |
| `npm.cmd ci` | Installs locked dependencies on Windows. Use `npm ci` on macOS/Linux. |
| `npm.cmd run dev` | Starts both the API and the website for local development. |
| `npm.cmd run build` | Creates the production website files in `client/dist/`. |
| `npm.cmd test` | Runs the automated Vitest suite in the server workspace. |
| `npm.cmd run start` | Starts only the Express API; it does not start the website. |
| `npm.cmd run dev --workspace=server` | Starts only the API in watch mode. |
| `npm.cmd run dev --workspace=client` | Starts only the Vite website. |
| `npm.cmd run preview --workspace=client` | Previews the built website; it does not start the API. |

On macOS and Linux, replace `npm.cmd` with `npm`.

### Run the tests and production build

~~~powershell
npm.cmd test
npm.cmd run build
~~~

The tests use mocked provider adapters. Passing tests confirms the tested application behavior; it does not test real provider keys, quotas, billing, or provider uptime.

## HTTP API reference

During local development, Vite forwards website requests beginning with `/api` to the Express server.

| Method and route | Purpose |
| --- | --- |
| `GET /api/health` | Checks that the API process responds. |
| `GET /api/models` | Returns registered providers, models, and workflow limits. |
| `POST /api/provider-test` | Makes a short test generation with the selected model and key. |
| `POST /api/generate` | Generates one response for a prompt. |
| `POST /api/generate/stream` | Streams a response using Server-Sent Events. |
| `POST /api/review` | Reviews another model's answer; rejects self-review. |
| `POST /api/synthesize` | Synthesizes submitted answers and reviews. |

The POST routes receive JSON. Operations that call a provider include its `modelId` and `apiKey`. Generation also includes `prompt`; review includes `answer` and `targetModel`; synthesis includes `results` and `reviews`. Requests are validated on the server, and unsupported model IDs or invalid data are rejected.

The API accepts JSON request bodies up to 768 KB. Provider operation routes are limited to 80 requests per client IP in a 15-minute window. Public provider errors are sanitized before being returned to the browser. A production service should add authentication and other protections appropriate to its users and hosting environment.

## Build and deploy

To build the website:

~~~powershell
npm.cmd run build
~~~

The output is placed in `client/dist/`. The build creates the frontend only; the Express API must also be deployed to handle `/api` requests.

For a remote deployment:

1. Host the built frontend and the Express API.
2. Route `/api/` requests from the website to the Express API.
3. Set `CLIENT_ORIGIN` to the exact origin of the deployed website.
4. Use HTTPS between the browser and the application server.
5. Add authentication, authorization, rate limiting or abuse controls, monitoring, and other safeguards suitable for your use case.
6. Configure server environment settings through your hosting provider. Do not place user provider keys in frontend configuration.

The Vite `/api` proxy is for local development, not production. The current API has no user authentication and its request limit is per IP. Do not run an unrestricted public instance with these defaults.

## Troubleshooting

### The browser page is blank or shows the wrong page

For local development, open **http://localhost:3000** for the website. The Express API listens on port 3001 by default. Check the Vite startup message if you started it with a custom port.

### The website says it cannot load models

Make sure the API is running and visit **http://localhost:3001/api/health**. Restart the app if necessary. If you changed the API port, set both `PORT` and `API_ORIGIN` as described in [Use a different API port during development](#use-a-different-api-port-during-development).

### Port 3000 is busy

Use a different port for the service that reports the conflict. Keep the Vite website and Express API on separate ports, and set `PORT` and `API_ORIGIN` to the same API port. See the port configuration instructions above.

### A key or model is rejected

Confirm that the key belongs to the provider shown on the card, that API access is enabled, and that the account can use the selected model. Chat-product access and developer API access may be separate.

### A provider request fails, times out, or is rate-limited

Check the provider's service status, account quota, and billing status. Wait before retrying, and consider reducing the number of parallel operations. A retry may create another provider charge. Other successful answers may remain available even if one operation fails.

### The API returns a request-limit error

The server allows up to 80 provider-operation requests per client IP in a 15-minute window. Wait for the limit window to pass. Provider tests and retries count as operations.

### History is missing

History belongs to the browser profile and device that saved it. Check that you are using the same browser profile and that site data has not been cleared. Private browsing and browser storage restrictions can make history unavailable.

### `npm` or `node` is not recognized

Install Node.js 22 or newer, then close and reopen your terminal. Run `node --version` and `npm --version` to check that both commands are available. In Windows PowerShell, use `npm.cmd` if PowerShell cannot run `npm`.

## Current limitations

- The available model list is maintained in code and is not fetched dynamically from providers.
- The app does not estimate monetary cost.
- It does not add web search, source citations, or external fact-checking.
- Independent answers stream as they are generated; reviews and synthesis appear when their operations finish.
- History is local to one browser profile and device. There are no user accounts or cross-device synchronization.
- PostgreSQL migration and helper files remain in the repository but are not connected to the active workflow.
- Model answers, reviews, and synthesis can all be wrong or biased. Use independent verification for important decisions.
