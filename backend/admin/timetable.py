from flask import Blueprint, request, jsonify, current_app
import time

timetable_bp = Blueprint("timetable_admin", __name__)

@timetable_bp.route('/api/admin/create-timetable', methods=['POST'])
def create_timetable():
    data = request.get_json()
    department = data.get('department')
    year = data.get('year')
    division = data.get('division') # Optional
    schedule = data.get('schedule') # Dict of Day -> List of Periods
    
    if not all([department, year, schedule]):
        return jsonify({"success": False, "error": "Department, Year and Schedule required"}), 400
        
    db = current_app.config.get("DB")
    
    query = {'department': department, 'year': year}
    if division: query['division'] = division
    
    timetable_doc = {
        "department": department,
        "year": year,
        "division": division,
        "schedule": schedule,
        "updated_at": time.time()
    }
    
    # Upsert
    result = db.timetables.update_one(
        query,
        {'$set': timetable_doc},
        upsert=True
    )
    
    return jsonify({
        "success": True, 
        "message": "Timetable saved successfully"
    })
