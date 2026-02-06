import requests

url = "http://127.0.0.1:5000/api/signup"
data = {
    "username": "admin",
    "email": "admin@face.com",
    "password": "admin",
    "userType": "admin"
}

try:
    res = requests.post(url, json=data)
    print(res.status_code)
    print(res.json())
except Exception as e:
    print(e)
