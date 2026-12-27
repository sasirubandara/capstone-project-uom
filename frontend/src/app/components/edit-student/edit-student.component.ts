import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router, NavigationExtras } from '@angular/router';
import {AppServiceService} from '../../app-service.service';

@Component({
  standalone: false,
  selector: 'app-edit-student',
  templateUrl: './edit-student.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./edit-student.component.css']
})
export class EditStudentComponent implements OnInit {

  studentData: any;


  constructor(private service : AppServiceService, private router: Router) { }

  navigation = this.router.getCurrentNavigation();

  ngOnInit(): void {
    this.getStudentData();
  }

  getStudentData(){
    let student = {
      id : this.navigation.extras.state.id
    }
    this.service.getOneStudentData(student).subscribe((response)=>{
      this.studentData = response[0];
    },(error)=>{
      console.log('ERROR - ', error)
    })
  }

  editStudent(values){
    values.id = this.navigation.extras.state.id;
    this.service.editStudent(values).subscribe((response)=>{
      this.studentData = response[0];
    },(error)=>{
      console.log('ERROR - ', error)
    })
  }

}
