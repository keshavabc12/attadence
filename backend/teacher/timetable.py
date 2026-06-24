
from flask import Blueprint, request, jsonify, current_app

teacher_timetable_bp = Blueprint("teacher_timetable", __name__)

@teacher_timetable_bp.route("/api/teacher-timetable", methods=["GET"])
def get_teacher_timetable():
    """
    Get schedule where the logged-in teacher is assigned.
    We need to scan all timetables and filter periods by teacher name/email.
    """
    try:
        teacher_email = request.args.get("email")
        teacher_name = request.args.get("name") # Name might be used in timetable instead of email
        
        if not teacher_email and not teacher_name:
             return jsonify({"success": False, "error": "Teacher identifier required"}), 400

        db = current_app.config.get("DB")
        
        # We need to aggregate the schedule across all class timetables
        all_timetables = db.timetables.find({})
        
        my_schedule = {
            "Monday": [], "Tuesday": [], "Wednesday": [], 
            "Thursday": [], "Friday": [], "Saturday": []
        }
        
        for tt in all_timetables:
            dept = tt.get("department")
            div = tt.get("division", "")
            sched = tt.get("schedule", {})
            
            if not sched: continue

            for day, periods in sched.items():
                if day not in my_schedule: continue
                
                for period in periods:
                    # Check if this teacher is assigned
                    # period structure: {period: 1, subject: 'Math', teacher: 'John Doe'}
                    t_assigned = period.get("teacher", "")
                    
                    if not t_assigned: continue

                    # Fuzzy match or exact match
                    # Assuming teacher name is stored, or email. The frontend sends 'teacher' string.
                    match = False
                    if teacher_name and teacher_name.lower() in t_assigned.lower():
                        match = True
                    elif teacher_email and teacher_email.lower() in t_assigned.lower():
                        match = True
                        
                    if match:
                        my_schedule[day].append({
                            "period": period.get("period"),
                            "subject": period.get("subject"),
                            "class": f"{dept} {div}".strip(),
                            "time": period.get("time", "N/A")
                        })
                        
        # Sort periods
        for day in my_schedule:
            my_schedule[day].sort(key=lambda x: x["period"])

        return jsonify({
            "success": True,
            "schedule": my_schedule
        })

    except Exception as e:
        print(f"Error fetching teacher timetable: {e}")
        return jsonify({"success": False, "error": str(e)}), 500
