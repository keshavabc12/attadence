from flask import Flask
from flask_bcrypt import Bcrypt
from pymongo import MongoClient
import time
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
bcrypt = Bcrypt(app)

# MongoDB Connection
MONGO_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
DB_NAME = os.getenv("DATABASE_NAME", "facerecognition")
client = MongoClient(MONGO_URI)
db = client[DB_NAME]

def seed_super_admin():
    print("Seeding Super Admin...")
    
    email = "admin@vidyasetu.com"
    password = "admin123" # Simple default
    hashed_pw = bcrypt.generate_password_hash(password).decode('utf-8')
    
    admin_doc = {
        "username": "Super Admin",
        "email": email,
        "password": hashed_pw,
        "userType": "admin",
        "role": "super_admin",
        "schoolId": None, # Global
        "created_at": time.time(),
        "status": "active"
    }
    
    # Upsert to avoid duplicates
    db.auth_admins.update_one(
        {"email": email},
        {"$set": admin_doc},
        upsert=True
    )
    
    print(f"Super Admin created/updated.")
    print(f"Email: {email}")
    print(f"Password: {password}")

if __name__ == "__main__":
    seed_super_admin()
