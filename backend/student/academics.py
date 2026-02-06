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
    year = request.args.get('year')
    division = request.args.get('division')
    
    if not all([department, year]):
         return jsonify({"success": False, "error": "Department and Year required"}), 400
         
    db = current_app.config.get("DB")
    
    # Try specific division first, then general year
    query = {'department': department, 'year': year}
    if division:
        query['division'] = division
        
    timetable = db.timetables.find_one(query)
    
    if not timetable and division:
        # Fallback to year-level timetable if division not found
        del query['division']
        timetable = db.timetables.find_one(query)
        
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
    
    return jsonify({"success": True, "subjects": enrolled})
