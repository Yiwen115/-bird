---
title: BirdScope Classifier API
emoji: 🐦
colorFrom: green
colorTo: blue
sdk: docker
app_port: 7860
---

# BirdScope Classifier API

This Space exposes the API contract consumed by the BirdScope Cloudflare Worker.

- `GET /health`: service/model readiness.
- `POST /classify`: accepts `{ "image": "data:image/...", "location": "...", "topK": 5 }`.
- Response contract: `{ "status": "...", "candidates": [] }`.

## Important

This is an API scaffold, **not yet a bird-species recognition model**. It validates image input and explicitly returns `model_not_configured`. It must not invent species predictions. A model may be added only after checking its geographic coverage, field performance, and license for this project.
