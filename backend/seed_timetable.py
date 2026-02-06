import os
import time
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
DB_NAME = os.getenv("DATABASE_NAME", "facerecognition")
client = MongoClient(MONGO_URI)
db = client[DB_NAME]

def seed_timetable():
    print("📅 Seeding Timetable Data...")

    # Clear existing timetables
    db.timetables.delete_many({})

    # Timetable for Computer Science, 1st Year, Division A
    # Teachers from seed_expanded_data:
    # Sarah Connor: History, Civics (School 1)
    # Bob Ross: Art, Design (School 2)
    # Walter White: Chemistry (School 2)
    
    # We will assume some generic teachers for CS for the demo
    
    timetables = [
        {
            "department": "Computer Science",
            "year": "1st Year",
            "division": "A",
            "school_id": "SCH001", # Assuming generic logic
            "schedule": {
                "Monday": [
                    {"period": 1, "subject": "Mathematics", "teacher": "Mr. Smith", "time": "09:00 - 10:00"},
                    {"period": 2, "subject": "C Programming", "teacher": "Mrs. Johnson", "time": "10:00 - 11:00"},
                    {"period": 3, "subject": "Physics", "teacher": "Dr. Brown", "time": "11:15 - 12:15"},
                ],
                "Tuesday": [
                    {"period": 1, "subject": "Physics", "teacher": "Dr. Brown", "time": "09:00 - 10:00"},
                    {"period": 2, "subject": "Mathematics", "teacher": "Mr. Smith", "time": "10:00 - 11:00"},
                    {"period": 3, "subject": "Digital Logic", "teacher": "Ms. Davis", "time": "11:15 - 12:15"},
                ],
                "Wednesday": [
                    {"period": 1, "subject": "C Programming", "teacher": "Mrs. Johnson", "time": "09:00 - 10:00"},
                    {"period": 2, "subject": "Web Tech", "teacher": "Mr. Wilson", "time": "10:00 - 11:00"},
                    {"period": 3, "subject": "Mathematics", "teacher": "Mr. Smith", "time": "11:15 - 12:15"},
                ],
                "Thursday": [
                    {"period": 1, "subject": "Digital Logic", "teacher": "Ms. Davis", "time": "09:00 - 10:00"},
                    {"period": 2, "subject": "Physics", "teacher": "Dr. Brown", "time": "10:00 - 11:00"},
                    {"period": 3, "subject": "C Lab", "teacher": "Mrs. Johnson", "time": "11:15 - 12:15"},
                ],
                "Friday": [
                    {"period": 1, "subject": "Web Tech", "teacher": "Mr. Wilson", "time": "09:00 - 10:00"},
                    {"period": 2, "subject": "History", "teacher": "Sarah Connor", "time": "10:00 - 11:00"}, # Matching existing teacher
                    {"period": 3, "subject": "Civics", "teacher": "Sarah Connor", "time": "11:15 - 12:15"},
                ]
            },
            "created_at": time.time()
        }
    ]

    for tt in timetables:
        db.timetables.insert_one(tt)
        print(f"✅ Added Timetable for {tt['department']} - {tt['year']}")

    print("🎉 Timetable Seeding Completed!")

if __name__ == "__main__":
    seed_timetable()
