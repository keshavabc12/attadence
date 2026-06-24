import os
try:
    from pptx import Presentation
    from pptx.util import Inches, Pt
except ImportError:
    print("python-pptx is not installed. Run: pip install python-pptx")
    exit(1)

prs = Presentation()

# Slide 1: Title
slide = prs.slides.add_slide(prs.slide_layouts[0])
title = slide.shapes.title
subtitle = slide.placeholders[1]
title.text = "Face Recognition Attendance System"
subtitle.text = "Automated, Robust, and Secure Attendance Management\nUsing MTCNN & FaceNet512"

# Slide 2: Abstract
slide = prs.slides.add_slide(prs.slide_layouts[1])
title = slide.shapes.title
body = slide.shapes.placeholders[1]
title.text = "Abstract"
tf = body.text_frame
tf.text = "• Automates the entire attendance lifecycle from student registration to daily tracking and reporting."
tf.add_paragraph().text = "• Addresses systemic inefficiencies of manual recording, saving up to 15% of instructional time."
tf.add_paragraph().text = "• Mitigates \"proxy attendance\" using contactless biometric artificial intelligence."
tf.add_paragraph().text = "• Built as a full-stack web application (React + Flask) removing the need for costly proprietary hardware."

# Slide 3: Existing Method Drawbacks
slide = prs.slides.add_slide(prs.slide_layouts[1])
title = slide.shapes.title
body = slide.shapes.placeholders[1]
title.text = "Existing Method Drawbacks"
tf = body.text_frame
tf.text = "• Manual Roll Call: Consumes 40-50 minutes daily in a typical university; prone to buddy punching."
tf.add_paragraph().text = "• RFID / Smart Cards: Swift but easily handed to friends for proxy attendance."
tf.add_paragraph().text = "• Fingerprint Biometrics: Hygiene concerns (physical contact), queues delay class entry."
tf.add_paragraph().text = "• BLE Beacons & QR Codes: QR codes can be shared via messaging apps; Bluetooth relies on charged phones."

# Slide 4: Literature Review
slide = prs.slides.add_slide(prs.slide_layouts[1])
title = slide.shapes.title
body = slide.shapes.placeholders[1]
title.text = "Literature Review Highlights"
tf = body.text_frame
tf.text = "• Priyanka et al.: Used Viola-Jones & PCA. Drawback: Fails drastically with expression and lighting changes."
tf.add_paragraph().text = "• Smitha et al.: Used HOG & SVM. Drawback: Poor scalability for classes larger than 50 students."
tf.add_paragraph().text = "• Okokpujie et al.: Compared Face vs Fingerprint. Drawback: Raised privacy concerns regarding facial data."
tf.add_paragraph().text = "• Our Focus: Deep learning models (FaceNet) to solve accuracy gaps while storing embeddings (not raw images) for privacy."

# Slide 5: Proposed Method
slide = prs.slides.add_slide(prs.slide_layouts[1])
title = slide.shapes.title
body = slide.shapes.placeholders[1]
title.text = "Proposed Method"
tf = body.text_frame
tf.text = "• Hardware-agnostic software solution using standard webcams."
tf.add_paragraph().text = "• Face Detection: Uses MTCNN (Multi-task Cascaded Convolutional Networks) for robust alignment against variations."
tf.add_paragraph().text = "• Face Recognition: Uses DeepFace (FaceNet512) generating 128-dimensional embeddings."
tf.add_paragraph().text = "• Embeddings compared via Cosine similarity to verify student identity securely and anonymously."

# Slide 6: Methodology
slide = prs.slides.add_slide(prs.slide_layouts[1])
title = slide.shapes.title
body = slide.shapes.placeholders[1]
title.text = "Methodology (V-Model)"
tf = body.text_frame
tf.text = "• Adopts V-Model methodology for structured development."
tf.add_paragraph().text = "• Requirement Analysis: Specification setting and literature review of biometric gaps."
tf.add_paragraph().text = "• System Design: Architecting decoupled client-server model."
tf.add_paragraph().text = "• Unit Design & Testing: Independent testing of FaceNet embeddings and MongoDB reads/writes."
tf.add_paragraph().text = "• System Validation: Confirming attendance marking accuracy via simulated environment testing."

# Slide 7: Software Components
slide = prs.slides.add_slide(prs.slide_layouts[1])
title = slide.shapes.title
body = slide.shapes.placeholders[1]
title.text = "Software Components & Tech Stack"
tf = body.text_frame
tf.text = "• Frontend: React.js (Vite) for a fast, responsive user interface."
tf.add_paragraph().text = "• Backend API: Flask (Python) handles authentication, image processing pipelines, and DB CRUD ops."
tf.add_paragraph().text = "• Database: MongoDB (NoSQL) stores profiles, logs, and high-dimensional vector arrays for faces."
tf.add_paragraph().text = "• Security: Bcrypt encryption, JWT/Session auth, and Role-Based Access Control (RBAC)."

# Slide 8: Modules
slide = prs.slides.add_slide(prs.slide_layouts[1])
title = slide.shapes.title
body = slide.shapes.placeholders[1]
title.text = "System Modules"
tf = body.text_frame
tf.text = "• Admin Module: Manages registrations, teacher distributions, subjects, and timetables."
tf.add_paragraph().text = "• Teacher Module: Chooses specific class/subject, activates camera, views live status of marked students."
tf.add_paragraph().text = "• Student Module: Views personal attendance history, timetable, profile details, and low attendance flags."

# Slide 9: Data Flow Diagram (DFD) Flow
slide = prs.slides.add_slide(prs.slide_layouts[1])
title = slide.shapes.title
body = slide.shapes.placeholders[1]
title.text = "Conceptual DFD & Architecture"
tf = body.text_frame
tf.text = "1. Student registers -> Features Extracted -> Embedding securely stored to DB."
tf.add_paragraph().text = "2. Teacher starts session -> Webcam Captures Live Video Frames."
tf.add_paragraph().text = "3. MTCNN processing -> Faces detected & aligned."
tf.add_paragraph().text = "4. FaceNet algorithm -> Creates 128-d mapping from face."
tf.add_paragraph().text = "5. Comparison -> Matches with DB -> Marks 'Present' in MongoDB."
tf.add_paragraph().text = "6. Dashboard updates -> Real-time visual feedback for Teacher & Student."

# Slide 10: References
slide = prs.slides.add_slide(prs.slide_layouts[1])
title = slide.shapes.title
body = slide.shapes.placeholders[1]
title.text = "References"
tf = body.text_frame
tf.text = "[1] F. Schroff, D. Kalenichenko, J. Philbin, 'FaceNet: A unified embedding for face recognition and clustering,' CVPR, 2015."
tf.add_paragraph().text = "[2] K. Zhang et al., 'Joint Face Detection and Alignment Using Multitask Cascaded Convolutional Networks,' IEEE SPL, 2016."
tf.add_paragraph().text = "[3] T. Lim, 'The cheating culture: Academic dishonesty in schools,' Education Tech Research, vol. 12, no. 3, 2021."
tf.add_paragraph().text = "[4] Priyanka et al., 'Smart attendance system using Viola-Jones and PCA,' IJAE, 2018."
tf.add_paragraph().text = "[5] Okokpujie et al., 'Comparative Analysis of Biometric Modalities for University Attendance,' Procedia Computer Science, 2018."

output_file = 'Project_Presentation.pptx'
prs.save(output_file)
print(f'{output_file} generated successfully.')
