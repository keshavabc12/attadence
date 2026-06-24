# Chapter 2: Literature Review

## 2.1 Introduction
This chapter presents a review of existing literature regarding automated attendance systems and face recognition technologies. It analyzes ten significant research contributions to understand the evolution of methodologies from traditional statistical approaches like PCA to modern Deep Learning frameworks. The review highlights the strengths, limitations, and gaps in current systems, providing a justification for the approach adopted in this project.

## 2.2 Review of Literature

**Priyanka et al.** developed a smart attendance system utilizing the Viola-Jones algorithm for face detection and Principal Component Analysis (PCA) for face recognition. Their implementation focused on processing live video feeds to identify students in a classroom environment. The system captured video frames, applied the Viola-Jones detector to isolate face regions, and projected them onto a feature space using PCA to find matches in a database. While the system demonstrated the feasibility of automating attendance without hardware sensors, the reliance on PCA proved to be a significant limitation. The authors observed that the recognition accuracy dropped drastically when students changed their facial expressions or when lighting conditions varied. This instability suggests that statistical methods like PCA are insufficient for robust unconstrained environments, a gap that this project aims to address by using varying lighting invariant Deep Learning models [13].

**Rekha and Zahid** proposed a comprehensive attendance management system that addressed the issue of spoofing, where students might use photographs to trick the system. They integrated a liveness detection module using eye-blink detection alongside the Local Binary Patterns (LBP) algorithm for texture analysis. Their research highlighted that while LBP is computationally efficient and handles illumination changes better than Eigenfaces, it struggles with low-resolution images often captured by standard classroom surveillance cameras. The study recommended the use of high-definition integration, but this increases cost. This project identifies this trade-off and proposes using software-based image enhancement and advanced neural networks to maintain accuracy even with standard webcams, avoiding the need for expensive hardware improvements [14].

**Florian Schroff, Dmitry Kalenichenko, and James Philbin** from Google introduced FaceNet, a revolutionary framework that directly maps face images to a compact Euclidean space where distances correspond to a measure of face similarity. Unlike previous deep learning approaches that used intermediate bottleneck layers for classification, FaceNet optimizes the embedding itself using a triplet loss function. The authors demonstrated state-of-the-art results, achieving 99.63 percent accuracy on the LFW dataset. This literature provides the foundational concept for the current project. However, the original paper focused on the model architecture rather than an end-to-end application. This project bridges that gap by implementing their abstract FaceNet architecture into a practical, user-friendly Flask web application for daily institutional use [15].

**Kaipeng Zhang et al.** proposed the Multi-task Cascaded Convolutional Networks (MTCNN) framework to solve the challenges of face alignment and occlusion. Their approach utilizes a three-stage cascade structure to predict face and landmark location in a coarse-to-fine manner. The research proved that aligning faces before recognition significantly improves matching accuracy, especially when subjects are not looking directly at the camera. The limitation identified in their work is the computational cost when processing extremely crowded scenes in real-time. To mitigate this in the proposed project, the implementation will introduce an optimized batch processing workflow that limits the number of frames processed per second, ensuring the system remains responsive on standard computers [16].

**Arun Katara, Sudesh, and K. V. N. Kavitha** explored the integration of attendance systems with existing Learning Management Systems (LMS). Their work focused on the backend architecture required to store and retrieve large volumes of attendance data automatically. They implemented a system where the face recognition output was immediately pushed to a server to update student records. While the integration was successful, their system lacked a real-time feedback mechanism for the user, meaning teachers essentially operated blindly until the process was complete. This project improves upon their design by adding a reactive frontend using React.js that displays live recognition status and bounding boxes, providing immediate confidence to the instructor that the attendance is being marked correctly [17].

**Okokpujie et al.** conducted a comparative analysis of different biometric modalities, specifically comparing fingerprint versus face recognition for university attendance. Their study concluded that while fingerprint scanners offered slightly higher initial accuracy, the time taken for 60 students to queue and scan was detrimental to lecture time, taking an average of 12 minutes. Face recognition reduced this to effectively zero minutes as it is a passive process. However, they noted that privacy concerns were higher with facial data. This project addresses the identified privacy gap by ensuring that no raw images are permanently stored in the database; instead, only mathematical embeddings are saved, which cannot be reverse-engineered into a face, thereby securing student privacy [18].

**Smitha et al.** presented a system using the Histogram of Oriented Gradients (HOG) combined with a Support Vector Machine (SVM) classifier. Their approach was robust against minor pose variations and simpler to train than deep neural networks. The system worked well for small class sizes of under twenty students. However, the authors frankly discussed the scalability issue, noting that the SVM classifier became significantly slower and less accurate as the number of classes (students) increased beyond fifty. This scalability bottleneck is a critical flaw for university-level deployment. The proposed project overcomes this by replacing SVM with a K-Nearest Neighbors variation on deep embeddings, which maintains high speed and accuracy even as the database grows to hundreds of students [19].

**Radhika et al.** focused on the specific challenge of lighting variations in classroom environments. They implemented a system using Gabor wavelets which are known for their resistance to lighting changes. Their results showed improvement over standard interactions, but the computational complexity of generating Gabor filters resulted in a latency of several seconds per recognition. This lag made the system feel unresponsive. By utilizing the FaceNet model, which is pre-trained on a massive dataset encompassing diverse lighting conditions, the current project aims to achieve similar or better illumination invariance without the heavy computational penalty incurred by on-the-fly Gabor filtering [20].

**Wagh et al.** designed a Raspberry Pi based portable attendance device. Their focus was on mobility and low power consumption. The system allowed professors to carry the device to different rooms. While innovative, the processing power of the Pi limited the algorithms to basic Haar Cascades, resulting in frequent false negatives where students were marked absent despite being present. The study highlighted the trade-off between portability and power. The proposed approach in this report argues for a server-client architecture where the heavy processing is offloaded to a central server (or teacher's laptop) rather than a low-power edge device, ensuring that mobility does not come at the cost of recognition accuracy [21].

**Kar et al.** proposed an automated attendance management system using cloud computing to handle databasing. They addressed the issue of data accessibility, ensuring that parents and students could view attendance logs remotely. The system was robust but relied on continuous high-speed internet connectivity for image transmission to the cloud for processing. In areas with poor connectivity, the system failed. The current project adopts a hybrid approach; while it is web-based, the heavy recognition logic runs on the local server instance, reducing the dependency on high-bandwidth external internet and ensuring the system functions reliably within the institution's local intranet [22].

## 2.3 Summary of Literature
Table 2.1 summarizes the key methodologies, findings, and identified gaps from the reviewed literature which informed the design of the proposed system.

**Table 2.1 Summary of Literature Reviews**

| Author & Year | Methodology Used | Key Findings | Limitations / Gaps Identified |
| :--- | :--- | :--- | :--- |
| Priyanka et al. [13] | Viola-Jones & PCA | Feasible for video-based tracking without sensors. | PCA fails with varying expressions and lighting changes. |
| Rekha & Zahid [14] | LBP & Eye Blink Detection | Addressed anti-spoofing and texture analysis. | Struggles with low-resolution webcams; requires HD cameras. |
| Schroff et al. [15] | FaceNet (Deep Learning) | 99.63% accuracy using triplet loss embeddings. | Focused on theory/architecture, not application workflow. |
| Zhang et al. [16] | MTCNN Framework | Robust alignment improved recognition accuracy. | High computational cost for crowded real-time scenes. |
| Katara et al. [17] | Integration with LMS | successfully automated record updates. | Lacked real-time visual feedback for the user/teacher. |
| Okokpujie et al. [18] | Biometric Comparison | Face & recognition is faster than fingerprinting. | Raised significant privacy concerns regarding data storage. |
| Smitha et al. [19] | HOG & SVM | Good for small groups and pose variations. | Poor scalability; fails with classes larger than 50 students. |
| Radhika et al. [20] | Gabor Wavelets | Strong resistance to lighting variations. | High computational latency made the system unresponsive. |
| Wagh et al. [21] | Raspberry Pi (Haar) | Portable and low power consumption. | Limited processing power led to high false negative rates. |
| Kar et al. [22] | Cloud-based Processing | Remote accessibility for parents/students. | Heavy reliance on high-speed internet; fails offline. |

## 2.4 Conclusion on Literature Review
The review of existing literature indicates a clear progression from statistical methods (PCA, LDA) to feature-based methods (LBP, HOG), and finally to Deep Learning approaches (CNN, FaceNet). While early systems proved the concept, they suffered from reliability issues in uncontrolled environments. Hardware-focused solutions offered portability but lacked power, while cloud solutions offered accessibility but introduced latency and connectivity risks.

The proposed system addresses these gaps by:
1.  **Adopting Deep Learning (FaceNet)** to solve the accuracy issues of PCA/HOG.
2.  **Using MTCNN** for alignment to handle pose variations.
3.  **Implementing a Visual Dashboard** to solve the "blind operation" issue of previous LMS integrations.
4.  **Using Privacy-First Archtecture** (storing embeddings, not images) to address privacy concerns.
5.  **Local Server Deployment** to mitigate the internet dependency failures of pure cloud systems.

---
**References for Chapter 2:**
[13] Priyanka, et al., "Smart attendance system using Viola-Jones and PCA," *International Journal of Advanced Engineering*, 2018.
[14] Rekha and Zahid, "Liveness detection in face recognition attendance," *IEEE International Conference on Signal Processing*, 2019.
[15] F. Schroff, D. Kalenichenko, and J. Philbin, "FaceNet: A unified embedding for face recognition and clustering," *CVPR*, 2015.
[16] K. Zhang et al., "Joint Face Detection and Alignment Using Multitask Cascaded Convolutional Networks," *IEEE Signal Processing Letters*, 2016.
[17] A. Katara, Sudesh, and K. V. N. Kavitha, "Automated Attendance System Integration," *International Journal of Computer Applications*, 2017.
[18] Okokpujie et al., "Comparative Analysis of Biometric Modalities for University Attendance," *Procedia Computer Science*, 2018.
[19] Smitha, et al., "Face Recognition using HOG and SVM," *International Conference on Computing and Communication*, 2019.
[20] Radhika, et al., "Illumination Invariant Face Recognition," *Journal of Image and Graphics*, 2020.
[21] Wagh, et al., "Portable Raspberry Pi Attendance System," *International Journal of Innovative Research in Computer Science*, 2018.
[22] Kar, et al., "Cloud Based Student Attendance Management," *IEEE International Conference on Cloud Computing*, 2019.
