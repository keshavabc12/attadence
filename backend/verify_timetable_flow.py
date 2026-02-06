import requests
import json
import time

BASE_URL = "http://localhost:5000"

def test_get_timetable():
    print("Testing GET /api/student/timetable...")
    # Matches seed data
    response = requests.get(f"{BASE_URL}/api/student/timetable", params={"department": "Computer Science", "year": "1st Year"})
    if response.status_code == 200:
        data = response.json()
        if data['success']:
            print("✅ Timetable fetch successful")
            # print(json.dumps(data['timetable'], indent=2))
        else:
            print("❌ Timetable fetch failed logic:", data)
    else:
        print(f"❌ Timetable fetch failed status: {response.status_code}", response.text)

def test_teacher_restriction():
    print("\nTesting Teacher Subject Restriction...")
    
    # 1. Test with valid subject
    # Sarah Connor teaches History
    valid_payload = {
        "date": "2024-01-01",
        "subject": "History",
        "department": "Computer Science", 
        "year": "1st Year",
        "division": "A",
        "teacher_email": "sarah.connor@greenwood.com"
    }
    
    # Note: The backend checks 'teacher_email' in body which we added to frontend
    try:
        res = requests.post(f"{BASE_URL}/api/attendance/create_session", json=valid_payload)
        if res.status_code == 200:
             print("✅ Valid subject creation successful")
        else:
             print(f"❌ Valid subject creation failed: {res.status_code} {res.text}")
    except Exception as e:
        print(f"❌ Connection error: {e}")

    # 2. Test with invalid subject
    # Sarah Connor does NOT teach Mathematics
    invalid_payload = valid_payload.copy()
    invalid_payload["subject"] = "Mathematics"
    
    try:
        res = requests.post(f"{BASE_URL}/api/attendance/create_session", json=invalid_payload)
        if res.status_code == 403:
             print("✅ Invalid subject blocked successfully (Got 403)")
        else:
             print(f"❌ Invalid subject NOT blocked: {res.status_code} {res.text}")
    except Exception as e:
        print(f"❌ Connection error: {e}")

if __name__ == "__main__":
    try:
        test_get_timetable()
        test_teacher_restriction()
    except Exception as e:
        print(f"Test failed: {e}")
