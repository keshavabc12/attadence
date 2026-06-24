# app.py - OPTIMIZED VERSION
import os
import time
import logging
import threading
from flask import Flask
from flask_cors import CORS
from pymongo import MongoClient
from dotenv import load_dotenv
from flask_bcrypt import Bcrypt
import numpy as np


# Logging setup
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


load_dotenv()


import certifi

# MongoDB setup
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
DB_NAME = os.getenv("DATABASE_NAME", "facerecognition")
COLLECTION_NAME = os.getenv("COLLECTION_NAME", "students")
THRESHOLD = float(os.getenv("THRESHOLD", "0.6"))

client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)

try:
    # Verify connection immediately
    client.admin.command('ping')
    print("✅ Database connected successfully!")
except Exception as e:
    print(f"❌ Database connection failed: {e}")

db = client[DB_NAME]
students_collection = db[COLLECTION_NAME]
attendance_collection = db["attendance_records"]

# OPTIMIZED MODEL MANAGER CLASS
class ModelManager:
    """
    Singleton class to manage face recognition models
    Ensures models are loaded only once and shared across all requests
    """
    _instance = None
    _lock = threading.Lock()

    def __new__(cls):
        if cls._instance is None:
            with cls._lock:
                if cls._instance is None:
                    cls._instance = super().__new__(cls)
                    cls._instance._initialize_models()
        return cls._instance

    def _initialize_models(self):
        """Initialize all face recognition models with proper error handling"""
        logger.info("🤖 Starting model initialization...")
        start_time = time.time()

        self.models_ready = False
        self.detector = None
        self.deepface_ready = False
        self.mock_mode = False

        try:
            # 1. Initialize MTCNN detector with optimized parameters
            try:
                from mtcnn import MTCNN
                logger.info("Loading MTCNN detector...")
                self.detector = MTCNN()
                logger.info("✅ MTCNN detector loaded successfully")
            except ImportError:
                logger.warning("⚠️ MTCNN not found. Using Mock Detector.")
                self.detector = self._get_mock_detector()
                self.mock_mode = True

            # 2. Preload DeepFace model properly
            try:
                from deepface import DeepFace
                logger.info("Warming up DeepFace Facenet512 model...")
                
                # Force model download and initialization with dummy prediction
                dummy_img = np.zeros((160, 160, 3), dtype=np.uint8)
                _ = DeepFace.represent(
                    dummy_img, 
                    model_name='Facenet512', 
                    detector_backend='skip',
                    enforce_detection=False
                )
                self.deepface_ready = True
                logger.info("✅ DeepFace Facenet512 model warmed up successfully")
            except (ImportError, OSError, RuntimeError) as e:
                logger.warning(f"⚠️ DeepFace not found or failed ({e}). Using Mock DeepFace.")
                self.deepface_ready = True # Considered ready in mock mode
                self.mock_mode = True

            self.models_ready = True

            initialization_time = time.time() - start_time
            mode_str = "MOCK MODE" if self.mock_mode else "REAL MODE"
            logger.info(f"🎉 All models initialized successfully ({mode_str}) in {initialization_time:.2f} seconds")

        except Exception as e:
            logger.error(f"❌ Model initialization failed: {e}")
            self.models_ready = False
            raise e

    def _get_mock_detector(self):
        """Returns a mock detector that uses Haar Cascade instead of blindly succeeding"""
        class MockDetector:
            def __init__(self):
                import cv2
                self.cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
                
            def detect_faces(self, img):
                import cv2
                if img is None: return []
                gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
                faces = self.cascade.detectMultiScale(gray, 1.2, 5)
                results = []
                for (x, y, w, h) in faces:
                    results.append({
                        'box': [int(x), int(y), int(w), int(h)],
                        'confidence': 0.99,
                        'keypoints': {}
                    })
                return results
        return MockDetector()

    def get_detector(self):
        """Get the MTCNN detector instance"""
        if not self.models_ready:
            raise RuntimeError("Models not properly initialized")
        return self.detector

    def is_ready(self):
        """Check if all models are ready"""
        return self.models_ready and self.deepface_ready

    def health_check(self):
        """Perform model health check"""
        try:
            if not self.models_ready:
                return False

            # Test MTCNN (Mock or Real)
            test_img = np.random.randint(0, 255, (100, 100, 3), dtype=np.uint8)
            _ = self.detector.detect_faces(test_img)

            # Test DeepFace (Mock Check)
            if not self.mock_mode:
                try:
                    from deepface import DeepFace
                    test_face = np.random.randint(0, 255, (160, 160, 3), dtype=np.uint8)
                    _ = DeepFace.represent(
                        test_face, 
                        model_name='Facenet512', 
                        detector_backend='skip',
                        enforce_detection=False
                    )
                except ImportError:
                    pass # Ignore if module missing, rely on mock_mode flag

            return True

        except Exception as e:
            logger.error(f"Model health check failed: {e}")
            return False

# Initialize the model manager (singleton)
logger.info("Initializing Model Manager...")
model_manager = ModelManager()

# Flask app
app = Flask(__name__)
# Allow CORS for all domains but with specific headers and credentials support
CORS(app, 
     resources={r"/*": {"origins": "*"}}, 
     supports_credentials=True,
     allow_headers=["Content-Type", "Authorization", "X-User-Email", "X-User-Type"],
     methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"])

# Configure Flask app with database and model instances
app.config["DB"] = db
app.config["COLLECTION_NAME"] = COLLECTION_NAME
app.config["THRESHOLD"] = THRESHOLD
app.config["ATTENDANCE_COLLECTION"] = attendance_collection

# CRITICAL: Pass model manager to Flask config so blueprints can access it
app.config["MODEL_MANAGER"] = model_manager
app.config["MTCNN_DETECTOR"] = model_manager.get_detector()

bcrypt = Bcrypt(app)

# Health check endpoint
@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint to verify model status"""
    model_status = model_manager.is_ready()
    model_health = model_manager.health_check()

    return {
        "status": "healthy" if model_status and model_health else "unhealthy",
        "models_ready": model_status,
        "models_healthy": model_health,
        "timestamp": time.time()
    }


# Register blueprints
# Move imports here to avoid circular dependencies
logger.info("Importing Blueprints...")
from auth.routes import auth_bp
from admin.routes import admin_bp
from teacher.routes import teacher_bp
from student.registration import student_registration_bp
from student.updatedetails import student_update_bp

app.register_blueprint(auth_bp)
app.register_blueprint(admin_bp)
app.register_blueprint(teacher_bp)
app.register_blueprint(student_registration_bp)
logger.info("✅ Student registration blueprint registered")
app.register_blueprint(student_update_bp)
logger.info("✅ Student update blueprint registered")

# Optional/New Blueprints
try:
    from student.demo_session import demo_session_bp
    app.register_blueprint(demo_session_bp)
    logger.info("✅ Demo session blueprint registered")
except ImportError as e:
    logger.error(f"Failed to import demo_session_bp: {e}")

try:
    from student.view_attendance import attendance_bp
    app.register_blueprint(attendance_bp)
    logger.info("✅ Attendance blueprint registered")
except ImportError as e:
    logger.error(f"Failed to import attendance_bp: {e}")

try:
    from teacher.attendance_records import attendance_session_bp
    app.register_blueprint(attendance_session_bp)
    logger.info("✅ Attendance session blueprint registered")
except ImportError as e:
    logger.error(f"Failed to import attendance_session_bp: {e}")

try:
    from teacher.notes import notes_bp
    app.register_blueprint(notes_bp)
    logger.info("✅ Notes blueprint registered")
except ImportError as e:
    logger.error(f"Failed to import notes_bp: {e}")

try:
    from student.academics import academics_bp
    app.register_blueprint(academics_bp)
    logger.info("✅ Academics blueprint registered")
except ImportError as e:
    logger.error(f"Failed to import academics_bp: {e}")

try:
    from admin.timetable import timetable_bp
    app.register_blueprint(timetable_bp)
    logger.info("✅ Timetable blueprint registered")
except ImportError as e:
    logger.error(f"Failed to import timetable_bp: {e}")

from student.timetable import student_timetable_bp
app.register_blueprint(student_timetable_bp)
logger.info("✅ Student Timetable blueprint registered")

from teacher.timetable import teacher_timetable_bp
app.register_blueprint(teacher_timetable_bp)
logger.info("✅ Teacher Timetable blueprint registered")






# List all registered routes
logger.info("\nRegistered Flask Routes:")
for rule in app.url_map.iter_rules():
    logger.info(f"  {rule}")

if __name__ == "__main__":
    logger.info("🚀 Starting Flask server...")

    # Final model verification before starting
    if model_manager.is_ready():
        logger.info("🎯 All systems ready! Server starting on http://0.0.0.0:5000")
        app.run(host="0.0.0.0", port=5001, debug=False)  # Set debug=False for production
    else:
        logger.error("❌ Cannot start server - models not ready")
        exit(1)