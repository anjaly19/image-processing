import io
from fastapi.testclient import TestClient
from PIL import Image
from main import app

client = TestClient(app)

def send(data, op):
    return client.post(f"/process?op={op}", files={"image": ("a.png", data, "image/png")})

def png(size=(600, 400)):
    out = io.BytesIO()
    Image.new("RGB", size, "red").save(out, "PNG")
    return out.getvalue()

def test_thumbnail_keeps_aspect_ratio():
    assert Image.open(io.BytesIO(send(png(), "thumbnail").content)).size == (256, 171)

def test_grayscale_has_one_channel():
    assert Image.open(io.BytesIO(send(png(), "grayscale").content)).mode == "L"

def test_rejects_bad_input():
    assert send(b"not an image", "grayscale").status_code == 400
    assert send(png(), "explode").status_code == 400
