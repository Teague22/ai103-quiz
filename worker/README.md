# Quiz progress Worker

This folder is only the Cloudflare Worker source. Copy `quiz-progress.js` into the Worker editor. Do not connect this repo to Cloudflare builds.

1. Create a KV namespace named quiz-progress.
2. Create a Worker named quiz-progress, paste this script, and deploy.
3. In the Worker, Settings > Bindings > Add > KV Namespace. Variable name must be PROGRESS. Select the quiz-progress namespace and deploy.
4. Open the workers.dev address. It should show {"ok":true,"service":"quiz-progress"}.
