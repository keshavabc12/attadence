import os
from dotenv import load_dotenv
from pymongo import MongoClient
import sys

# Load env vars
load_dotenv()
uri = os.getenv("MONGODB_URI")

if not uri:
    print("Error: MONGODB_URI not found in .env")
    sys.exit(1)

# Mask password for display
safe_uri = uri.split('@')[-1] if '@' in uri else "UNKNOWN"
print(f"Testing connection to: ...@{safe_uri}")

try:
    client = MongoClient(uri)
    # The ismaster command is cheap and effectively tests connectivity
    client.admin.command('ismaster')
    print("SUCCESS: Connected to MongoDB Atlas!")
except Exception as e:
    print(f"FAILURE: Could not connect. Error: {e}")
    sys.exit(1)
