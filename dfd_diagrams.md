# Data Flow Diagrams (DFD)

The conceptual flow of the Face Recognition Attendance System can be visualized using Data Flow Diagrams.

## Level 0 DFD (Context Diagram)

The Level 0 DFD shows the entire system as a single process interacting with external entities (Users).

```mermaid
graph TD
    Admin[Admin] -->|Manage Users, Classes, Timetables| System(Face Recognition Attendance System)
    Teacher[Teacher] -->|Capture Video Frame, Mark Attendance| System
    Student[Student] -->|View Attendance, Timetable| System
    System -->|Dashboard Updates| Admin
    System -->|Live Status, Recognized Names| Teacher
    System -->|Attendance Log, Profile| Student
```

## Level 1 DFD (Detailed Process Flow)

The Level 1 DFD breaks down the main system into specific sub-processes mapping to the core architecture (Frontend, Backend, AI Engine, Database).

```mermaid
graph TD
    subgraph Users
        T[Teacher]
        S[Student]
        A[Admin]
    end

    subgraph Authentication
        T --> |Login Credentials| Auth(Auth/JWT Service)
        S --> |Login Credentials| Auth
        A --> |Login Credentials| Auth
    end

    subgraph Operations
        Auth -.->|Token| Mng(Admin Management)
        A --> Mng
        Mng -->|Store/Update Records| DB[(MongoDB)]

        Auth -.->|Token| Class(Class Session)
        T --> Class
        Class -->|Live Video Stream| Cam(Webcam Component)
        Cam -->|Frames| AI_Det(MTCNN Face Detection)
        AI_Det -->|Aligned Faces| AI_Rec(FaceNet Embedding)
        AI_Rec -->|128-d Vector| Match(Matching Engine)
        Match <-->|Fetch Stored Vectors| DB
        Match -->|Mark Present| DB
    end

    subgraph Data Views
        DB -->|Query Attendances| V_Student(Student Dashboard)
        DB -->|Query Attendances| V_Teacher(Teacher Dashboard)
        Matched[Marked Students] -.-> V_Teacher
        S --> V_Student
    end
```

### Breakdown of AI Processing Stream (DFD Sub-process)
1. **Input:** Video Frame from UI Canvas.
2. **Process 1:** *MTCNN* detects bounding boxes and aligns landmarks (eyes, nose, mouth).
3. **Process 2:** *FaceNet512* converts the cropped face into a 128-dimensional embedding.
4. **Data Store:** *MongoDB* retrieves the registered embedding vectors.
5. **Process 3:** System computes Cosine similarity between live vector and registered vectors.
6. **Output:** The identity matched with highest confidence updates the student record to "Present".
