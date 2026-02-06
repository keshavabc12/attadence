
import os
from dotenv import load_dotenv
from flask import Flask

# Load env vars first to mimic app startup
load_dotenv()

# Set up text app to inspect config
from app import app, db, attendance_collection

def verify_db_config():
    print("🔍 -- Database Configuration Verification --")
    
    # Check Main DB Name
    env_db_name = os.getenv("DATABASE_NAME", "facerecognition")
    print(f"Expect Database Name: {env_db_name}")
    print(f"Actual Main DB Name: {db.name}")
    
    if db.name != env_db_name:
        print("❌ Main DB name mismatch!")
    else:
        print("✅ Main DB name matches environment.")

    # Check Attendance Collection DB
    print(f"Attendance Collection is bound to DB: {attendance_collection.database.name}")
    
    if attendance_collection.database.name == env_db_name:
        print("✅ Attendance collection is securely in the main database.")
    else:
        print(f"❌ Attendance collection is in the wrong database: {attendance_collection.database.name}")
        
    print("------------------------------------------")

if __name__ == "__main__":
    verify_db_config()
