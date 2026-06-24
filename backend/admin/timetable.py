from flask import Blueprint, request, jsonify, current_app
import time

timetable_bp = Blueprint("timetable_admin", __name__)

@timetable_bp.route('/api/admin/create-timetable', methods=['POST'])
def create_timetable():
    data = request.get_json()
    department = data.get('className') or data.get('department') # Frontend might send className
    year = data.get('year') or "2024" # Default to current year if not sent
    division = data.get('division') # Optional
    schedule = data.get('schedule') # Dict of Day -> List of Periods
    
    if not all([department, schedule]):
        return jsonify({"success": False, "error": "Class (department) and Schedule required"}), 400
        
    db = current_app.config.get("DB")
    
    query = {'department': department}
    if division:
        query['division'] = division
    else:
        query['division'] = {"$in": [None, ""]} # Match general class timetable if division not specified? 
        # Actually better to just save it as None.
        
    # Update logic: If division is provided, unique by dept+div. If not, unique by dept only?
    # Let's use strict query based on what is provided.
    query = {'department': department}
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

@timetable_bp.route('/api/admin/timetables', methods=['GET'])
def get_timetables():
    try:
        db = current_app.config.get("DB")
        # Return summary of timetables
        timetables = list(db.timetables.find({}, {"department": 1, "year": 1, "division": 1, "_id": 1}))
        for t in timetables:
            t['_id'] = str(t['_id'])
        return jsonify({"success": True, "timetables": timetables})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@timetable_bp.route('/api/admin/timetable', methods=['GET'])
def get_timetable_detail():
    try:
        db = current_app.config.get("DB")
        department = request.args.get('department')
        division = request.args.get('division')
        
        query = {}
        if department: query['department'] = department
        if division: query['division'] = division
        
        timetable = db.timetables.find_one(query)
        if timetable:
            timetable['_id'] = str(timetable['_id'])
            return jsonify({"success": True, "timetable": timetable})
        return jsonify({"success": False, "error": "Not found"}), 404
        
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

