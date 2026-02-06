
import sys
import os

# Ensure we can import app
sys.path.append(os.getcwd())

from flask import Flask
try:
    from app import app, student_update_bp
    print(f"student_update_bp is: {student_update_bp}")
    
    print("Routes:")
    for rule in app.url_map.iter_rules():
        print(f"{rule} -> {rule.endpoint}")
        
except Exception as e:
    print(f"Error inspecting app: {e}")
