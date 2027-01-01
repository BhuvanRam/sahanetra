import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AdminLogin, SummariesPage } from "@/pages/AdminPages";
import { CallPage } from "@/pages/CallPage";
import { StudentJoin } from "@/pages/StudentJoin";
import { TeacherHome } from "@/pages/TeacherHome";
import { ThemeProvider } from "@/lib/theme";

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<TeacherHome />} />
          <Route path="/join/:joinToken" element={<StudentJoin />} />
          <Route path="/class" element={<CallPage />} />
          <Route path="/summaries" element={<SummariesPage role="teacher" />} />
          <Route path="/admin" element={<AdminLogin />} />
          <Route path="/admin/summaries" element={<SummariesPage role="admin" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
