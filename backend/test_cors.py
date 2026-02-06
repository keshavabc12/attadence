
import requests

try:
    print("Sending OPTIONS to http://127.0.0.1:5000/api/students")
    response = requests.options("http://127.0.0.1:5000/api/students")
    print(f"Status Code: {response.status_code}")
    print("Headers:")
    for k, v in response.headers.items():
        print(f"{k}: {v}")
except Exception as e:
    print(f"Request failed: {e}")
