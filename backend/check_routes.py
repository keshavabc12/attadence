
from flask import Flask
from app import app

def check_routes():
    print("Map of routes:")
    for rule in app.url_map.iter_rules():
        if "students" in str(rule):
            print(f"{rule} -> {rule.endpoint}")

if __name__ == "__main__":
    check_routes()
