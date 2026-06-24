from flask import Blueprint, request, jsonify, current_app
from datetime import datetime
import time

attendance_bp = Blueprint("attendance", __name__)

# ------------------------- GET ATTENDANCE -------------------------
@attendance_bp.route('/api/attendance/filters', methods=['GET'])
def get_filter_options():
    try:
        db = current_app.config.get("DB")
        students_col = db.students
        
        departments = students_col.distinct("department")
        years = students_col.distinct("year")
        divisions = students_col.distinct("division")
        subjects = students_col.distinct("enrolled_subjects.subject")
        
        # Sort them for better UX
        departments.sort()
        years.sort()
        divisions.sort()
        subjects.sort()
        
        return jsonify({
            "success": True,
            "departments": departments,
            "years": years,
            "divisions": divisions,
            "subjects": subjects
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@attendance_bp.route('/api/attendance', methods=['GET'])
def get_attendance():
    db = current_app.config.get("DB")
    attendance_col = db.attendance_records
    students_col = db.students

    date = request.args.get('date')
    department = request.args.get('department')
    year = request.args.get('year')
    division = request.args.get('division')
    subject = request.args.get('subject')
    student_id = request.args.get('student_id')

    try:
        # Check if this is a "Student History" request (student_id provided, no specific date)
        if student_id and not date:
            history_list = []

            # --- Resolve all possible IDs for this student ---
            # Attendance records may use MongoDB _id OR studentId field (e.g. STU20260001).
            # Collect all IDs and search with all of them.
            all_student_ids = {student_id}
            try:
                from bson import ObjectId
                # Find by studentId field (e.g. STU20260001)
                s_by_sid = students_col.find_one({"studentId": student_id}, {"_id": 1, "studentId": 1})
                if s_by_sid:
                    all_student_ids.add(str(s_by_sid["_id"]))
                    if s_by_sid.get("studentId"):
                        all_student_ids.add(s_by_sid["studentId"])
                # Find by MongoDB _id
                if len(str(student_id)) == 24:
                    s_by_oid = students_col.find_one({"_id": ObjectId(student_id)}, {"_id": 1, "studentId": 1})
                    if s_by_oid:
                        all_student_ids.add(str(s_by_oid["_id"]))
                        if s_by_oid.get("studentId"):
                            all_student_ids.add(s_by_oid["studentId"])
            except Exception:
                pass

            all_ids_list = list(all_student_ids)

            # Query using $in to match any resolved ID
            query_flat_sid = {"student_id": {"$in": all_ids_list}}
            query_flat_SID = {"studentId": {"$in": all_ids_list}}
            query_nested = {"students.student_id": {"$in": all_ids_list}}

            if subject:
                query_flat_sid["subject"] = subject
                query_flat_SID["subject"] = subject
                query_nested["subject"] = subject

            def normalize_record(doc, student_id):
                """Normalize a flat attendance record to a consistent format"""
                raw_status = doc.get("status", "present")
                # Normalize status: Present/Late -> present, Absent -> absent
                if isinstance(raw_status, str):
                    sl = raw_status.lower()
                    if sl in ("present", "late"):
                        status = "present"
                    else:
                        status = "absent"
                else:
                    status = "present"

                # Handle course vs subject vs department
                subject_val = doc.get("subject") or doc.get("course") or "General"
                dept_val = doc.get("department") or doc.get("course") or "N/A"

                return {
                    "studentId": doc.get("studentId") or doc.get("student_id") or student_id,
                    "studentName": doc.get("studentName") or doc.get("student_name") or "Student",
                    "date": doc.get("date", ""),
                    "subject": subject_val,
                    "department": dept_val,
                    "year": doc.get("year", "N/A"),
                    "division": doc.get("division", "N/A"),
                    "status": status,
                    "markedAt": doc.get("time") or doc.get("markedAt") or ""
                }

            seen_ids = set()

            # Fetch records with student_id field
            for doc in attendance_col.find(query_flat_sid):
                key = str(doc["_id"])
                if key not in seen_ids:
                    seen_ids.add(key)
                    history_list.append(normalize_record(doc, student_id))

            # Fetch records with studentId field (camelCase)
            for doc in attendance_col.find(query_flat_SID):
                key = str(doc["_id"])
                if key not in seen_ids:
                    seen_ids.add(key)
                    history_list.append(normalize_record(doc, student_id))

            # Fetch nested session records
            for doc in attendance_col.find(query_nested):
                key = str(doc["_id"])
                if key in seen_ids:
                    continue
                student_record = next(
                    (s for s in doc.get("students", []) if str(s.get("student_id")) in all_student_ids),
                    None
                )
                if student_record:
                    seen_ids.add(key)
                    marked_at = student_record.get("marked_at")
                    if marked_at:
                        try:
                            marked_at = marked_at.isoformat() if hasattr(marked_at, 'isoformat') else str(marked_at)
                        except:
                            marked_at = str(marked_at)
                    history_list.append({
                        "studentId": student_id,
                        "studentName": student_record.get("student_name") or student_record.get("studentName", "Student"),
                        "date": doc.get("date", ""),
                        "subject": doc.get("subject") or doc.get("course") or "General",
                        "department": doc.get("department") or doc.get("course") or "N/A",
                        "year": doc.get("year", "N/A"),
                        "division": doc.get("division", "N/A"),
                        "status": "present" if student_record.get("present") else "absent",
                        "markedAt": marked_at or ""
                    })

            # Sort by date descending
            history_list.sort(key=lambda x: f"{x.get('date','')} {x.get('markedAt','')}", reverse=True)
            
            total = len(history_list)
            present_count = sum(1 for x in history_list if x['status'] == "present")
            absent_count = total - present_count

            return jsonify({
                "success": True,
                "attendance": history_list,
                "stats": {
                    "totalClasses": total,
                    "present": present_count,
                    "absent": absent_count,
                    "attendanceRate": round(present_count / total * 100, 1) if total > 0 else 0
                }
            })

        # --- Original Single Session Logic (Teacher View) ---
        query = {}
        if date: query["date"] = date
        if department: query["department"] = department
        if year: query["year"] = year
        if division: query["division"] = division
        if subject: query["subject"] = subject

        attendance_doc = attendance_col.find_one(query)

        # Build roster from students collection for given class filters
        roster_filter = {}
        if department: roster_filter["department"] = department
        if year: roster_filter["year"] = year
        if division: roster_filter["division"] = division

        roster = list(students_col.find(roster_filter)) if roster_filter else []

        # Map session students by id for quick lookup
        session_map = {}
        if attendance_doc:
            for s in attendance_doc.get("students", []):
                sid = s.get("student_id")
                if sid:
                    session_map[str(sid)] = s

        attendance_list = []
        seen_students = set()

        # Merge roster and session students: show present and absent
        for student in roster:
            sid = student.get("studentId") or student.get("student_id")
            if not sid or sid in seen_students:
                continue
            seen_students.add(sid)
            # Apply student_id filter if provided
            if student_id and sid != student_id:
                continue

            # Safe comparison for session map
            sess = None
            if sid:
                sess = session_map.get(str(sid))
                if not sess:
                    # Try looking up by ObjectId if sid is string or vice versa, just to be safe
                    # But since we built session_map with str(sid), we should be good if we cast here
                    pass
            if sess:
                present = bool(sess.get("present"))
                marked_at = sess.get("marked_at")
                # Ensure marked_at is JSON-serializable (string)
                if marked_at is not None:
                    try:
                        # If it's a datetime from Mongo, convert to ISO
                        marked_at = marked_at.isoformat()
                    except Exception:
                        # Fallback to str()
                        marked_at = str(marked_at)
            else:
                present = False
                marked_at = None

                attendance_list.append({
                    "studentId": str(sid) if sid is not None else "",
                    "studentName": student.get("studentName") or student.get("student_name"),
                    "date": str(attendance_doc.get("date")) if attendance_doc else str(date),
                    "subject": str(attendance_doc.get("subject")) if attendance_doc else str(subject),
                    "department": str(attendance_doc.get("department")) if attendance_doc else str(department),
                    "year": str(attendance_doc.get("year")) if attendance_doc else str(year),
                    "division": str(attendance_doc.get("division")) if attendance_doc else str(division),
                    "status": "present" if present else "absent",
                    "markedAt": marked_at
                })

        # Also include any session-only students not in roster (fallback)
        if attendance_doc:
            for s in attendance_doc.get("students", []):
                sid = s.get("student_id")
                if sid in seen_students:
                    continue
                if student_id and sid != student_id:
                    continue
                seen_students.add(sid)
                # Convert any datetime in s.get('marked_at') to string
                marked = s.get("marked_at")
                if marked is not None:
                    try:
                        marked = marked.isoformat()
                    except Exception:
                        marked = str(marked)

                attendance_list.append({
                    "studentId": str(sid) if sid is not None else "",
                    "studentName": s.get("student_name"),
                    "date": str(attendance_doc.get("date")),
                    "subject": str(attendance_doc.get("subject")),
                    "department": str(attendance_doc.get("department")),
                    "year": str(attendance_doc.get("year")),
                    "division": str(attendance_doc.get("division")),
                    "status": "present" if s.get("present") else "absent",
                    "markedAt": marked
                })

        # Stats computed against roster size
        student_filter = roster_filter
        total_students = students_col.count_documents(student_filter) if student_filter else 0
        present_count = sum(1 for r in attendance_list if r.get("status") == "present")
        absent_count = max(total_students - present_count, 0)
        attendance_rate = round((present_count / total_students * 100) if total_students > 0 else 0, 1)

        return jsonify({
            "success": True,
            "attendance": attendance_list,
            "stats": {
                "totalStudents": total_students,
                "presentToday": present_count,
                "absentToday": absent_count,
                "attendanceRate": attendance_rate
            }
        })

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


# ------------------------- EXPORT TO EXCEL -------------------------
@attendance_bp.route('/api/attendance/export', methods=['GET'])
def export_attendance():
    db = current_app.config.get("DB")
    attendance_col = db.attendance_records
    students_col = db.students

    date = request.args.get('date')
    department = request.args.get('department')
    year = request.args.get('year')
    division = request.args.get('division')
    subject = request.args.get('subject')

    try:
        # Get attendance doc
        query = {}
        if date: query["date"] = date
        if department: query["department"] = department
        if year: query["year"] = year
        if division: query["division"] = division
        if subject: query["subject"] = subject

        attendance_doc = attendance_col.find_one(query)
        present_students = set()

        if attendance_doc:
            for student in attendance_doc.get("students", []):
                present_students.add(student.get("student_id"))

        # Get all students in that class
        student_filter = {}
        if department: student_filter["department"] = department
        if year: student_filter["year"] = year
        if division: student_filter["division"] = division

        students = list(students_col.find(student_filter))
        export_data = []

        for student in students:
            sid = student.get("studentId") or student.get("student_id")
            name = student.get("studentName") or student.get("student_name")
            status = "present" if sid in present_students else "absent"
            export_data.append({
                "studentId": str(sid) if sid is not None else "",
                "name": name,
                "subject": str(subject) if subject else "N/A",
                "date": str(date) if date else "N/A",
                "status": status
            })

        return jsonify({"success": True, "data": export_data})

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500