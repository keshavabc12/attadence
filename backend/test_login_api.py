import requests
import json

url = "http://127.0.0.1:5000/api/signin"
payload = {
    "email": "alice@student.com",
    "password": "password123",
    "userType": "student"
}
headers = {
    "Content-Type": "application/json"
}

try:
    response = requests.post(url, json=payload, headers=headers)
    print(f"Status Code: {response.status_code}")
    print(f"Response Body: {response.json()}")
except Exception as e:
    print(f"Error: {e}")
