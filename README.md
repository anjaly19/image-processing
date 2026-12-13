# Image processing service
Upload an image in a Next.js page; an Express API checks it and a Python (FastAPI, Pillow) service processes it.

    Browser -> Next.js :3000 -> Express :4000 -> FastAPI :8000

## Run
    docker compose up --build     # open http://localhost:3000

## Tests
    cd processor && pip install -r requirements.txt && python -m pytest
    cd api && npm ci && npm test

## Decisions
- Image work lives in its own Python service, so it can change or scale separately.
- Limits: PNG or JPEG, 5 MB, images over 40 million pixels are rejected. Pillow checks that the file really is an image.
- Images are held in memory and not stored.
- Only the web port is published.

## Not included
Authentication, rate limiting and a job queue for slow processing.

Built with AI assistance.
