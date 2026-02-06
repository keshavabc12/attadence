from pymongo import MongoClient
import os
from dotenv import load_dotenv
from flask import Flask
from flask_bcrypt import Bcrypt

load_dotenv()
MONGO_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
DB_NAME = os.getenv("DATABASE_NAME", "facerecognition")

app = Flask(__name__)
bcrypt = Bcrypt(app)

client = MongoClient(MONGO_URI)
db = client[DB_NAME]

email = "alice@student.com"
password = "password123"
hashed_pw = bcrypt.generate_password_hash(password).decode('utf-8')

print(f"Resetting password for {email}...")
result = db.students.update_one(
    {"email": email},
    {"$set": {"password": hashed_pw}}
)

if result.modified_count > 0:
    print(f"✅ Success: Updated password for {email}")
else:
    print(f"⚠️ Warning: No changes made (user not found or password same)")
