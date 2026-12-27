import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AddNewStudentComponent } from './components/add-new-student/add-new-student.component';
import { AddNewTeacherComponent } from './components/add-new-teacher/add-new-teacher.component';
import { EditStudentComponent } from './components/edit-student/edit-student.component';
import { EditTeacherComponent } from './components/edit-teacher/edit-teacher.component';
import { StudentTableComponent } from './components/student-table/student-table.component';
import { TeacherTableComponent } from './components/teacher-table/teacher-table.component';


const routes: Routes = [
  { path: '', title: 'Teachers | School Records', component: TeacherTableComponent },
  { path: 'student', title: 'Students | School Records', component: StudentTableComponent },
  { path: 'addTeacher', title: 'Add Teacher | School Records', component: AddNewTeacherComponent },
  { path: 'addStudent', title: 'Add Student | School Records', component: AddNewStudentComponent },
  { path: 'editStudent', title: 'Edit Student | School Records', component: EditStudentComponent },
  { path: 'editTeacher', title: 'Edit Teacher | School Records', component: EditTeacherComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
