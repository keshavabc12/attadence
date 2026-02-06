from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
DB_NAME = os.getenv("DATABASE_NAME", "facerecognition")

client = MongoClient(MONGO_URI)
db = client[DB_NAME]

print(f"Connecting to DB: {DB_NAME}")
user = db.auth_admins.find_one({"email": "admin@vidyasetu.com"})

if user:
    print("✅ Admin User Found:")
    print(f"ID: {user['_id']}")
    print(f"Email: {user['email']}")
    print(f"UserType: {user.get('userType')}")
else:
    print("❌ Admin User NOT Found")

print("\nAll Collections:", db.list_collection_names())
