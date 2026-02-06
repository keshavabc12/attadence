
import logging
import time
from datetime import datetime
from app import app, db, attendance_collection
from bson import ObjectId

# Setup
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("AttendanceVerifier")

def test_attendance_storage():
    print("\n🧪 -- Testing Attendance Storage --")
    
    with app.app_context():
        # 1. Create a logical session
        session_doc = {
            "date": "2024-01-01",
            "subject": "TestSubject",
            "created_at": datetime.now(),
            "finalized": False,
            "verification_test": True  # Tag to easily identify/delete later if needed
        }
        
        print(f"📝 Inserting test session into collection: {attendance_collection.name}")
        result = attendance_collection.insert_one(session_doc)
        session_id = result.inserted_id
        print(f"✅ Inserted Session ID: {session_id}")
        
        # 2. Verify it exists in the main DB
        print(f"🔍 Searching for session in DB: {db.name}")
        found_doc = db.attendance_records.find_one({"_id": session_id})
        
        if found_doc:
            print("✅ SUCCESS: Record found in the expected database/collection!")
            print(f"    Document ID: {found_doc['_id']}")
            print(f"    Database: {db.name}")
        else:
            print("❌ FAILURE: Record NOT found in the expected database!")
            
            # Check the old/wrong DB just in case
            try:
                from pymongo import MongoClient
                client = MongoClient(app.config["MONGO_URI"]) # Assuming MONGO_URI is in config or env
                old_db = client["facerecognition_db"]
                old_found = old_db.attendance_records.find_one({"_id": session_id})
                if old_found:
                     print("⚠️  found it in 'facerecognition_db' - The fix did not work or config is stale.")
            except Exception as e:
                print(f"Could not check old DB: {e}")

        # Cleanup
        attendance_collection.delete_one({"_id": session_id})
        print("🧹 Cleanup: Test session deleted.")

if __name__ == "__main__":
    test_attendance_storage()
