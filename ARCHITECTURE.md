# BirdScope monorepo and deployment architecture

The GitHub repository `Yiwen115/-bird` is the source of truth.

## Components

| Component | Source directory | Runtime |
| --- | --- | --- |
| BirdScope web app | repository root (`index.html`, `app.js`, `assistant.js`, `birdscope-v5.js`, `styles.css`) | Static hosting |
| AI gateway | `worker/` | Cloudflare Worker + Workers AI |
| Dedicated bird classifier API | `classifier/` | Separate Hugging Face Docker Space |

The existing Hugging Face Space is not overwritten by this setup. The classifier workflow targets a separate Space named `Yiwen115/birdscope-classifier-api`, so the current static Space can remain available while the API is prepared.

## Automated workflows

- `Validate BirdScope`: checks browser JavaScript, Worker module syntax, and Python compilation on pushes and pull requests.
- `Deploy BirdScope Worker`: deploys only when `worker/**` changes on `main`.
- `Sync BirdScope Classifier to Hugging Face`: mirrors only `classifier/` to the dedicated Docker Space when classifier files change.

## One-time GitHub Actions secrets

Add these under Repository → Settings → Secrets and variables → Actions:

- `CLOUDFLARE_API_TOKEN`: scoped Cloudflare token with permission to edit Workers.
- `CLOUDFLARE_ACCOUNT_ID`: Cloudflare account ID.
- `HF_CLASSIFIER_TOKEN`: Hugging Face write token scoped to the new classifier Space.

No token belongs in source files or browser JavaScript. If a secret is not configured, its deployment workflow cannot authenticate.

## Classifier readiness

The API currently validates image payloads and returns `status: model_not_configured` with an empty candidate list. This is intentional: the repository does not yet contain a validated, suitably licensed global bird model. Do not set `BIRD_CLASSIFIER_URL` on the Worker until the dedicated Space is running and a real model has passed evaluation.

After deployment, the Worker variable `BIRD_CLASSIFIER_URL` should point to:

`https://Yiwen115-birdscope-classifier-api.hf.space/classify`

The endpoint must return:

```json
{
  "status": "ready",
  "candidates": [
    {
      "scientificName": "Example species",
      "commonName": "Example common name",
      "score": 0.91
    }
  ]
}
```

Only return `status: ready` when a real model has produced candidates. An empty or unconfigured response is not a species identification.

## Website hosting

The static website remains in the repository root. Its hosting provider should be connected to this repository's `main` branch with the repository root as the build output and no build command. This is separate from the classifier Space deployment.
