import requests
import base64

BASE_URL = "http://localhost:5000"

def test_face_update_endpoint():
    print("Testing Face Update Endpoint...")
    
    # 1. Login as student to get email
    # Assuming seed data: alice@student.com / password123
    # But wait, seed data hashed password. 
    # I can bypass login by manually setting headers since backend only checks headers for now?
    # backend checks X-User-Email and X-User-Type
    
    headers = {
        "X-User-Type": "student",
        "X-User-Email": "alice@student.com",
        "Content-Type": "application/json"
    }
    
    # 2. Prepare fake images (base64)
    # 1x1 pixel white image
    img_b64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAAAAAA6fptVAAAACklEQVR4nGNiAAAABgDNjd8qAAAAAElFTkSuQmCC"
    payload = {
        "images": [img_b64] * 5
    }
    
    # 3. Call endpoint
    try:
        res = requests.post(f"{BASE_URL}/api/student/update-face", headers=headers, json=payload)
        print(f"Status Code: {res.status_code}")
        print(f"Response: {res.text}")
        
        if res.status_code == 200:
            print("✅ Face update request successful (Note: Might fail internal processing if MTCNN logic runs on 1x1 pixel)")
        elif res.status_code == 400 and "Invalid image" in res.text:
             print("✅ Endpoint reachable, validation logic working")
        else:
             print("⚠️ Unexpected response")
             
    except Exception as e:
        print(f"❌ Connection error: {e}")

if __name__ == "__main__":
    test_face_update_endpoint()
