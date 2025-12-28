import {Component, EventEmitter, OnDestroy, OnInit, Output} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslatePipe } from '../../pipe/translate.pipe';
import { ButtonComponent } from '../../components/button/button.component';
import {DashboardTeamOverview} from '../../models/dashboard.model';
import {DashboardService} from '../../services/dashboard.service';
import {Subscription} from 'rxjs';

@Component({
  selector: 'app-dashboard-teams-section',
  standalone: true,
  imports: [CommonModule, TranslatePipe, ButtonComponent],
  templateUrl: './dashboard-teams-section.component.html'
})
export class DashboardTeamsSectionComponent implements OnInit, OnDestroy {
  teamsList: DashboardTeamOverview[] = [];
  isLoading = true;
  @Output() createTeam = new EventEmitter<void>();
  private subscription?: Subscription;
  private loadingSubscription?: Subscription;

  constructor(private router: Router, private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.subscription = this.dashboardService.teams$.subscribe(teams => {
      this.teamsList = teams;
    });
    this.loadingSubscription = this.dashboardService.isTeamsLoading$.subscribe(isLoading => {
      this.isLoading = isLoading;
    });
    this.dashboardService.loadTeams();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    this.loadingSubscription?.unsubscribe();
  }

  navigateToTeam(teamId: string) {
    this.router.navigate(['/dashboard', 'teams', teamId, 'overview']);
  }

  onCreateClick(event: Event) {
    event.stopPropagation();
    this.createTeam.emit();
  }

  refreshTeams(): void {
    this.dashboardService.loadTeams(true);
  }

}
