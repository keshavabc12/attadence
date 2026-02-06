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

password = "password123"
hashed_pw = bcrypt.generate_password_hash(password).decode('utf-8')

print("Updating student records with default password...")
result = db.students.update_many(
    {"password": {"$exists": False}},
    {"$set": {"password": hashed_pw}}
)

print(f"✅ Updated {result.modified_count} student records with password '{password}'")
