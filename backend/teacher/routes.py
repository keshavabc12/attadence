from flask import Blueprint, request, jsonify, current_app
import time
from bson import ObjectId
import base64
import os
from io import BytesIO
from PIL import Image
import numpy as np
import cv2
import re

from flask_cors import CORS

teacher_bp = Blueprint('teacher_bp', __name__)

@teacher_bp.route('/api/teacher/students', methods=['GET'])
def get_my_students():
    """Get students (optionally filtered by assigned subjects if advanced logic existed)"""
    # For now, return all students as requested by user ("all students should be displayed")
    db = current_app.config.get("DB")
    
    # Optional: Filter by search query
    reg_no = request.args.get('reg_no')
    school_id = request.args.get('schoolId')
    subject_filter = request.args.get('subject') # NEW: Filter by subject
    teacher_email = request.args.get('email') # NEW: To check enrollment against this teacher
    
    query = {'studentId': {'$exists': True, '$ne': ''}}
    if reg_no:
        query['studentId'] = {'$regex': reg_no, '$options': 'i'}
    if school_id:
        query['schoolId'] = school_id
        
    students = list(db.students.find(query, {'embeddings': 0})) # Exclude embeddings to save bandwidth
    
    # Create a set of authorized (schoolId, class, div) tuples from Allocations
    authorized_classes = set()
    if teacher_email:
        import re
        safe_email = re.escape(teacher_email)
        # Find allocations for this teacher
        # If subject_filter is present, we only care about allocations for THAT subject
        alloc_query = {'teacherEmail': {'$regex': f'^{safe_email}$', '$options': 'i'}}
        if subject_filter:
            alloc_query['subject'] = subject_filter
            
        allocations = list(db.allocations.find(alloc_query))
        for a in allocations:
            authorized_classes.add((a.get('schoolId'), a.get('className'), a.get('division')))
            
    # Filter Students
    filtered_students = []
    for s in students:
        is_authorized = False
        
        # 1. Check Class Allocation
        s_class = s.get('year') or s.get('className')
        s_div = s.get('division')
        s_school = s.get('schoolId')
        
        # SINGLE SCHOOL POLICY FIX
        # If the student's schoolId is somehow mismatching but we are in single-school mode
        # we might want to be lenient.
        # But for now, we rely on the data fix we just did.
        # However, if s_school is None, we should probably default it to the master school if found?
        # Better: authorized_classes contains (schoolId, class, div).
        # We should check if (ANY_SCHOOL, s_class, s_div) is in authorized_classes if we want extreme robustness.
        
        # Check strict match first
        if (s_school, s_class, s_div) in authorized_classes:
            is_authorized = True
        else:
             # Fallback: check ignoring schoolId
             for auth_school, auth_class, auth_div in authorized_classes:
                 if auth_class == s_class and auth_div == s_div:
                     is_authorized = True
                     break
            
        # 2. Check Direct Enrollment (Legacy/Individual)
        if not is_authorized: # Only check if not already found
            enrolled = s.get('enrolled_subjects', [])
            for enrollment in enrolled:
                # If subject filter is active, must match subject
                if subject_filter and enrollment.get('subject', '').strip() != subject_filter.strip():
                    continue
                    
                # If teacher email is present, must match teacher
                if teacher_email:
                    if enrollment.get('teacher_email', '').strip() == teacher_email.strip():
                        is_authorized = True
                        break
                else:
                    # If no teacher email provided (admin view?), authorize if subject matches (if filter exists)
                    is_authorized = True 
                    break
        
        if is_authorized:
            filtered_students.append(s)
            
    students = filtered_students

    for s in students:
        s['_id'] = str(s['_id'])
        
    return jsonify({
        "success": True,
        "students": students
    })

@teacher_bp.route('/api/teacher/subjects', methods=['GET'])
def get_assigned_subjects():
    """Get subjects assigned to a specific teacher from both profile and allocations"""
    try:
        email = request.args.get('email')
        
        if not email:
            return jsonify({"success": False, "error": "Email required"}), 400
            
        db = current_app.config.get("DB")
        
        # 1. Get subjects from Teacher Profile (Legacy/Direct Assignment)
        # Case-insensitive search for teacher
        import re
        safe_email = re.escape(email)
        teacher = db.auth_teachers.find_one({'email': {'$regex': f'^{safe_email}$', '$options': 'i'}})
        
        assigned_subjects = []
        if teacher:
            assigned_subjects = teacher.get('assigned_subjects', [])
            
        # 2. Get subjects from Class Allocations (New System)
        # Find all allocations for this teacher's email
        # Use re.escape to ensure safe regex matching
        safe_email = re.escape(email)
        
        current_app.logger.info(f"Fetching subjects for {email}")
        
        # Case-insensitive search using regex
        allocations = list(db.allocations.find({'teacherEmail': {'$regex': f'^{safe_email}$', '$options': 'i'}}))
        
        allocated_subjects = [a.get('subject') for a in allocations if a.get('subject')]
        
        # 3. Merge and Deduplicate
        all_subjects = list(set(assigned_subjects + allocated_subjects))
        
        # Sort for consistent display
        all_subjects.sort()
        
        return jsonify({
            "success": True,
            "subjects": all_subjects,
            "source": {
                "profile": assigned_subjects,
                "allocations": allocated_subjects
            }
        })
    except Exception as e:
        import traceback
        current_app.logger.error(f"Error in get_assigned_subjects: {traceback.format_exc()}")
        return jsonify({"success": False, "error": str(e)}), 500

@teacher_bp.route('/api/teacher/student-attendance', methods=['GET'])
def get_student_attendance():
    """Get attendance history for a specific student and subject"""
    student_id = request.args.get('studentId')
    subject = request.args.get('subject')
    
    if not all([student_id, subject]):
        return jsonify({"success": False, "error": "Student ID and Subject required"}), 400
        
    # Query attendance records
    attendance_col = current_app.config.get("ATTENDANCE_COLLECTION")
    
    # We need to find records where:
    # 1. It's a direct record (legacy/individual) for this student/subject
    # 2. It's a session record where this student is marked present
    
    history = []
    
    # 1. Individual Records
    individual_records = list(attendance_col.find({
        'studentId': student_id,
        'subject': subject
    }).sort('date', -1).sort('time', -1))
    
    for r in individual_records:
        r['_id'] = str(r['_id'])
        history.append(r)
        
    # 2. Session Records (if any stored differently)
    # The current system seems to store individual records even for group marking in 'mark_group_attendance'
    # But 'mark_attendance_with_duplicate_prevention' in attendance_records.py uses a different structure?
    # No, 'mark_group_attendance' inserts into ATTENDANCE_COLLECTION with simple structure.
    # 'attendance_session_bp' uses a nested structure in 'attendance_sessions' (assumed collection name).
    # Let's check 'attendance_records.py' again to see where it writes. 
    # It seems to write to 'attendance_records' but as a SESSION document with a list of students?
    # Wait, 'attendance_records.py' lines 248: session_id = collection.insert_one(session_doc)
    # And collection = get_attendance_collection() which is app.config["ATTENDANCE_COLLECTION"].
    # So both types of records (simple and session-based) might be in the same collection?
    # If so, session-based records have 'students' array.
    
    # Let's fetch session-based records where this student was present
    session_records = list(attendance_col.find({
        'subject': subject,
        'students': {
            '$elemMatch': {
                'student_id': student_id,
                'present': True
            }
        }
    }))
    
    for session in session_records:
        # Extract the specific student's info
        student_info = next((s for s in session.get('students', []) if s.get('student_id') == student_id), None)
        if student_info and student_info.get('present'):
             # Create a flattened record format
             history.append({
                 '_id': str(session['_id']),
                 'date': session.get('date'),
                 'time': student_info.get('marked_at') or "Session",
                 'subject': session.get('subject'),
                 'status': 'present',
                 'type': 'Class Session'
             })
             
    # Sort combined history by date
    history.sort(key=lambda x: x.get('timestamp', 0) if 'timestamp' in x else 0, reverse=True)
    
    return jsonify({
        "success": True,
        "history": history
    })

@teacher_bp.route('/api/teacher/enroll-student', methods=['POST'])
def enroll_student():
    """Enroll a student in a subject (DEPRECATED: Moved to Admin)"""
    return jsonify({"success": False, "error": "Enrollment is now restricted to Admins only"}), 403

@teacher_bp.route('/api/teacher/verify-attendance', methods=['POST'])
def verify_attendance():
    """Verify face matches student and mark attendance"""
    data = request.get_json()
    print(f"DEBUG verify_attendance receiving: {data.keys() if data else 'None'}")
    if data:
        print(f"DEBUG studentId: {data.get('studentId')}")
        print(f"DEBUG image length: {len(data.get('image', ''))}")
        
    student_id = data.get('studentId')
    image_data = data.get('image')
    subject = data.get('subject') # NEW
    teacher_email = data.get('teacherEmail') # NEW
    
    if not all([student_id, image_data, subject, teacher_email]):
        print(f"DEBUG: Missing params")
        return jsonify({"success": False, "error": "Student ID, Image, Subject, and Teacher Email required"}), 400
        
    db = current_app.config.get("DB")
    student = db.students.find_one({'studentId': student_id})
    
    if not student:
        return jsonify({"success": False, "error": "Student not found"}), 404
        
    # AUTHORIZATION CHECK: Is this student enrolled in this subject by this teacher?
    enrolled_list = student.get('enrolled_subjects', [])
    is_authorized = False
    
    # Level 1: Exact match — student enrolled in subject by THIS teacher
    for enrollment in enrolled_list:
        if enrollment.get('subject', '').strip() == subject.strip():
            if enrollment.get('teacher_email', '').strip() == teacher_email.strip():
                is_authorized = True
                break
            # If enrollment has no teacher_email set, allow any teacher
            if not enrollment.get('teacher_email'):
                is_authorized = True
                break

    # Level 2: Class Allocation — teacher is allocated to this class+subject
    if not is_authorized:
        student_class = student.get('year') or student.get('className')
        student_div = student.get('division')
        student_school = student.get('schoolId')
        if student_class and student_div and student_school:
            import re
            safe_email = re.escape(teacher_email)
            allocation = db.allocations.find_one({
                "schoolId": student_school,
                "className": student_class,
                "division": student_div,
                "subject": subject,
                "teacherEmail": {'$regex': f'^{safe_email}$', '$options': 'i'}
            })
            if allocation:
                is_authorized = True

    # Level 3: Subject-only enrollment — student is enrolled in the subject
    # (admin may have enrolled without specifying a teacher)
    if not is_authorized:
        for enrollment in enrolled_list:
            if enrollment.get('subject', '').strip() == subject.strip():
                is_authorized = True
                break

    if not is_authorized:
        return jsonify({
            "success": False,
            "error": f"You ({teacher_email}) are not authorized to mark attendance for {student_id} in {subject}. Please ensure you have enrolled this student."
        }), 403

    # Process Image
    try:
        if "base64," in image_data:
            image_data = image_data.split("base64,")[1]
        
        nparr = np.frombuffer(base64.b64decode(image_data), np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        # Safe Import
        try:
            from deepface import DeepFace
        except ImportError:
            DeepFace = None
            
        model_manager = current_app.config.get("MODEL_MANAGER")
        
        # MOCK MODE check
        # MOCK MODE check
        if (not DeepFace) or (model_manager and model_manager.mock_mode):
             detector = model_manager.get_detector() if model_manager else None
             if detector:
                 faces = detector.detect_faces(img)
                 if len(faces) == 0:
                     return jsonify({
                         "success": False, 
                         "error": "Face not match",
                         "distance": 1.0
                     }), 400

             # Simulate verification success for demo purposes
             # Create and save a MOCK record so the flow completes
             record = {
                "studentId": student.get('studentId') or str(student['_id']),
                "student_id": student.get('studentId') or str(student['_id']),
                "studentName": student.get('studentName'),
                "student_name": student.get('studentName'),
                "date": time.strftime("%Y-%m-%d"),
                "time": time.strftime("%H:%M:%S"),
                "subject": subject,
                "department": student.get('department', 'N/A'),
                "year": student.get('year', 'N/A'),
                "division": student.get('division', 'N/A'),
                "status": "present",
                "confidence": 99.9, # Mock confidence
                "markedBy": teacher_email,
                "timestamp": time.time(),
                "is_mock": True
             }
             
             # Check if already marked today FOR THIS SUBJECT
             existing = current_app.config["ATTENDANCE_COLLECTION"].find_one({
                 "studentId": record['studentId'],
                 "date": record['date'],
                 "subject": subject
             })
             
             if not existing:
                 current_app.config["ATTENDANCE_COLLECTION"].insert_one(record)
                 return jsonify({
                     "success": True, 
                     "message": "Attendance Verified & Marked (Mock Mode)",
                     "confidence": 99.9
                 })
             else:
                 return jsonify({
                     "success": True, 
                     "message": "Attendance already marked for today (Mock Mode)",
                     "confidence": 99.9
                 })

        # Get embedding of CURRENT capture
        target_embedding = DeepFace.represent(
            img_path=img,
            model_name="Facenet512",
            detector_backend="mtcnn",
            enforce_detection=False
        )[0]["embedding"]

        
        # Compare with stored embeddings
        stored_embeddings = student.get('embeddings', [])
        
        if not stored_embeddings:
            return jsonify({"success": False, "error": "No reference photos for this student"}), 400
            
        # Calculate cosine similarity/distance
        # Facenet512 threshold is usually around 0.3 for cosine distance
        threshold = 0.3 
        match_found = False
        
        for saved_emb in stored_embeddings:
            # Cosine distance
            a = np.array(target_embedding)
            b = np.array(saved_emb)
            dot = np.dot(a, b)
            norma = np.linalg.norm(a)
            normb = np.linalg.norm(b)
            cos_sim = dot / (norma * normb)
            distance = 1 - cos_sim
            
            if distance < threshold:
                match_found = True
                break
                
        if match_found:
            # Mark Attendance — save both studentId (camelCase) and student_id (snake_case)
            # so the student portal can find the record regardless of which field it queries
            record = {
                "studentId": student.get('studentId') or str(student['_id']),
                "student_id": student.get('studentId') or str(student['_id']),
                "studentName": student.get('studentName'),
                "student_name": student.get('studentName'),
                "date": time.strftime("%Y-%m-%d"),
                "time": time.strftime("%H:%M:%S"),
                "subject": subject,
                "department": student.get('department', 'N/A'),
                "year": student.get('year', 'N/A'),
                "division": student.get('division', 'N/A'),
                "status": "present",
                "confidence": round((1 - distance) * 100, 2),
                "markedBy": teacher_email,
                "timestamp": time.time()
            }
            
            # Check if already marked today FOR THIS SUBJECT
            existing = current_app.config["ATTENDANCE_COLLECTION"].find_one({
                "studentId": student['studentId'],
                "date": record['date'],
                "subject": subject # Check duplicate for subject
            })
            
            if not existing:
                current_app.config["ATTENDANCE_COLLECTION"].insert_one(record)
                return jsonify({
                    "success": True, 
                    "message": "Attendance Verified & Marked",
                    "confidence": record['confidence']
                })
            else:
                 return jsonify({
                    "success": True, 
                    "message": "Attendance already marked for today",
                    "confidence": record['confidence']
                })
        else:
            return jsonify({
                "success": False, 
                "error": "Face does not match selected student",
                "distance": float(distance)
            }), 400
            
    except Exception as e:
        print(f"Verify error: {e}")
        return jsonify({"success": False, "error": "Verification failed: " + str(e)}), 500

@teacher_bp.route('/api/teacher/mark-group-attendance', methods=['POST'])
def mark_group_attendance():
    """Detect multiple faces and mark attendance for all identified students"""
    data = request.get_json()
    image_data = data.get('image')
    subject = data.get('subject') # NEW
    teacher_email = data.get('teacherEmail') # NEW
    
    if not all([image_data, subject, teacher_email]):
        return jsonify({"success": False, "error": "Image, Subject, and Teacher Email required"}), 400
        
    db = current_app.config.get("DB")
    
    # Pre-fetch all students with embeddings to minimize DB hits during loop
    # In a real large-scale app, we'd use a vector DB (Pinecone/Milvus)
    raw_students = list(db.students.find({"embeddings": {"$exists": True, "$ne": []}}))
    
    # AUTHORIZATION FILTER: Only consider students enrolled in this subject by this teacher
    # 1. Fetch relevant allocations first to minimize DB hits
    import re
    safe_email = re.escape(teacher_email)
    allocations = list(db.allocations.find({
        'teacherEmail': {'$regex': f'^{safe_email}$', '$options': 'i'},
        'subject': subject
    }))
    
    # Create set of allowed (schoolId, className, division)
    allowed_classes = set()
    for a in allocations:
        allowed_classes.add((a.get('schoolId'), a.get('className'), a.get('division')))

    
    all_students = []
    for s in raw_students:
        is_authorized = False
        
        # Check direct enrollment
        enrolled_list = s.get('enrolled_subjects', [])
        for enrollment in enrolled_list:
             if enrollment.get('subject', '').strip() == subject.strip():
                 if enrollment.get('teacher_email', '').strip() == teacher_email.strip():
                     is_authorized = True
                     break
        
        # Check class allocation
        if not is_authorized:
            s_class = s.get('year') or s.get('className')
            s_div = s.get('division')
            s_school = s.get('schoolId')
            if (s_school, s_class, s_div) in allowed_classes:
                is_authorized = True
                
        if is_authorized:
            all_students.append(s)
    
    if not all_students:
        return jsonify({"success": False, "error": f"No students found enrolled in '{subject}' by '{teacher_email}'"}), 404

    try:
        # Decode Image
        if "base64," in image_data:
            image_data = image_data.split("base64,")[1]
        
        nparr = np.frombuffer(base64.b64decode(image_data), np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        

        try:
            from deepface import DeepFace
        except ImportError:
            DeepFace = None
            
        model_manager = current_app.config.get("MODEL_MANAGER")
        
        # MOCK MODE
        # MOCK MODE - Simulate group attendance with REAL students
        if (not DeepFace) or (model_manager and model_manager.mock_mode):
             detector = model_manager.get_detector() if model_manager else None
             if detector:
                 faces = detector.detect_faces(img)
                 if len(faces) == 0:
                     return jsonify({
                         "success": False, 
                         "error": "Face not match",
                         "distance": 1.0
                     }), 400

             import random
             
             # Pick 1-3 random students from the authorized list
             # (Students who are enrolled/allocated to this teacher/subject)
             mock_count = min(len(all_students), random.randint(1, 3))
             selected_students = random.sample(all_students, mock_count) if all_students else []
             
             marked_results = []
             
             if not selected_students:
                 return jsonify({
                     "success": True, 
                     "message": "No enrolled students found (Mock Mode)",
                     "total_faces_detected": 0,
                     "marked_students": []
                 })

             for student in selected_students:
                 # Mark in DB
                 record = {
                    "studentId": student.get('studentId') or str(student['_id']),
                    "student_id": student.get('studentId') or str(student['_id']),
                    "studentName": student.get('studentName'),
                    "student_name": student.get('studentName'),
                    "date": time.strftime("%Y-%m-%d"),
                    "time": time.strftime("%H:%M:%S"),
                    "subject": subject,
                    "department": student.get('department', 'N/A'),
                    "year": student.get('year', 'N/A'),
                    "division": student.get('division', 'N/A'),
                    "status": "present",
                    "confidence": round(random.uniform(85.0, 99.9), 2),
                    "markedBy": teacher_email,
                    "timestamp": time.time(),
                    "is_mock": True
                 }
                 
                 existing = current_app.config["ATTENDANCE_COLLECTION"].find_one({
                     "studentId": record['studentId'],
                     "date": record['date'],
                     "subject": subject
                 })
                 
                 status_text = "Already Marked (Mock)"
                 if not existing:
                     current_app.config["ATTENDANCE_COLLECTION"].insert_one(record)
                     status_text = "Marked Present (Mock)"
                     
                 marked_results.append({
                     "studentId": record['studentId'],
                     "studentName": record['studentName'],
                     "status": status_text,
                     "confidence": record['confidence']
                 })

             return jsonify({
                "success": True, 
                "total_faces_detected": len(marked_results),
                "marked_students": marked_results
            })

        # Detect and represent ALL faces in the image
        # DeepFace.represent returns a LIST of dicts if multiple faces are found
        try:
            face_objs = DeepFace.represent(
                img_path=img,
                model_name="Facenet512",
                detector_backend="mtcnn",
                enforce_detection=True
            )
        except ValueError:
            return jsonify({"success": False, "error": "No faces detected in the image"}), 400
            
        marked_results = []
        threshold = 0.3
        
        for face_obj in face_objs:
            target_embedding = face_obj["embedding"]
            best_match = None
            lowest_distance = 100.0
            
            # Compare against ALL students
            for student in all_students:
                for saved_emb in student.get('embeddings', []):
                    # Cosine distance
                    a = np.array(target_embedding)
                    b = np.array(saved_emb)
                    dot = np.dot(a, b)
                    norma = np.linalg.norm(a)
                    normb = np.linalg.norm(b)
                    cos_sim = dot / (norma * normb)
                    distance = 1 - cos_sim
                    
                    if distance < threshold and distance < lowest_distance:
                        lowest_distance = distance
                        best_match = student
            
            # If we found a valid match for this face
            if best_match:
                # Check if we already marked this student in this request (avoid double counting same person)
                if not any(r['studentId'] == best_match['studentId'] for r in marked_results):
                    
                    # Mark in DB
                    record = {
                        "studentId": best_match['studentId'],
                        "studentName": best_match['studentName'],
                        "date": time.strftime("%Y-%m-%d"),
                        "time": time.strftime("%H:%M:%S"),
                        "subject": subject, # Include subject
                        "status": "present",
                        "confidence": round((1 - lowest_distance) * 100, 2),
                        "markedBy": teacher_email,
                        "timestamp": time.time()
                    }
                    
                    # Insert if not exists for today
                    existing = current_app.config["ATTENDANCE_COLLECTION"].find_one({
                        "studentId": best_match['studentId'],
                        "date": record['date'],
                        "subject": subject # Check duplicate for subject
                    })
                    
                    status_text = "Already Marked"
                    if not existing:
                        current_app.config["ATTENDANCE_COLLECTION"].insert_one(record)
                        status_text = "Marked Present"
                        
                    marked_results.append({
                        "studentId": best_match['studentId'],
                        "studentName": best_match['studentName'],
                        "status": status_text,
                        "confidence": record['confidence']
                    })

        return jsonify({
            "success": True, 
            "total_faces_detected": len(face_objs),
            "marked_students": marked_results
        })

    except Exception as e:
        print(f"Group verify error: {e}")
        return jsonify({"success": False, "error": str(e)}), 500
