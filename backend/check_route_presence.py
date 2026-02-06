
try:
    with open("routes.log", "r", encoding="utf-16") as f:
        content = f.read()
except:
    try:
        with open("routes.log", "r", encoding="utf-8") as f:
            content = f.read()
    except:
        content = ""

if "/api/students" in content:
    print("YES: /api/students found in routes.log")
else:
    print("NO: /api/students NOT found in routes.log")
    # print content sample
    print(f"Content sample: {content[:200]}")
