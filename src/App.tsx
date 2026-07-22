/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './lib/AuthContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { NewStudent } from './pages/admin/NewStudent';
import { AdminStudentProfile } from './pages/admin/AdminStudentProfile';
import { WorkoutBuilder } from './pages/admin/WorkoutBuilder';
import { StudentDashboard } from './pages/student/StudentDashboard';
import { Assessment } from './pages/student/Assessment';
import { ActiveWorkout } from './pages/student/ActiveWorkout';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route element={<Layout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/students/new" element={<NewStudent />} />
            <Route path="/admin/students/:id" element={<AdminStudentProfile />} />
            <Route path="/admin/students/:id/workout-builder" element={<WorkoutBuilder />} />
            
            <Route path="/student" element={<StudentDashboard />} />
            <Route path="/student/assessment" element={<Assessment />} />
            <Route path="/student/workout/active" element={<ActiveWorkout />} />
            <Route path="/" element={<Navigate to="/login" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
