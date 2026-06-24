from flask import Blueprint, request, jsonify, current_app
import time

academics_bp = Blueprint("academics", __name__)

@academics_bp.route('/api/student/notes', methods=['GET'])
def get_student_notes():
    department = request.args.get('department')
    year = request.args.get('year')
    subject = request.args.get('subject') # Optional filter
    
    query = {}
    if department: query['department'] = department
    if year: query['year'] = year
    if subject: query['subject'] = subject
    
    # If no filters, return nothing or all (let's require at least dept)
    if not department:
         return jsonify({"success": True, "notes": []}) # Return empty if no context
         
    db = current_app.config.get("DB")
    notes = list(db.notes.find(query).sort('created_at', -1))
    
    for n in notes:
        n['_id'] = str(n['_id'])
        
    return jsonify({"success": True, "notes": notes})

@academics_bp.route('/api/student/timetable', methods=['GET'])
def get_timetable():
    department = request.args.get('department')
    year = request.args.get('year')  # Keep for backwards compatibility but don't use in query
    division = request.args.get('division')
    
    if not department:
         return jsonify({"success": False, "error": "Department required"}), 400
         
    db = current_app.config.get("DB")
    
    # Query by department and division only (year field is inconsistent - it's academic year in students but not in timetables)
    query = {'department': department}
    if division:
        query['division'] = division
        
    timetable = db.timetables.find_one(query)
    
    if not timetable and division:
        # Fallback to department-only timetable if division-specific not found
        timetable = db.timetables.find_one({'department': department})
        
    if not timetable:
         return jsonify({"success": False, "message": "No timetable found"}), 404
         
    timetable['_id'] = str(timetable['_id'])
    return jsonify({"success": True, "timetable": timetable})

@academics_bp.route('/api/student/subjects', methods=['GET'])
def get_subjects():
    student_id = request.args.get('studentId')
    
    if not student_id:
        return jsonify({"success": False, "error": "Student ID required"}), 400
        
    db = current_app.config.get("DB")
    student = db.students.find_one({'studentId': student_id})
    
    if not student:
        return jsonify({"success": False, "error": "Student not found"}), 404
        
    enrolled = student.get('enrolled_subjects', [])
    
    school_id = student.get('schoolId')
    class_name = student.get('year') or student.get('className') # Handle field name variation
    division = student.get('division')
    
    current_app.logger.info(f"DEBUG_SUBJECTS: Student {student_id} -> School: {school_id}, Class: {class_name}, Div: {division}")
    
    if school_id and class_name and division:
        allocations = list(db.allocations.find({
            "schoolId": school_id,
            "className": class_name,
            "division": division
        }))
        
        current_app.logger.info(f"DEBUG_SUBJECTS: Found {len(allocations)} allocations: {[a.get('subject') for a in allocations]}")
        
        # Merge allocations into the response subject list
        # Format allocated subject to match 'enrolled_subjects' structure if possible
        for alloc in allocations:
            subject_name = alloc.get('subject')
            teacher_email = alloc.get('teacherEmail')
            
            # Check if this subject is already in enrolled list to avoid duplicates
            if not any(e.get('subject', '').strip() == (subject_name or '').strip() for e in enrolled):
                enrolled.append({
                    "subject": subject_name,
                    "teacher_email": teacher_email,
                    "type": "class_allocation" # Mark as allocation source
                })
    
    return jsonify({"success": True, "subjects": enrolled})
