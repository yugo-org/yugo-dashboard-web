import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { YugoDashboardShell } from './shell';

@Component({
  selector: 'yugo-central-dashboard',
  imports: [CommonModule, YugoDashboardShell],
  templateUrl: './dashboard.html',
})
export default class CentralDashboard {}
