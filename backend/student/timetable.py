from flask import Blueprint, request, jsonify, current_app
from bson import ObjectId

student_timetable_bp = Blueprint("student_timetable", __name__)

@student_timetable_bp.route("/api/student/timetable", methods=["GET"])
def get_timetable():
    """Get timetable for a specific department and year"""
    try:
        department = request.args.get("department")
        year = request.args.get("year")
        
        # Optional: Filter by division if needed
        division = request.args.get("division")

        if not department or not year:
            return jsonify({"success": False, "error": "Department and Year are required"}), 400

        db = current_app.config.get("DB")
        
        query = {
            "department": department,
            "year": year
        }
        if division:
            query["division"] = division

        # Find the most relevant timetable (if multiple, maybe pick one? or specific structure)
        # For now, find one
        timetable_doc = db.timetables.find_one(query)

        if not timetable_doc:
            return jsonify({"success": False, "error": "Timetable not found for this class"}), 404

        # Convert _id to string
        timetable_doc["_id"] = str(timetable_doc["_id"])

        return jsonify({
            "success": True,
            "timetable": timetable_doc
        })

    except Exception as e:
        print(f"Error fetching timetable: {e}")
        return jsonify({"success": False, "error": str(e)}), 500
