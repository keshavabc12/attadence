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

def seed_expanded_data():
    print("🌱 Starting Expanded Data Seeding...")

    # 1. Existing School (Greenwood)
    school_code_1 = "SCH001"
    school_1 = db.schools.find_one({"code": school_code_1})
    school_id_1 = None
    if school_1:
         school_id_1 = str(school_1['_id'])
         print(f"ℹ️ Found existing school: Greenwood High ({school_id_1})")
    else:
        print("⚠️ Greenwood High not found. Creating it...")
        school_doc = {
            "name": "Greenwood High School",
            "address": "123 Education Lane, Knowledge City",
            "code": school_code_1,
            "created_at": time.time()
        }
        result = db.schools.insert_one(school_doc)
        school_id_1 = str(result.inserted_id)
        print(f"✅ Created Greenwood High: {school_id_1}")

    # 2. New School (Sunrise Valley)
    school_code_2 = "SCH002"
    school_2 = db.schools.find_one({"code": school_code_2})
    school_id_2 = None
    
    if not school_2:
        print(f"Creating School with code {school_code_2}...")
        school_doc = {
            "name": "Sunrise Valley High",
            "address": "456 Innovation Dr, Tech Town",
            "code": school_code_2,
            "created_at": time.time()
        }
        result = db.schools.insert_one(school_doc)
        school_id_2 = str(result.inserted_id)
        print(f"✅ School created: {school_id_2}")
    else:
        school_id_2 = str(school_2['_id'])
        print(f"ℹ️ School already exists: Sunrise Valley High ({school_id_2})")

    # 3. Add Teachers
    password = "password123"
    hashed_pw = bcrypt.generate_password_hash(password).decode('utf-8')
    
    teachers_to_add = [
        {
            "email": "sarah.connor@greenwood.com",
            "name": "Sarah Connor",
            "school_id": school_id_1,
            "subjects": ["History", "Civics"],
            "dept": "Humanities"
        },
        {
            "email": "bob.ross@sunrise.com",
            "name": "Bob Ross",
            "school_id": school_id_2,
            "subjects": ["Art", "Design"],
            "dept": "Arts"
        },
        {
            "email": "walter.white@sunrise.com",
            "name": "Walter White",
            "school_id": school_id_2,
            "subjects": ["Chemistry"],
            "dept": "Science"
        }
    ]

    for t_data in teachers_to_add:
        teacher = db.auth_teachers.find_one({"email": t_data["email"]})
        if not teacher:
            teacher_doc = {
                "username": t_data["name"],
                "email": t_data["email"],
                "password": hashed_pw,
                "userType": "teacher",
                "employeeId": f"EMP{int(time.time()*1000)%10000}", # Simple Unique ID
                "department": t_data["dept"],
                "schoolId": t_data["school_id"],
                "role": "teacher",
                "assigned_subjects": t_data["subjects"],
                "created_at": time.time(),
                "status": "active"
            }
            db.auth_teachers.insert_one(teacher_doc)
            print(f"✅ Teacher created: {t_data['name']} ({t_data['email']})")
        else:
            print(f"ℹ️ Teacher already exists: {t_data['email']}")

    # 4. Add Students
    # Students for Greenwood (School 1)
    for i in range(1, 6):
        stu_id = f"STU00{i+1}" # Starting from STU002
        if not db.students.find_one({"studentId": stu_id}):
            dummy_embedding = np.random.rand(512).tolist()
            student_doc = {
                "studentId": stu_id,
                "studentName": f"Student {i} GW",
                "department": "Science",
                "year": "2024",
                "division": "A",
                "semester": "1",
                "schoolId": school_id_1,
                "enrolled_subjects": [{"subject": "Physics", "enrolled_at": time.time()}],
                "email": f"student{i}.gw@example.com",
                "password": hashed_pw,
                "phoneNumber": f"123456700{i}",
                "status": "active",
                "embeddings": [dummy_embedding], # List of embeddings
                "face_registered": True,
                "created_at": time.time(),
                "updated_at": time.time()
            }
            db.students.insert_one(student_doc)
            print(f"✅ Student created: {student_doc['studentName']}")
        else:
             print(f"ℹ️ Student already exists: {stu_id}")

    # Students for Sunrise (School 2)
    for i in range(1, 6):
        stu_id = f"STU10{i}" # Starting from STU101
        if not db.students.find_one({"studentId": stu_id}):
            dummy_embedding = np.random.rand(512).tolist()
            student_doc = {
                "studentId": stu_id,
                "studentName": f"Student {i} SV",
                "department": "Arts",
                "year": "2024",
                "division": "B",
                "semester": "1",
                "schoolId": school_id_2,
                "enrolled_subjects": [{"subject": "Art", "enrolled_at": time.time()}],
                "email": f"student{i}.sv@example.com",
                "password": hashed_pw,
                "phoneNumber": f"987654300{i}",
                "status": "active",
                "embeddings": [dummy_embedding], # List of embeddings
                "face_registered": True,
                "created_at": time.time(),
                "updated_at": time.time()
            }
            db.students.insert_one(student_doc)
            print(f"✅ Student created: {student_doc['studentName']}")
        else:
             print(f"ℹ️ Student already exists: {stu_id}")

    print("\n🎉 Expanded Data Seeding Completed!")

if __name__ == "__main__":
    seed_expanded_data()
