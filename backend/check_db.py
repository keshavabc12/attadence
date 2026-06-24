from pymongo import MongoClient

client = MongoClient("mongodb+srv://Kamlesh-21:Guru2004@attendencesystem.nlapsic.mongodb.net/Attendencesystem?retryWrites=true&w=majority")
db = client['facerecognition']
student = db.students.find_one({'studentId': {'$exists': True}})

if student:
    print(f"Name: {student.get('studentName')}")
    print(f"ID: {student.get('studentId')}")
    embeddings = student.get('embeddings', [])
    print(f"Number of embeddings: {len(embeddings)}")
    if len(embeddings) > 0:
        first = embeddings[0]
        print(f"Type of first embedding: {type(first)}")
        if isinstance(first, list):
            print(f"Length of first embedding: {len(first)}")
            print(f"First 5 elements: {first[:5]}")
else:
    print("No students found.")
