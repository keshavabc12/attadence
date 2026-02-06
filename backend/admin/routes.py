from flask import Blueprint, request, jsonify, current_app
from flask_bcrypt import Bcrypt
import time
from bson import ObjectId
from flask_cors import CORS

admin_bp = Blueprint("admin", __name__)
CORS(admin_bp) # Enable CORS for this blueprint
bcrypt = Bcrypt() # Enable CORS for this blueprint
bcrypt = Bcrypt()

@admin_bp.route('/api/admin/create-school', methods=['POST'])
def create_school():
    """Create a new school"""
    data = request.get_json()
    name = data.get('name')
    address = data.get('address')
    code = data.get('code')
    
    if not all([name, address, code]):
        return jsonify({"success": False, "error": "Name, Address and Code are required"}), 400
        
    db = current_app.config.get("DB")
    
    if db.schools.find_one({'code': code}):
         return jsonify({"success": False, "error": "School code already exists"}), 400
         
    school_doc = {
        "name": name,
        "address": address,
        "code": code,
        "created_at": time.time()
    }
    
    result = db.schools.insert_one(school_doc)
    
    return jsonify({
        "success": True, 
        "message": "School created successfully",
        "schoolId": str(result.inserted_id)
    })

@admin_bp.route('/api/admin/schools', methods=['GET'])
def get_schools():
    """List all schools"""
    db = current_app.config.get("DB")
    schools = list(db.schools.find({}))
    for s in schools:
        s['_id'] = str(s['_id'])
    return jsonify({"success": True, "schools": schools})

@admin_bp.route('/api/admin/create-teacher', methods=['POST'])
def create_teacher():
    """Admin endpoint to create a new teacher"""
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    employee_id = data.get('employeeId')
    department = data.get('department')
    school_id = data.get('schoolId') # New field
    
    # Validation
    if not all([username, email, password, employee_id, department]):
        return jsonify({"success": False, "error": "All fields are required"}), 400
        
    db = current_app.config.get("DB")
    
    # Check if email exists in any collection
    if db.auth_teachers.find_one({'email': email}) or db.auth_users.find_one({'email': email}):
        return jsonify({"success": False, "error": "Email already registered"}), 400
        
    hashed_pw = bcrypt.generate_password_hash(password).decode('utf-8')
    
    teacher_doc = {
        "username": username,
        "email": email,
        "password": hashed_pw,
        "userType": "teacher",
        "employeeId": employee_id,
        "department": department,
        "schoolId": school_id, # Store school ID
        "role": "teacher",
        "assigned_subjects": [],
        "created_at": time.time(),
        "status": "active"
    }
    
    result = db.auth_teachers.insert_one(teacher_doc)
    
    return jsonify({
        "success": True,
        "message": "Teacher created successfully",
        "teacherId": str(result.inserted_id)
    })


@admin_bp.route('/api/admin/assign-subject', methods=['POST'])
def assign_subject():
    """Assign a subject to a teacher's profile"""
    data = request.get_json()
    teacher_email = data.get('teacherEmail')
    subject_name = data.get('subjectName')
    
    if not all([teacher_email, subject_name]):
        return jsonify({"success": False, "error": "Teacher email and Subject name required"}), 400
        
    db = current_app.config.get("DB")
    
    # Find teacher
    teacher = db.auth_teachers.find_one({'email': teacher_email})
    if not teacher:
        return jsonify({"success": False, "error": "Teacher not found"}), 404
        
    # Update teacher document
    # Using $addToSet to avoid duplicate subjects
    result = db.auth_teachers.update_one(
        {'email': teacher_email},
        {'$addToSet': {'assigned_subjects': subject_name}}
    )
    
    if result.modified_count > 0:
        return jsonify({"success": True, "message": f"Assigned '{subject_name}' to {teacher['username']}"})
    else:
        return jsonify({"success": True, "message": f"Subject '{subject_name}' was already assigned"})

@admin_bp.route('/api/admin/create-school-admin', methods=['POST'])
def create_school_admin():
    """Create a School Admin for a specific school"""
    data = request.get_json()
    username = data.get('username')
    email = data.get('email')
    password = data.get('password')
    school_id = data.get('schoolId')
    
    if not all([username, email, password, school_id]):
        return jsonify({"success": False, "error": "All fields including School ID are required"}), 400
        
    db = current_app.config.get("DB")
    
    # Check if email exists
    if db.auth_admins.find_one({'email': email}) or db.auth_teachers.find_one({'email': email}):
        return jsonify({"success": False, "error": "Email already registered"}), 400
        
    hashed_pw = bcrypt.generate_password_hash(password).decode('utf-8')
    
    admin_doc = {
        "username": username,
        "email": email,
        "password": hashed_pw,
        "userType": "admin",
        "role": "school_admin", # Distinguish from super_admin
        "schoolId": school_id,
        "created_at": time.time(),
        "status": "active"
    }
    
    result = db.auth_admins.insert_one(admin_doc)
    
    return jsonify({
        "success": True, 
        "message": "School Admin created successfully",
        "adminId": str(result.inserted_id)
    })

@admin_bp.route('/api/admin/enroll-student', methods=['POST'])
def enroll_student():
    """Enroll a student into a subject (School Admin function)"""
    data = request.get_json()
    student_id = data.get('studentId')
    subject_name = data.get('subjectName')
    # teacher_email = data.get('teacherEmail') # Optional, if we want to assign strictly to a teacher
    
    if not all([student_id, subject_name]):
        return jsonify({"success": False, "error": "Student ID and Subject Name required"}), 400
        
    db = current_app.config.get("DB")
    
    # Verify Student Exists
    student = db.students.find_one({'studentId': student_id})
    if not student:
        return jsonify({"success": False, "error": "Student not found"}), 404
        
    # Check if student belongs to the requester's school (if enforced)
    # in real app we check current_user.schoolId == student.schoolId
        
    enrollment = {
        "subject": subject_name,
        "enrolled_at": time.time()
    }
    
    # Check if already enrolled
    already_enrolled = False
    if "enrolled_subjects" in student:
        for sub in student['enrolled_subjects']:
            if sub['subject'] == subject_name:
                already_enrolled = True
                break
    
    if already_enrolled:
        return jsonify({"success": True, "message": "Student already enrolled in this subject"})
        
    result = db.students.update_one(
        {'studentId': student_id},
        {'$push': {'enrolled_subjects': enrollment}}
    )
    
    return jsonify({"success": True, "message": f"Student {student_id} enrolled in {subject_name}"})

@admin_bp.route('/api/admin/stats', methods=['GET'])
def get_admin_stats():
    """Get overview statistics for the admin dashboard"""
    db = current_app.config.get("DB")
    
    # Optional: Filter by school if school_admin
    school_id = request.args.get('schoolId')
    
    student_query = {}
    teacher_query = {}
    
    if school_id:
        student_query['schoolId'] = school_id
        teacher_query['schoolId'] = school_id
    
    total_students = db.students.count_documents(student_query)
    total_teachers = db.auth_teachers.count_documents(teacher_query)
    
    return jsonify({
        "success": True,
        "stats": {
            "students": total_students,
            "teachers": total_teachers
        }
    })

@admin_bp.route('/api/admin/teachers', methods=['GET'])
def get_all_teachers():
    """List all teachers for management"""
    db = current_app.config.get("DB")
    teachers = list(db.auth_teachers.find({}, {'password': 0}))
    
    for t in teachers:
        t['_id'] = str(t['_id'])
        
    return jsonify({
        "success": True,
        "teachers": teachers
    })
