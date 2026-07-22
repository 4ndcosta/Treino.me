export type UserRole = 'admin' | 'student';

export interface UserProfile {
  uid: string;
  email: string;
  role: UserRole;
  name: string;
}

export interface StudentProfile {
  id: string; // usually same as uid
  personalId: string;
  dateOfBirth: string;
  gender: string;
  height: number;
  initialWeight: number;
  status: 'active' | 'inactive' | 'pending';
  objective: string;
  level: 'INICIANTE' | 'INTERMEDIÁRIO' | 'AVANÇADO';
  startDate?: any;
  updatedAt: any;
  name?: string; // joined from users
  email?: string; // joined from users
}

export interface Assessment {
  id: string;
  studentId: string;
  personalId: string;
  objective: string;
  experience: string;
  daysPerWeek: number;
  timePerWorkout: number;
  location: string;
  equipments: string[];
  limitations?: string;
  routine: string;
  priority: string;
  details?: string;
  status: 'pending' | 'reviewed';
  createdAt: any;
}

export interface Exercise {
  id: string;
  personalId: string;
  name: string;
  category: string;
  primaryMuscle: string;
  secondaryMuscles?: string[];
  equipment?: string;
  level?: string;
  description?: string;
  instructions?: string;
  commonErrors?: string;
  mediaUrl?: string;
}

export interface WorkoutExercise {
  id?: string;
  exerciseId: string;
  exerciseName?: string;
  sets: number;
  reps: string;
  rest: number;
  suggestedLoad?: string;
  observation?: string;
  order: number;
}

export interface WorkoutDay {
  id?: string;
  name: string;
  muscleGroups: string[];
  exercises: WorkoutExercise[];
  order: number;
}

export interface Workout {
  id: string;
  studentId: string;
  personalId: string;
  name: string;
  objective: string;
  level: string;
  frequency: number;
  status: 'draft' | 'published';
  days?: WorkoutDay[];
  createdAt: any;
  updatedAt: any;
}

export interface Progress {
  id: string;
  studentId: string;
  date: any;
  weight?: number;
  chest?: number;
  arm?: number;
  waist?: number;
  hips?: number;
  thigh?: number;
  calf?: number;
}
