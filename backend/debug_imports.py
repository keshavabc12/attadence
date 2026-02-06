
import sys
import os

print("Debugging imports...")
try:
    from student import updatedetails
    print("✅ Successfully imported student.updatedetails")
except Exception as e:
    print(f"❌ Failed to import student.updatedetails: {e}")
    import traceback
    traceback.print_exc()

print("Debugging complete.")
