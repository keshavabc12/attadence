from pymongo import MongoClient
import sys

uri = "mongodb://localhost:27017/"
print(f"Testing connection to: {uri}")

try:
    client = MongoClient(uri, serverSelectionTimeoutMS=2000)
    client.admin.command('ismaster')
    print("SUCCESS: Connected to Local MongoDB!")
except Exception as e:
    print(f"FAILURE: Could not connect to Local MongoDB. Error: {e}")
    sys.exit(1)
