import requests
try:
    res = requests.get('http://127.0.0.1:5001/health')
    print("Health:", res.json())
except Exception as e:
    print(e)
from app import model_manager
print("Is mock mode?", model_manager.mock_mode)
print("DeepFace ready?", model_manager.deepface_ready)
