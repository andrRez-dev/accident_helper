import { Component, PLATFORM_ID, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '@/app/services/auth-service';
import { Router } from '@angular/router';
import { isPlatformBrowser } from '@angular/common';
import { inject, ChangeDetectorRef } from '@angular/core';
import { ApiResponse } from '@/app/models/ApiResponse';
import { ApiService } from '@/app/services/api-service';
import { HelpRequest } from '@/app/models/HelpRequest';
import { Incident } from '@/app/models/Incident';
import { AddIncidentModalComponent } from '../add_incident-modal/add-incident-modal.component';
import { ErrorModal } from '../error-modal/error-modal.component';
import { HttpResponse } from '@angular/common/http';
import { subscribe } from 'node:diagnostics_channel';
import { NetworkResources } from 'node:inspector/promises';

interface editIncident {
  id: number,
  type_id: number,
  description: string,
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, AddIncidentModalComponent, ErrorModal],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})

export class DashboardComponent {

  private readonly platformId = inject(PLATFORM_ID);
  user_id = localStorage.getItem('user_id');
  user_name = localStorage.getItem('user_name');
  user_email = localStorage.getItem('user_email');
  apiService = inject(ApiService);
  errorMessage = signal<string | null>(null);
  isSendingRequest = signal(false);
  selectedIncidentId : number = 0;

  incidents = signal<Incident[]>([]);
  isModalOpen = signal(false);
  isModalForEditing = signal(false);
  editingData = signal<editIncident | null>(null);

  showOnlyMyIncidents = signal<boolean>(false);


  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      if (!this.authService.isLoggedIn()) {
        this.router.navigate(['/login']);
      }
    }
  }
  constructor(private authService:AuthService, private router:Router){
    //Receive incidents and help requests
    this.apiService.sendRequestToApi('accidents', "GET").subscribe({
      next: (response : ApiResponse<Incident[]>) => {
        this.incidents.set(response.data ?? []);
         console.log(this.incidents());
      },
      error: (err) => {
        const msg = err?.error?.message ?? 'Something went wrong. Please try again.';
        this.errorMessage.set(msg);
        console.error('Error:', err);
      }
    });
  }

  get selectedIncident(): Incident | undefined {
    return this.incidents().find(
      incident => incident.id === this.selectedIncidentId
    );
  }

  pendingRequests(incident_id : number): HelpRequest[] | undefined {
    return this.incidents().flatMap(incident => incident.help_requests ?? []).filter(
      request => request.status != 'rejected' && request.inc_id === incident_id
    );
  }
  loadIncidents():void{
    this.apiService.sendRequestToApi('accidents', "GET").subscribe({
      next: (response : ApiResponse<Incident[]>) => {
        this.incidents.set([]);
        this.incidents.set(response.data ?? []);
         console.log(this.incidents());
      },
      error: (err) => {
        const msg = err?.error?.message ?? 'Something went wrong. Please try again.';
        this.errorMessage.set(msg);
        console.error('Error:', err);
      }
    });
  }

  filteredIncidents = computed(() => {
    const list = this.incidents();
    if (!this.showOnlyMyIncidents()) {
      return list;
    }
    const currentUserId = Number(this.user_id);
    return list.filter(incident => Number(incident.author.id) === currentUserId);
  });

  selectIncident(id: number): void {
    this.selectedIncidentId = id;
  }

  createIncident() : void{
    this.isModalForEditing.set(false);
    this.editingData.set(null)
    this.isModalOpen.set(true)
  }

  sendHelpRequest(incident : Incident): void {
    if (this.isSendingRequest()) return;

    this.isSendingRequest.set(true);

    this.apiService.sendRequestToApi(`request/${incident.id}`, 'POST', {}).subscribe({
      next: (response : ApiResponse) => {
        if (response.message == 'Successfull') {
          const newRequest: HelpRequest = {
            ...response.data,
            inc_id: Number(response.data.inc_id),
            user_name: response.data.user_name ?? this.user_name ?? '',
          };
          this.incidents.update(list =>
            list.map(item =>
              item.id === incident.id
                ? {
                    ...item,
                    help_requests: [...(item.help_requests ?? []), newRequest],
                  }
                : item
            )
          );
        }
        this.isSendingRequest.set(false);
      },
      error: (err) => {
        const msg = err?.error?.message ?? 'Failed to send request. Please try again.';
        this.errorMessage.set(msg);
        this.isSendingRequest.set(false);
      },
    });
  }

  acceptRequest(request: HelpRequest): void {
    this.apiService.sendRequestToApi(`request/${request.id}/answer`, "POST", {
      status: "accepted"
    }).subscribe({
      next: (response : ApiResponse) => {
        if(response.message === 'Successfull'){
          this.incidents.update(list =>
            list.map(incident =>
              incident.id === request.inc_id
                ? {
                    ...incident,
                    help_requests: (incident.help_requests ?? []).map(req =>
                      req.id === request.id ? { ...req, status: 'accepted' as const} : req
                    ),
                  }
                : incident
            )
          );
        }
      },
      error: (err) => {
        const msg = err?.error?.message ?? 'Something went wrong. Please try again.';
        this.errorMessage.set(msg);
        console.error('Error:', err);
      }
    });
  }

  rejectRequest(request: HelpRequest): void {
    this.apiService.sendRequestToApi(`request/${request.id}/answer`, "POST", {
      status: "rejected"
    }).subscribe({
      next: (response : ApiResponse) => {
        if(response.message === 'Successfull'){
          this.incidents.update(list =>
            list.map(incident =>
              incident.id === request.inc_id
                ? {
                    ...incident,
                    help_requests: (incident.help_requests ?? []).map(req =>
                      req.id === request.id ? { ...req, status: 'rejected' as const} : req
                    ),
                  }
                : incident
            )
          );
        }
      },
      error: (err) => {
        const msg = err?.error?.message ?? 'Something went wrong. Please try again.';
        this.errorMessage.set(msg);
        console.error('Error:', err);
      }
    });
  }

  completeRequest(request: HelpRequest) : void{
    this.apiService.sendRequestToApi(`request/${request.id}/answer`, "POST", {
      status: "completed"
    }).subscribe({
      next: (response : ApiResponse) => {
        if(response.message === 'Successfull'){
          this.incidents.update(list =>
            list.map(incident =>
              incident.id === request.inc_id
                ? {
                    ...incident,
                    is_active: false,
                    help_requests: (incident.help_requests ?? []).map(req =>
                      req.id === request.id ? { ...req, status: 'completed' as const} : req
                    ),
                  }
                : incident
            )
          );
        }
      },
      error: (err) => {
        const msg = err?.error?.message ?? 'Something went wrong. Please try again.';
        this.errorMessage.set(msg);
        console.error('Error:', err);
      }
    });
  }

  editIncident(incident: Incident): void {
    this.isModalForEditing.set(true);
    this.editingData.set({
      id: incident.id,
      type_id: incident.type_id,
      description: incident.description
    })
    this.isModalOpen.set(true)
  }

  closeIncident(incident: Incident): void {
    this.apiService.sendRequestToApi(`accident/${incident.id}/close`, "POST", {}).subscribe({
      next: (response : ApiResponse) => {
        if(response.message === 'Successfull'){
          this.incidents.update(list => 
            list.map(item => 
              item.id === incident.id
              ? {...item, is_active:false}
              : item
            )
          )
        }
      },
      error: (err) => {
        const msg = err?.error?.message ?? 'Something went wrong. Please try again.';
        this.errorMessage.set(msg);
        console.error('Error:', err);
      }
    });
  }

  getStatusLabel(status: Incident['is_active']): string {
    if(status){
      return "Active";
    }

    return "No active";
  }

  getStatusClass(status: Incident['is_active']): string {
    if(status){
      return 'bg-green-100 text-green-600';
    }
    return 'bg-red-100 text-red-600';
  }

  logout(){
    this.authService.logout();
    this.router.navigate(['login']);
  }
}
