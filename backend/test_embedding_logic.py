import cv2
import numpy as np
import io
import base64
from PIL import Image
from deepface import DeepFace
from mtcnn import MTCNN
from scipy.spatial.distance import cosine

# 1. Provide an image (a random frame with a face would be ideal, but let's just make a script that handles it)
# Instead of a real face, we can just use a real image if we have one. I'll download a sample face image.
import urllib.request
urllib.request.urlretrieve("https://raw.githubusercontent.com/serengil/deepface/master/tests/dataset/img1.jpg", "face.jpg")

img = cv2.imread("face.jpg")
detector = MTCNN()

# REGISTRATION LOGIC
img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
detections = detector.detect_faces(img_rgb)
if not detections:
    print("No faces detected")
    exit()

d = detections[0]
x, y, w, h = d['box']
x, y = max(0, x), max(0, y)
face_rgb = img_rgb[y:y+h, x:x+w]

face_pil = Image.fromarray(face_rgb.astype('uint8')).resize((160, 160))
face_array = np.array(face_pil)
rep = DeepFace.represent(face_array, model_name='Facenet512', detector_backend='skip')
emb_reg = np.array(rep[0]['embedding'], dtype=float)

# VERIFICATION LOGIC
target_embedding = DeepFace.represent(
    img_path=img,
    model_name="Facenet512",
    detector_backend="mtcnn",
    enforce_detection=False
)[0]["embedding"]
emb_val = np.array(target_embedding, dtype=float)

a = emb_reg
b = emb_val
dot = np.dot(a, b)
norma = np.linalg.norm(a)
normb = np.linalg.norm(b)
cos_sim = dot / (norma * normb)
distance = 1 - cos_sim

print(f"Cosine distance between Registration Logic and Verification Logic: {distance}")
