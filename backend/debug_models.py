import sys
import numpy as np

try:
    from deepface import DeepFace
    print("DEEPFACE IMPORTED")
    dummy_img = np.zeros((160, 160, 3), dtype=np.uint8)
    _ = DeepFace.represent(
        dummy_img, 
        model_name='Facenet512', 
        detector_backend='skip',
        enforce_detection=False
    )
    print("DEEPFACE REPRESENT SUCCESS")
except Exception as e:
    import traceback
    traceback.print_exc()
