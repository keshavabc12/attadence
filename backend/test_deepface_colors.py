import cv2
import numpy as np
from deepface import DeepFace
from scipy.spatial.distance import cosine
import sys

img = cv2.imread(r'd:\face\backend\test.jpg') # or random image
if img is None:
    img = np.random.randint(0, 255, (300, 300, 3), dtype=np.uint8)

res1 = DeepFace.represent(img, model_name="Facenet512", detector_backend='skip', enforce_detection=False)[0]['embedding']
img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
res2 = DeepFace.represent(img_rgb, model_name="Facenet512", detector_backend='skip', enforce_detection=False)[0]['embedding']

dist = cosine(res1, res2)
print("Cosine distance between BGR and RGB as input:", dist)
