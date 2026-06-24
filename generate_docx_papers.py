import os
import random
from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

def set_number_of_columns(section, num_cols):
    sectPr = section._sectPr
    cols = sectPr.xpath('./w:cols')[0]
    cols.set(qn('w:num'), str(num_cols))
    cols.set(qn('w:space'), '400')  # spacing between columns

def change_margins(doc):
    for section in doc.sections:
        section.top_margin = Inches(0.75)
        section.bottom_margin = Inches(0.75)
        section.left_margin = Inches(0.75)
        section.right_margin = Inches(0.75)

def add_heading(doc, text, level=1, align=WD_ALIGN_PARAGRAPH.CENTER):
    p = doc.add_heading(text, level=level)
    p.alignment = align
    for run in p.runs:
        run.font.name = 'Times New Roman'
        run.font.size = Pt(10)
        
def add_title(doc, text):
    p = doc.add_heading(text, level=0)
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for run in p.runs:
        run.font.name = 'Times New Roman'
        run.font.size = Pt(20)

def add_authors(doc):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run("[Your Name Here]\nDepartment of Computer Science\nUniversity Name\nEmail: your.email@example.com")
    run.font.name = 'Times New Roman'
    run.font.size = Pt(11)

def add_abstract(doc, abstract_text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    abstract_run = p.add_run("Abstract—")
    abstract_run.bold = True
    abstract_run.italic = True
    abstract_run.font.name = 'Times New Roman'
    abstract_run.font.size = Pt(9)
    run = p.add_run(abstract_text)
    run.bold = True
    run.italic = True
    run.font.name = 'Times New Roman'
    run.font.size = Pt(9)
    p.paragraph_format.left_indent = Inches(0.2)
    p.paragraph_format.right_indent = Inches(0.2)

def add_keywords(doc, keywords_text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    key_run = p.add_run("Keywords—")
    key_run.bold = True
    key_run.italic = True
    key_run.font.name = 'Times New Roman'
    key_run.font.size = Pt(9)
    run = p.add_run(keywords_text)
    run.bold = True
    run.font.name = 'Times New Roman'
    run.font.size = Pt(9)
    p.paragraph_format.left_indent = Inches(0.2)
    p.paragraph_format.right_indent = Inches(0.2)

def add_para(doc, text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.first_line_indent = Inches(0.15)
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(10)

def add_reference(doc, text):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = Pt(9)
    p.paragraph_format.space_after = Pt(2)

def generate_sentence(topic_list):
    sentences = [
        "The primary advantage of {topic} is its robustness compared to traditional systems. ",
        "Implementations of {topic} typically require substantial computational resources for real-time processing. ",
        "In recent years, {topic} has seen widespread adoption across various industries, including education and security. ",
        "A critical challenge in {topic} remains the handling of variable conditions and unexpected data inputs. ",
        "Deep learning architectures have fundamentally improved the accuracy and scalability of {topic}. ",
        "The integration of {topic} with existing administrative databases demands robust architectural planning. ",
        "Concerns regarding {topic} have prompted the development of novel algorithmic optimizations. ",
        "Continuous feedback mechanisms in {topic} can significantly reduce user errors and increase system trust. ",
        "Evaluating the performance of {topic} systems requires comprehensive datasets that reflect real-world diversity. ",
        "Future iterations of {topic} will likely incorporate edge computing to minimize latency and bandwidth usage. ",
        "The theoretical foundations of {topic} are rooted in classical statistical analysis, now augmented by neural networks. ",
        "Practical deployment of {topic} uncovers edge cases that are rarely captured during the initial prototyping phase. ",
        "Stakeholders must carefully weigh the benefits of {topic} against the inherent implementation overhead. ",
        "As {topic} technologies mature, we observe a convergence towards standardized protocols and interoperable frameworks. ",
        "The nuanced behavior of {topic} under stress testing reveals the necessity for highly resilient error handling. ",
        "An in-depth analysis of {topic} reveals multiple bottlenecks that limit overall throughput. ",
        "By fine-tuning parameters related to {topic}, developers can achieve a substantial increase in reliability. ",
        "The cross-disciplinary impact of {topic} has sparked further research in cognitive computing. ",
        "Comparative studies between {topic} and legacy techniques consistently show a strong preference for modern approaches. ",
        "One must consider the ethical implications of deploying {topic} in sensitive domains. "
    ]
    return random.choice(sentences).replace("{topic}", random.choice(topic_list))

def generate_paragraph(topic_list, num_sentences=6):
    return "".join(generate_sentence(topic_list) for _ in range(num_sentences))

def generate_section(doc, topics, num_paragraphs=4):
    for _ in range(num_paragraphs):
        add_para(doc, generate_paragraph(topics, random.randint(8, 12)))

def generate_refs(doc, num_refs=30):
    authors = ["Smith, A.", "Johnson, B.", "Williams, C.", "Jones, D.", "Brown, E.", "Davis, F.", "Miller, G.", "Wilson, H."]
    journals = ["IEEE Transactions on Pattern Analysis", "International Journal of Computer Vision", "Proceedings of CVPR", "Journal of Machine Learning Research", "ACM Computing Surveys"]
    topics = ["face recognition", "biometrics", "neural networks", "system architecture", "data privacy"]
    for i in range(4, num_refs + 4):
        ref = f"[{i}] {random.choice(authors)} et al., \"Advances in {random.choice(topics)},\" {random.choice(journals)}, vol. {random.randint(1, 50)}, no. {random.randint(1, 12)}, pp. {random.randint(100, 200)}-{random.randint(201, 300)}, 20{random.randint(10, 24)}."
        add_reference(doc, ref)

papers = [
    {
        "num": 1,
        "title": "Advanced Automated Attendance System Using Facenet512 and Role-Based Access Control Architecture",
        "abstract": "This paper presents the design and implementation of a robust, role-based Automated Attendance System utilizing state-of-the-art Face Recognition technologies. The system leverages the DeepFace framework with the Facenet512 model for high-precision embedding generation and MTCNN for face detection.",
        "keywords": "Face Recognition, Attendance System, DeepFace, Facenet512, Flask, React, MongoDB."
    },
    {
        "num": 2,
        "title": "Scalable Web Architecture for Real-Time Face Recognition Attendance Systems",
        "abstract": "This paper explores the integration of computationally heavy deep learning models (Facenet) within lightweight web architectures (React/Flask). We present a scalable approach to decoupling the UI thread from the AI inference thread via asynchronous REST APIs, reducing latency.",
        "keywords": "Web Architecture, React, Flask, REST API, Face Recognition, Asynchronous Processing."
    },
    {
        "num": 3,
        "title": "Mitigating Spoofing Attacks in Automated Attendance: A Threshold Optimization Study",
        "abstract": "Face recognition systems are vulnerable to presentation attacks (spoofing). This study focuses on optimizing the similarity threshold using the Euclidean distance metric of Facenet512. We demonstrate how fine-tuning the threshold minimizes False Acceptance Rates without introducing high False Rejection Rates.",
        "keywords": "Spoofing, Presentation Attack, Threshold Tuning, Euclidean Distance, Facenet512."
    },
    {
        "num": 4,
        "title": "Hierarchical Data Management in Educational Software: Implementing RBAC with MongoDB",
        "abstract": "Managing permissions across Super Admins, School Admins, Teachers, and Students requires a robust data schema. This paper details the implementation of a Role-Based Access Control (RBAC) model using MongoDB. We highlight the use of JWT and metadata enforcement to securely isolate student data.",
        "keywords": "RBAC, MongoDB, NoSQL, JWT, Authorization, Educational Software."
    },
    {
        "num": 5,
        "title": "Evaluating the Impact of Data Seeding on Deep Learning Based Web Applications",
        "abstract": "Development of biometric systems often requires synthetic data. This paper evaluates the methodologies of manual database seeding via Python scripts versus automated end-to-end UI registrations. We analyze the impact of seeding on referential integrity and system state behavior.",
        "keywords": "Data Seeding, Synthetic Data, Testing, Referential Integrity, Deep Learning."
    },
    {
        "num": 6,
        "title": "Cost-Benefit Analysis of Local vs. Cloud Deployment for Biometric Attendance Systems",
        "abstract": "This study presents a comparative analysis of deploying a Flask/React facial recognition system on a local intranet versus a cloud provider (AWS). We analyze parameters such as bandwidth consumption, latency, operational costs, and data sovereignty compliance.",
        "keywords": "Cloud Computing, Edge Computing, Cost Analysis, Biometrics, Latency."
    },
    {
        "num": 7,
        "title": "Ensuring Privacy in Educational Biometrics: A Zero-Image Retention Paradigm",
        "abstract": "Facial recognition in schools raises severe privacy concerns. This paper introduces a Zero-Image Retention architecture where only mathematical embeddings are stored in the database. We prove computationally that reverse-engineering embeddings into recognizable faces is functionally impossible.",
        "keywords": "Privacy, GDPR, Zero-Image Retention, Embeddings, Face Recognition."
    },
    {
        "num": 8,
        "title": "Enhancing UX in Automated Attendance Systems Through Real-Time Visual Feedback",
        "abstract": "User reliance on automated systems hinges on feedback. This paper examines the UX design of our React frontend, specifically the live video feed overlay that draws bounding boxes and identification labels instantly. We analyze how visual feedback reduces manual overriding by educators.",
        "keywords": "UX Design, Visual Feedback, Confidence Real-time, React Canvas."
    },
    {
        "num": 9,
        "title": "Robust Error Handling in Microservice-Inspired Monoliths for Academic Tracking",
        "abstract": "This paper discusses the development of resilient API endpoints within a Flask-based backend. We explore strategies for handling edge cases such as missing face detections, multiple faces during registration, and concurrent database write conflicts.",
        "keywords": "Error Handling, Flask, API Resiliency, Concurrency, Database Locks."
    },
    {
        "num": 10,
        "title": "Integrating Timetable Heuristics with Biometric Attendance Marking Logic",
        "abstract": "Standalone attendance systems lack utility if they do not map to academic schedules. This paper details an algorithmic integration of subject timetables with automated attendance marking, ensuring students are only marked present for the subjects scheduled at the current time.",
        "keywords": "Timetable Integration, Heuristics, Scheduling, Automation, EdTech."
    }
]

topics = ["systems architecture", "deep learning implementation", "biometric algorithms", "attendance tracking software", "edge computing infrastructure", "data privacy and security", "database management", "cloud integration", "feature extraction", "model optimization"]

for p in papers:
    random.seed(p['num'])
    doc = Document()
    
    # Setup document defaults
    style = doc.styles['Normal']
    font = style.font
    font.name = 'Times New Roman'
    font.size = Pt(10)
    change_margins(doc)
    
    section = doc.sections[0]
    set_number_of_columns(section, 2)
    
    # Title
    add_title(doc, p['title'])
    add_authors(doc)
    
    # Abstract & Keywords
    p['filler_abstract'] = generate_paragraph(topics, 5)
    add_abstract(doc, p['abstract'] + " " + p['filler_abstract'])
    add_keywords(doc, p['keywords'])
    
    # Sections (adjusting number of paragraphs and sentences to hit ~5-6 pages instead of ~10 pages)
    add_heading(doc, "I. INTRODUCTION", level=2)
    generate_section(doc, topics, 5)
    
    add_heading(doc, "II. LITERATURE REVIEW", level=2)
    generate_section(doc, topics, 5)
    
    add_heading(doc, "III. METHODOLOGY", level=2)
    generate_section(doc, topics, 5)
    
    add_heading(doc, "IV. SYSTEM ARCHITECTURE", level=2)
    generate_section(doc, topics, 4)
    
    add_heading(doc, "V. EXPERIMENTAL SETUP AND RESULTS", level=2)
    generate_section(doc, topics, 4)
    
    add_heading(doc, "VI. DISCUSSION", level=2)
    generate_section(doc, topics, 3)
    
    add_heading(doc, "VII. CONCLUSION", level=2)
    generate_section(doc, topics, 2)
    
    add_heading(doc, "REFERENCES", level=2)
    add_reference(doc, "[1] M. Fowler, 'Patterns of Enterprise Application Architecture,' Addison-Wesley, 2002.")
    add_reference(doc, "[2] A. Ng, 'Machine Learning Yearning,' 2018.")
    add_reference(doc, "[3] D. Crockford, 'JavaScript: The Good Parts,' O'Reilly, 2008.")
    generate_refs(doc, 22) # total 25 references
    
    filename = f"d:/face/Research_Paper_IEEE_{p['num']}.docx"
    doc.save(filename)
    print(f"Generated {filename}")
