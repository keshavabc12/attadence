
import sys
import logging

# Configure logging to print to stderr
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("StartupCheck")

print("🔍 Checking startup imports...")

try:
    print("Attempting to import student.updatedetails...")
    from student.updatedetails import student_update_bp
    print("✅ Success: student.updatedetails imported")
except ImportError as e:
    print(f"❌ ImportError in updatedetails: {e}")
except Exception as e:
    print(f"❌ Other Error in updatedetails: {type(e).__name__}: {e}")

try:
    print("Attempting to import deepface...")
    from deepface import DeepFace
    print("✅ Success: deepface imported")
except Exception as e:
    print(f"❌ Error importing deepface: {e}")

try:
    print("Attempting to import cv2...")
    import cv2
    print("✅ Success: cv2 imported")
except Exception as e:
    print(f"❌ Error importing cv2: {e}")

print("Startup check completed.")
