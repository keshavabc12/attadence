from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()
MONGO_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
DB_NAME = os.getenv("DATABASE_NAME", "facerecognition")

client = MongoClient(MONGO_URI)
db = client[DB_NAME]

student = db.students.find_one()
if student:
    print("Found student:", student.get("email"))
    if "password" in student:
        print("✅ Password field exists")
    else:
        print("❌ Password field MISSING")
else:
    print("No students found")
