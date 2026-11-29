import base64
import binascii
import os
from io import BytesIO

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from PIL import Image, UnidentifiedImageError

app = FastAPI(title="BirdScope Classifier API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


class ClassifyRequest(BaseModel):
    image: str = Field(min_length=32)
    location: str | None = Field(default=None, max_length=160)
    topK: int = Field(default=5, ge=1, le=5)


@app.get("/health")
def health():
    return {
        "ok": True,
        "service": "BirdScope Classifier API",
        "modelConfigured": False,
        "status": "model_not_configured",
    }


@app.post("/classify")
def classify(payload: ClassifyRequest):
    """Validate the incoming image and return the stable Worker contract.

    A species model is intentionally not bundled yet. Do not fabricate species
    predictions: install and validate a suitably licensed model before enabling it.
    """
    if not payload.image.startswith("data:image/"):
        raise HTTPException(status_code=400, detail="image must be a data:image URI")
    try:
        header, encoded = payload.image.split(",", 1)
        raw = base64.b64decode(encoded, validate=True)
        if len(raw) > 8 * 1024 * 1024:
            raise HTTPException(status_code=413, detail="image exceeds 8 MB")
        with Image.open(BytesIO(raw)) as image:
            image.verify()
    except HTTPException:
        raise
    except (ValueError, binascii.Error, UnidentifiedImageError, OSError):
        raise HTTPException(status_code=400, detail="invalid image data")

    return {
        "status": "model_not_configured",
        "candidates": [],
        "message": (
            "The API is connected, but a validated bird-species model has not "
            "been configured. No species prediction was generated."
        ),
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("app:app", host="0.0.0.0", port=int(os.environ.get("PORT", "7860")))
