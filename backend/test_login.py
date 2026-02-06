import requests
import json

url = "http://localhost:5000/api/signin"
payload = {
    "email": "admin@vidyasetu.com",
    "password": "admin123",
    "userType": "admin"
}

try:
    print(f"Sending POST to {url} with payload: {payload}")
    response = requests.post(url, json=payload)
    print(f"Status Code: {response.status_code}")
    print("Response JSON:")
    print(json.dumps(response.json(), indent=2))
except Exception as e:
    print(f"Request failed: {e}")
