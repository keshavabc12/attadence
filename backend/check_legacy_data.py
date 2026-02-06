
import os
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

def check_old_db_data():
    uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
    client = MongoClient(uri)
    
    # The accidental DB name
    old_db_name = "facerecognition_db"
    
    print(f"🕵️‍♀️ Checking for data in accidental DB: '{old_db_name}'...")
    
    if old_db_name not in client.list_database_names():
        print("✅ Good news! The accidental database does not exist.")
        return

    old_db = client[old_db_name]
    col_name = "attendance_records"
    
    count = old_db[col_name].count_documents({})
    
    if count > 0:
        print(f"⚠️  FOUND {count} records in '{old_db_name}.{col_name}'!")
        print("   These records are NOT visible in the main application anymore.")
        print("   Run a migration if you want to move them to 'facerecognition'.")
    else:
        print(f"✅ The database '{old_db_name}' exists but '{col_name}' is empty.")

if __name__ == "__main__":
    check_old_db_data()
