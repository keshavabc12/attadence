from flask import Blueprint, request, jsonify, current_app
import time
from bson import ObjectId

notes_bp = Blueprint("notes", __name__)

@notes_bp.route('/api/teacher/upload-note', methods=['POST'])
def upload_note():
    data = request.get_json()
    title = data.get('title')
    subject = data.get('subject')
    content = data.get('content') # Could be text or URL
    teacher_email = data.get('teacherEmail')
    department = data.get('department')
    year = data.get('year') # Target audience
    
    if not all([title, subject, content, teacher_email]):
        return jsonify({"success": False, "error": "Title, Subject, Content and Teacher Email are required"}), 400
        
    db = current_app.config.get("DB")
    
    note_doc = {
        "title": title,
        "subject": subject,
        "content": content,
        "teacher_email": teacher_email,
        "department": department,
        "year": year,
        "created_at": time.time(),
        "date_str": time.strftime("%Y-%m-%d")
    }
    
    result = db.notes.insert_one(note_doc)
    
    return jsonify({
        "success": True, 
        "message": "Note uploaded successfully",
        "noteId": str(result.inserted_id)
    })

@notes_bp.route('/api/teacher/notes', methods=['GET'])
def get_teacher_notes():
    teacher_email = request.args.get('email')
    
    if not teacher_email:
        return jsonify({"success": False, "error": "Teacher email required"}), 400
        
    db = current_app.config.get("DB")
    notes = list(db.notes.find({'teacher_email': teacher_email}).sort('created_at', -1))
    
    for n in notes:
        n['_id'] = str(n['_id'])
        
    return jsonify({"success": True, "notes": notes})
