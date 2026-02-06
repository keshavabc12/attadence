
from flask import Flask, current_app
from app import app
import sys

def check_students():
    with app.app_context():
        db = current_app.config.get("DB")
        students = list(db.students.find({}))
        print(f"Total students: {len(students)}")
        issues = []
        for s in students:
            if "studentId" not in s:
                issues.append(f"Missing studentId: Name={s.get('studentName', 'Unknown')}, ID={s.get('_id')}")
            elif not s["studentId"]:
                 issues.append(f"Empty studentId: Name={s.get('studentName', 'Unknown')}, ID={s.get('_id')}")
        
        if issues:
            print("Found issues:")
            for i in issues:
                print(i)
        else:
            print("All students have valid studentId.")

if __name__ == "__main__":
    check_students()
