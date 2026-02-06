import os
import time
from pymongo import MongoClient
from flask import Flask
from flask_bcrypt import Bcrypt
from dotenv import load_dotenv
import numpy as np

# Load environment variables
load_dotenv()

# Setup Flask and Bcrypt
app = Flask(__name__)
bcrypt = Bcrypt(app)

# MongoDB Connection
MONGO_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
DB_NAME = os.getenv("DATABASE_NAME", "facerecognition")
client = MongoClient(MONGO_URI)
db = client[DB_NAME]

def seed_data():
    print("🌱 Starting Data Seeding...")

    # 1. Create School
    school_code = "SCH001"
    school = db.schools.find_one({"code": school_code})
    
    if not school:
        print(f"Creating School with code {school_code}...")
        school_doc = {
            "name": "Greenwood High School",
            "address": "123 Education Lane, Knowledge City",
            "code": school_code,
            "created_at": time.time()
        }
        result = db.schools.insert_one(school_doc)
        school_id = str(result.inserted_id)
        print(f"✅ School created: {school_id}")
    else:
        school_id = str(school['_id'])
        print(f"ℹ️ School already exists: {school_id}")

    # 2. Create Teacher
    teacher_email = "teacher@greenwood.com"
    teacher = db.auth_teachers.find_one({"email": teacher_email})
    
    if not teacher:
        print(f"Creating Teacher {teacher_email}...")
        password = "password123"
        hashed_pw = bcrypt.generate_password_hash(password).decode('utf-8')
        
        teacher_doc = {
            "username": "John Doe",
            "email": teacher_email,
            "password": hashed_pw,
            "userType": "teacher",
            "employeeId": "EMP001",
            "department": "Science",
            "schoolId": school_id,
            "role": "teacher",
            "assigned_subjects": ["Physics", "Mathematics"],
            "created_at": time.time(),
            "status": "active"
        }
        result = db.auth_teachers.insert_one(teacher_doc)
        print(f"✅ Teacher created: {result.inserted_id}")
    else:
        print(f"ℹ️ Teacher already exists: {teacher_email}")

    # 3. Create Student
    student_id = "STU001"
    student = db.students.find_one({"studentId": student_id})
    
    if not student:
        print(f"Creating Student {student_id}...")
        
        # Generate dummy embeddings (512-d vector for Facenet512)
        # In a real scenario, these would come from actual images
        dummy_embedding = np.random.rand(512).tolist()
        
        student_doc = {
            "studentId": student_id,
            "studentName": "Alice Smith",
            "department": "Science",
            "year": "2024",
            "division": "A",
            "semester": "1",
            "schoolId": school_id,
            "enrolled_subjects": [
                {"subject": "Physics", "enrolled_at": time.time()},
                {"subject": "Mathematics", "enrolled_at": time.time()}
            ],
            "email": "alice@student.com",
            "password": hashed_pw, # Added password
            "phoneNumber": "1234567890",
            "status": "active",
            "embeddings": [dummy_embedding], # List of embeddings
            "face_registered": True,
            "created_at": time.time(),
            "updated_at": time.time()
        }
        result = db.students.insert_one(student_doc)
        print(f"✅ Student created: {result.inserted_id}")
    else:
        print(f"ℹ️ Student already exists: {student_id}")

    print("\n🎉 Data Seeding Completed!")

if __name__ == "__main__":
    seed_data()
