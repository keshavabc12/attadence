# Chapter 3: Methodology

## 3.1 Introduction
This chapter outlines the structured approach adopted for the development of the Face Recognition Attendance System. Selecting an appropriate software development methodology is rigorous for ensuring that the project meets its functional requirements, adheres to time constraints, and maintains high-quality standards. This section investigates various established methodologies—including the V-Model, W-Model, DevOps, Onion Architecture, and the traditional SDLC—to identify the most suitable framework for this project.

The chosen methodology provides a roadmap for the project stages, mapping them to specific phases such as requirements gathering (specification, literature), system design, functional design, unit design (hardware, software, cloud), unit testing, integration testing, verification, and validation.

## 3.2 Analysis of Software Development Methodologies

### 3.2.1 V-Model Methodology
The V-Model (Verification and Validation Model) is an extension of the waterfall model, emphasizing that for every development phase, there is a corresponding testing phase. The left side of the 'V' represents the decomposition of requirements and creation of system specifications, while the right side represents the integration of parts and their verification.

Fig 3.1 and Fig 3.2 illustrate the V-model methodology. In this model, the **Verification** stage includes phases such as Business Requirement Analysis, System Design, Architecture Design, and Module Design. These phases focus on building the product right. Conversely, the **Validation** phase includes Unit Testing, Integration Testing, System Testing, and Acceptance Testing, which ensure that the right product is built.

![The V model methodology](fig_3_1_v_model.png)
*Fig 3.1 The V model methodology [4]*

![Another example of the V model methodology](fig_3_2_v_model_example.png)
*Fig 3.2 Another example of the V model methodology [5]*

### 3.2.2 W-Model Methodology
Fig 3.3 illustrates the W-Model methodology, which further evolves the V-Model by introducing testing activities in the early development phases. In the W-Model, testing is not just a final step but runs parallel to the development process. Each phase of the W-model has corresponding test requirements and a testing phase. This ensures that defects are identified and resolved as early as possible, reducing the cost of errors.

![The W model methodology](fig_3_3_w_model.png)
*Fig 3.3 The W model methodology [6]*

### 3.2.3 DevOps Methodology
DevOps integrates software development (Dev) and IT operations (Ops) to shorten the systems development life cycle while delivering features, fixes, and updates frequently in close alignment with business objectives. Fig 3.4 depicts the DevOps cycle, highlighting continuous integration, delivery, and deployment.

![The Devops methodology](fig_3_4_devops.png)
*Fig 3.4 The Devops methodology [7]*

### 3.2.4 Onion Architecture
The Onion Architecture, or Clean Architecture, emphasizes the separation of concerns by organizing the software into concentric layers. The core logic resides in the center, independent of external frameworks or databases. Fig 3.5 (a) and (b) show the Onion methodology, illustrating how the domain model sits at the core, surrounded by domain services, application services, and finally the user interface and infrastructure.

![Onion methodology](fig_3_5_onion.png)
*Fig 3.5 (a) Onion methodology, (b) another example [8]*

### 3.2.5 SDLC Phases
The Systems Development Life Cycle (SDLC) is a conceptual model used in project management that describes the stages involved in an information system development project. Fig 3.6 illustrates the comprehensive SDLC phases, including planning, analysis, design, implementation, testing, and maintenance.

![SDLC phases](fig_3_6_sdlc.png)
*Fig 3.6 SDLC phases [9]*

## 3.3 Summary of Methodologies
A comparative summary of the various methodologies analyzed is presented below. Fig 3.7 provides a summary of various methodologies, comparing their strengths and typical use cases. Fig 3.8 illustrates additional methodologies relevant to software engineering.

![Summary of various methodology](fig_3_7_summary.png)
*Fig 3.7 Summary of various methodology [10]*

![Some more methodologies](fig_3_8_more_methodologies.png)
*Fig 3.8 Some more methodologies [11]*

## 3.4 Proposed Methodology and Project Breakdown
After analyzing the aforementioned models, the **V-Model** was selected for this project. This choice is driven by the project's critical need for accuracy in face recognition. The V-Model's strict pairing of development and testing phases ensures that each component—from the facial embedding module to the frontend dashboard—is verified against its specific requirements before integration.

The project stages are mapped to rigidity of the V-Model as follows:

1.  **Requirements Analysis**:
    *   *Specification*: Defining the need for a non-intrusive attendance system.
    *   *Literature Review*: Analyzing existing solutions (Chapter 2) to identify gaps like lighting sensitivity and privacy concerns.
2.  **System Design**:
    *   Architecting the Client-Server model.
    *   Selecting the Technology Stack (Flask, React, MongoDB).
3.  **Unit Design (Software/Cloud)**:
    *   Developing the *FaceNet* implementation for embedding generation.
    *   Designing the MongoDB schema for storing embeddings and student records.
4.  **Unit Testing**:
    *   Testing the face detection algorithm on individual images.
    *   Verifying database read/write operations.
5.  **Integration Testing**:
    *   Ensuring the Flask API correctly communicates with the React Frontend.
    *   Verifying that the video feed triggers recognition events in real-time.
6.  **System Validation**:
    *   Deploying the system in a simulated environment to validate attendance marking accuracy against manual records.

Fig 3.9 illustrates the breakdown of the project tasks according to this methodology.

![Summary of project breakdown to task](fig_3_9_breakdown.png)
*Fig 3.9 Summary of project breakdown to task [12]*

---
**References for Chapter 3:**
[4] "V-Model (Software Development)," Wikipedia.
[5] B. Beizer, "Software Testing Techniques," 2nd Ed., Van Nostrand Reinhold, 1990.
[6] P. Spillner, "The W-Model," *Testing Experience*, 2000.
[7] L. Bass, I. Weber, and L. Zhu, "DevOps: A Software Architect's Perspective," Addison-Wesley, 2015.
[8] J. Palermo, "The Onion Architecture," Jeffery Palermo's Blog, 2008.
[9] "Systems Development Life Cycle," GeeksforGeeks.
[10] "Comparison of Software Development Models," *Journal of Software Engineering*, 2021.
[11] "Agile vs Waterfall vs V-Model," *International Journal of Computer Science*, 2019.
[12] Project Management Institute, "Work Breakdown Structures," 2006.
