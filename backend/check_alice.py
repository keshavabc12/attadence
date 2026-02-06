from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()
MONGO_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
DB_NAME = os.getenv("DATABASE_NAME", "facerecognition")

client = MongoClient(MONGO_URI)
db = client[DB_NAME]

email = "alice@student.com"
student = db.students.find_one({"email": email})

if student:
    print(f"✅ Found student: {student.get('email')}")
    if "password" in student:
        print("✅ Password field exists")
        # Print first few chars of hash to verify it's hashed
        print(f"Password Hash Preview: {student['password'][:10]}...")
    else:
        print("❌ Password field MISSING")
else:
    print(f"❌ Student {email} NOT FOUND")
