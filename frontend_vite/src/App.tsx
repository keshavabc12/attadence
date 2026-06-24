import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./Layout";
import Home from "./pages/Page";
import Signin from "./pages/signin/Page";
import Signup from "./pages/signup/Page";
import AdminDashboard from "./pages/admin/dashboard/Page";
import StudentDashboard from "./pages/student/dashboard/Page";
import DemoSession from "./pages/student/demo-session/Page";
import StudentNotes from "./pages/student/notes/Page";
import RegistrationForm from "./pages/student/registrationform/Page";
import StudentSubjects from "./pages/student/subjects/Page";
import StudentTimetable from "./pages/student/timetable/Page";
import StudentUpdateDetails from "./pages/student/updatedetails/Page";
import StudentViewAttendance from "./pages/student/view-attendance/Page";
import TeacherDashboard from "./pages/teacher/dashboard/Page";
import StartSession from "./pages/teacher/start-session/Page";
import TeacherTimetable from "./pages/teacher/timetable/Page";
import TeacherUpdateDetails from "./pages/teacher/updatedetails/Page";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/signin" element={<Signin />} />
          <Route path="/signup" element={<Signup />} />

          {/* Admin */}
          <Route path="/admin/dashboard" element={<AdminDashboard />} />

          {/* Student */}
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/demo-session" element={<DemoSession />} />
          <Route path="/student/notes" element={<StudentNotes />} />
          <Route path="/student/registrationform" element={<RegistrationForm />} />
          <Route path="/student/subjects" element={<StudentSubjects />} />
          <Route path="/student/timetable" element={<StudentTimetable />} />
          <Route path="/student/updatedetails" element={<StudentUpdateDetails />} />
          <Route path="/student/view-attendance" element={<StudentViewAttendance />} />

          {/* Teacher */}
          <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
          <Route path="/teacher/start-session" element={<StartSession />} />
          <Route path="/teacher/timetable" element={<TeacherTimetable />} />
          <Route path="/teacher/updatedetails" element={<TeacherUpdateDetails />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
