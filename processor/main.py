import io
from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.responses import Response
from PIL import Image, ImageFilter, ImageOps, UnidentifiedImageError

app = FastAPI()
Image.MAX_IMAGE_PIXELS = 20_000_000  # guard against decompression bombs

def thumbnail(im):
    im.thumbnail((256, 256))
    return im

OPERATIONS = {
    "grayscale": ImageOps.grayscale,
    "edges": lambda im: ImageOps.grayscale(im).filter(ImageFilter.FIND_EDGES),
    "thumbnail": thumbnail,
}

@app.get("/health")
def health():
    return {"ok": True}

@app.post("/process")
def process(image: UploadFile = File(...), op: str = Query("grayscale")):
    if op not in OPERATIONS:
        raise HTTPException(400, "Unknown operation")
    try:
        im = ImageOps.exif_transpose(Image.open(image.file)).convert("RGB")
    except (UnidentifiedImageError, Image.DecompressionBombError, OSError):
        raise HTTPException(400, "Not a readable image")
    out = io.BytesIO()
    OPERATIONS[op](im).save(out, "PNG")
    return Response(out.getvalue(), media_type="image/png")
