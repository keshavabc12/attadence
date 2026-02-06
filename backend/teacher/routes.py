from flask import Blueprint, request, jsonify, current_app
import time
from bson import ObjectId
import base64
import numpy as np
import cv2

from flask_cors import CORS

teacher_bp = Blueprint("teacher", __name__)
CORS(teacher_bp) # Enable CORS for this blueprint
CORS(teacher_bp) # Enable CORS for teacher blueprint



@teacher_bp.route('/api/teacher/students', methods=['GET'])
def get_my_students():
    """Get students (optionally filtered by assigned subjects if advanced logic existed)"""
    # For now, return all students as requested by user ("all students should be displayed")
    db = current_app.config.get("DB")
    
    # Optional: Filter by search query
    reg_no = request.args.get('reg_no')
    school_id = request.args.get('schoolId')
    
    query = {'studentId': {'$exists': True, '$ne': ''}}
    if reg_no:
        query['studentId'] = {'$regex': reg_no, '$options': 'i'}
    if school_id:
        query['schoolId'] = school_id
        
    students = list(db.students.find(query, {'embeddings': 0})) # Exclude embeddings to save bandwidth
    for s in students:
        s['_id'] = str(s['_id'])
        
    return jsonify({
        "success": True,
        "students": students
    })

@teacher_bp.route('/api/teacher/enroll-student', methods=['POST'])
def enroll_student():
    """Enroll a student in a subject"""
    data = request.get_json()
    student_id = data.get('studentId')
    subject_name = data.get('subjectName')
    teacher_email = data.get('teacherEmail')
    
    if not all([student_id, subject_name]):
        return jsonify({"success": False, "error": "Student ID and Subject Name required"}), 400
        
    db = current_app.config.get("DB")
    student = db.students.find_one({'studentId': student_id})
    
    if not student:
        return jsonify({"success": False, "error": "Student not found"}), 404
        
    # Check if already enrolled in this subject (in enrolled_subjects list)
    enrolled_list = student.get('enrolled_subjects', [])
    if any(s.get('subject') == subject_name for s in enrolled_list):
        return jsonify({"success": True, "message": "Student already enrolled in this subject"})

    # Prepare enrollment object
    enrollment = {
        "subject": subject_name,
        "enrolled_at": time.time(),
        "teacher_email": teacher_email or "Teacher"
    }

    # Add to enrolled_subjects
    result = db.students.update_one(
        {'studentId': student_id},
        {'$push': {'enrolled_subjects': enrollment}}
    )
    
    if result.modified_count > 0:
        return jsonify({"success": True, "message": f"Student enrolled in {subject_name}"})
    else:
        return jsonify({"success": False, "error": "Failed to update enrollment"})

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
    
    if not all([student_id, image_data]):
        print(f"DEBUG: Missing studentId ({student_id}) or image ({len(image_data) if image_data else 0})")
        return jsonify({"success": False, "error": "Student ID and properties required"}), 400
        
    db = current_app.config.get("DB")
    student = db.students.find_one({'studentId': student_id})
    
    if not student:
        return jsonify({"success": False, "error": "Student not found"}), 404
        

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
        if (not DeepFace) or (model_manager and model_manager.mock_mode):
             # Simulate verification success for demo purposes
             # In a real app, you might return an error or specific mock behavior
             return jsonify({
                    "success": True, 
                    "message": "Attendance Verified & Marked (Mock Mode)",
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
            # Mark Attendance
            record = {
                "studentId": student['studentId'],
                "studentName": student['studentName'],
                "date": time.strftime("%Y-%m-%d"),
                "time": time.strftime("%H:%M:%S"),
                "status": "present",
                "confidence": round((1 - distance) * 100, 2),
                "markedBy": "teacher_verification",
                "timestamp": time.time()
            }
            
            # Check if already marked today
            existing = current_app.config["ATTENDANCE_COLLECTION"].find_one({
                "studentId": student['studentId'],
                "date": record['date']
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
    
    if not image_data:
        return jsonify({"success": False, "error": "Image required"}), 400
        
    db = current_app.config.get("DB")
    
    # Pre-fetch all students with embeddings to minimize DB hits during loop
    # In a real large-scale app, we'd use a vector DB (Pinecone/Milvus)
    all_students = list(db.students.find({"embeddings": {"$exists": True, "$ne": []}}))
    
    if not all_students:
        return jsonify({"success": False, "error": "No students with registered faces found in DB"}), 404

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
        if (not DeepFace) or (model_manager and model_manager.mock_mode):
             # Return valid dummy data for group attendance demo
             return jsonify({
                "success": True, 
                "total_faces_detected": 1,
                "marked_students": [
                    {
                        "studentId": "STU20250001",
                        "studentName": "Mock Student",
                        "status": "Marked Present (Mock)",
                        "confidence": 95.5
                    }
                ]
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
                        "status": "present",
                        "confidence": round((1 - lowest_distance) * 100, 2),
                        "markedBy": "group_camera",
                        "timestamp": time.time()
                    }
                    
                    # Insert if not exists for today
                    existing = current_app.config["ATTENDANCE_COLLECTION"].find_one({
                        "studentId": best_match['studentId'],
                        "date": record['date']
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
