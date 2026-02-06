
import os
import urllib.parse

# User provided: Keshava@123
# The '@' must be encoded to '%40' in the connection string
username = "keshava"
password = urllib.parse.quote_plus("Keshava@123")
content = f"MONGODB_URI=mongodb+srv://{username}:{password}@cluster0.lhjpgx6.mongodb.net/?appName=Cluster0"
file_path = os.path.join("d:\\face\\backend", ".env")

try:
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(content)
    print(f"SUCCESS: .env file updated. Password encoded as: {password}")
except Exception as e:
    print(f"FAILURE: {e}")
