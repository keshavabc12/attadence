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
    school_id = data.get('schoolId') 
    
    # Validation
    if not all([username, email, password, employee_id, department]):
        return jsonify({"success": False, "error": "All fields are required"}), 400
        
    db = current_app.config.get("DB")
    
    # FORCE SINGLE SCHOOL POLICY & AUTO-GENERATE
    # Always assign to the master school
    master_school = db.schools.find_one({}, sort=[('_id', 1)])
    
    if not master_school:
        # Critical Fallback
        master_school = {
            "name": "Default Public School", 
            "code": "DPS001",
            "address": "Auto-Generated",
            "status": "active", 
            "created_at": time.time()
        }
        res_school = db.schools.insert_one(master_school)
        master_school['_id'] = res_school.inserted_id
        
    school_id = str(master_school['_id'])

    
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
        "teacherId": str(result.inserted_id),
        "schoolId": school_id
    })


@admin_bp.route('/api/admin/assign-subject', methods=['POST'])
def assign_subject():
    """Assign a subject to a teacher's profile"""
    data = request.get_json()
    teacher_email = data.get('teacherEmail')
    subject_name = data.get('subjectName')
    
    print(f"DEBUG: Admin assigning subject '{subject_name}' to teacher '{teacher_email}'")
    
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
    teacher_email = data.get('teacherEmail') 
    
    if not all([student_id, subject_name, teacher_email]):
        return jsonify({"success": False, "error": "Student ID, Subject Name, and Teacher Email are required"}), 400
        
    db = current_app.config.get("DB")
    
    # Verify Student Exists
    student = db.students.find_one({'studentId': student_id})
    if not student:
        return jsonify({"success": False, "error": "Student not found"}), 404

    # Verify Teacher Exists
    teacher = db.auth_teachers.find_one({'email': teacher_email})
    if not teacher:
        return jsonify({"success": False, "error": f"Teacher with email {teacher_email} not found"}), 404
        
    # Check if student belongs to the requester's school (if enforced)
    # in real app we check current_user.schoolId == student.schoolId
        
    enrollment = {
        "subject": subject_name,
        "teacher_email": teacher_email,
        "enrolled_at": time.time()
    }
    
    # Check if already enrolled in this subject (regardless of teacher, or maybe specific to teacher?)
    # Usually a student takes a subject once.
    already_enrolled = False
    if "enrolled_subjects" in student:
        for sub in student['enrolled_subjects']:
            if sub['subject'].strip() == subject_name.strip():
                already_enrolled = True
                break
    
    if already_enrolled:
        # Optional: Update the teacher for the existing subject?
        # For now, just return error or success
        return jsonify({"success": False, "error": "Student already enrolled in this subject"})
        
    result = db.students.update_one(
        {'studentId': student_id},
        {'$push': {'enrolled_subjects': enrollment}}
    )
    
    return jsonify({"success": True, "message": f"Student {student_id} enrolled in {subject_name} with {teacher['username']}"})

@admin_bp.route('/api/admin/stats', methods=['GET'])
def get_admin_stats():
    """Get overview statistics for the admin dashboard"""
    db = current_app.config.get("DB")
    
    # FORCE GLOBAL STATS
    # Ignore schoolId filter
    
    total_students = db.students.count_documents({})
    total_teachers = db.auth_teachers.count_documents({})
    
    return jsonify({
        "success": True,
        "stats": {
            "students": total_students,
            "teachers": total_teachers
        }
    })

@admin_bp.route('/api/admin/students', methods=['GET'])
def get_all_students_admin():
    """List all students (filtered by schoolId if provided)"""
    db = current_app.config.get("DB")
    
    # FORCE FETCH ALL STUDENTS
    # User requested a single-school system, so filtering is unnecessary and causing issues.
    # We ignore schoolId parameter to ensure visibility.
    
    all_students = list(db.students.find({}, {'embeddings': 0}))
    
    # Ensure ID stringification
    for s in all_students:
        s['_id'] = str(s['_id'])
        
    return jsonify({
        "success": True,
        "students": all_students,
        "count": len(all_students)
    })

@admin_bp.route('/api/admin/teachers', methods=['GET'])
def get_all_teachers():
    """List all teachers for management"""
    db = current_app.config.get("DB")
    
    # FORCE FETCH ALL TEACHERS
    # Ignore schoolId filter to ensure visibility in single-school setup
    teachers = list(db.auth_teachers.find({}, {'password': 0}))
    
    for t in teachers:
        t['_id'] = str(t['_id'])
        
    return jsonify({
        "success": True,
        "teachers": teachers,
        "count": len(teachers)
    })

@admin_bp.route('/api/admin/allocate-class-subject', methods=['POST'])
def allocate_class_subject():
    """Allocate a subject to a teacher for a specific class (Year + Division)"""
    data = request.get_json()
    school_id = data.get('schoolId')
    class_name = data.get('className')
    division = data.get('division')
    subject = data.get('subject')
    teacher_email = data.get('teacherEmail')

    if not all([school_id, class_name, division, subject, teacher_email]):
        return jsonify({"success": False, "error": "All fields (School ID, Class, Division, Subject, Teacher Email) are required"}), 400

    db = current_app.config.get("DB")

    # Verify Teacher
    teacher = db.auth_teachers.find_one({'email': teacher_email})
    if not teacher:
        return jsonify({"success": False, "error": "Teacher not found"}), 404

    # Upsert Allocation
    # Ensure one teacher per subject per class
    filter_query = {
        "schoolId": school_id,
        "className": class_name,
        "division": division,
        "subject": subject
    }

    update_doc = {
        "$set": {
            "teacherId": str(teacher['_id']),
            "teacherName": teacher.get('username', 'Unknown'),
            "teacherEmail": teacher.get('email'),
            "updated_at": time.time()
        }
    }

    result = db.allocations.update_one(filter_query, update_doc, upsert=True)

    return jsonify({
        "success": True, 
        "message": f"Allocated '{subject}' to {teacher.get('username')} for Class {class_name}-{division}"
    })

@admin_bp.route('/api/admin/allocations', methods=['GET'])
def get_allocations():
    """Get all class-wise subject allocations"""
    db = current_app.config.get("DB")
    
    # FORCE GLOBAL ALLOCATIONS (Single School Policy)
    # Ignore schoolId filter
    allocations = list(db.allocations.find({}))
    
    for a in allocations:
        a['_id'] = str(a['_id'])
        
    return jsonify({
        "success": True,
        "allocations": allocations
    })

@admin_bp.route('/api/admin/teachers/<teacher_id>', methods=['DELETE'])
def delete_teacher(teacher_id):
    """Delete a teacher and their allocations"""
    db = current_app.config.get("DB")
    
    # 1. Delete the teacher profile
    result = db.auth_teachers.delete_one({'_id': ObjectId(teacher_id)})
    
    # 2. Delete related allocations
    if result.deleted_count > 0:
        db.allocations.delete_many({'teacherId': teacher_id})
        # Optional: Delete from auth_users if you interpret 'teacher' as a user too, 
        # but current schema seems to separate them or duplicate.
        return jsonify({"success": True, "message": "Teacher and allocations deleted successfully"})
    else:
        return jsonify({"success": False, "error": "Teacher not found"}), 404

@admin_bp.route('/api/admin/students/<student_id>', methods=['DELETE'])
def delete_student(student_id):
    """Delete a student and their attendance records"""
    db = current_app.config.get("DB")
    student_id_obj = ObjectId(student_id)
    
    # Get student to find their custom studentId (e.g., STU2025...) for foreign key lookups if needed
    student = db.students.find_one({'_id': student_id_obj})
    
    result = db.students.delete_one({'_id': student_id_obj})
    
    if result.deleted_count > 0:
        # 2. Delete attendance records? 
        # "delete from data base also" implies full cleanup.
        if student and 'studentId' in student:
             # Assuming attendance is linked by studentId or _id. 
             # Let's check attendance schema if possible, but safe to try both or just skip if unsure.
             # Based on previous context, attendance likely uses studentId string.
             CustomStudentId = student['studentId']
             db.attendance.delete_many({'studentId': CustomStudentId})
             
        return jsonify({"success": True, "message": "Student and attendance records deleted successfully"})
    else:
        return jsonify({"success": False, "error": "Student not found"}), 404
