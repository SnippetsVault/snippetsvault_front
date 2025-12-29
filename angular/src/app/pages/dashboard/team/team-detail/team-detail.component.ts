import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {TeamService} from '../../../../services/team.service';
import {TeamDetail} from '../../../../models/team.model';
import {ButtonComponent} from '../../../../components/button/button.component';
import {LabelComponent} from '../../../../components/label/label.component';
import {TranslatePipe} from '../../../../pipe/translate.pipe';

@Component({
  selector: 'app-team-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ButtonComponent, LabelComponent, TranslatePipe],
  templateUrl: './team-detail.component.html'
})
export class TeamDetailComponent implements OnInit {
  team: TeamDetail | null = null;
  loading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private teamService: TeamService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.teamService.getTeam(id).subscribe({
        next: (team) => {
          this.team = team;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.router.navigate(['/dashboard']);
        }
      });
    }
  }
}
