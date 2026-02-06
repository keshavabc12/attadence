
import requests

try:
    print("Sending GET to http://127.0.0.1:5000/api/students")
    response = requests.get("http://127.0.0.1:5000/api/students")
    print(f"Status Code: {response.status_code}")
    print("Headers:")
    for k, v in response.headers.items():
        print(f"{k}: {v}")
    print(f"Body: {response.text[:200]}")
except Exception as e:
    print(f"Request failed: {e}")
