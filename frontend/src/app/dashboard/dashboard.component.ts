import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Incident {
  id: number;
  title: string;
  address: string;
  description: string;
  date: string;
  time: string;
  author: string;
  status: 'open' | 'processing' | 'resolved';
  image: string;
}

interface HelpRequest {
  id: number;
  user: string;
  description: string;
  avatar: string;
  status: 'pending' | 'accepted' | 'rejected';
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent {

  selectedIncidentId = 1;

  incidents: Incident[] = [
    {
      id: 1,
      title: 'Car accident on main road',
      address: 'Baltijos pr., Klaipeda',
      description: 'Two vehicles collided. Traffic is currently restricted.',
      date: '23.12.2026',
      time: '13:24',
      author: 'Andrew Smith',
      status: 'open',
      image: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?w=600'
    },
    {
      id: 2,
      title: 'Flat tire',
      address: 'Taikos pr., Klaipeda',
      description: 'A damaged tire. Assistance with replacement is needed.',
      date: '23.12.2026',
      time: '11:50',
      author: 'John Peterson',
      status: 'processing',
      image: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=600'
    },
    {
      id: 3,
      title: 'Fallen tree',
      address: 'Liepojos g., Klaipeda',
      description: 'A fallen tree is partially blocking the road.',
      date: '23.12.2026',
      time: '10:17',
      author: 'Peter Johnson',
      status: 'resolved',
      image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=600'
    },
    {
      id: 4,
      title: 'Vehicle breakdown',
      address: 'A1 Highway, 27 km',
      description: 'Vehicle stopped due to a technical failure.',
      date: '23.12.2026',
      time: '08:45',
      author: 'Max K.',
      status: 'processing',
      image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=600'
    }
  ];

  helpRequests: HelpRequest[] = [
    {
      id: 1,
      user: 'Peter Johnson',
      description: 'Tow truck assistance needed',
      avatar: 'https://i.pravatar.cc/100?img=12',
      status: 'pending'
    },
    {
      id: 2,
      user: 'John Peterson',
      description: 'Need help changing a tire',
      avatar: 'https://i.pravatar.cc/100?img=13',
      status: 'pending'
    }
  ];

  get selectedIncident(): Incident | undefined {
    return this.incidents.find(
      incident => incident.id === this.selectedIncidentId
    );
  }

  get pendingRequests(): HelpRequest[] {
    return this.helpRequests.filter(
      request => request.status === 'pending'
    );
  }

  selectIncident(id: number): void {
    this.selectedIncidentId = id;
  }

  createHelpRequest(): void {
    alert('Open help request form');
  }

  acceptRequest(request: HelpRequest): void {
    request.status = 'accepted';
  }

  rejectRequest(request: HelpRequest): void {
    request.status = 'rejected';
  }

  editIncident(incident: Incident): void {
    alert(`Editing incident #${incident.id}`);
  }

  deleteIncident(incident: Incident): void {
    if (confirm('Are you sure you want to delete this incident?')) {
      this.incidents = this.incidents.filter(
        item => item.id !== incident.id
      );

      if (this.selectedIncidentId === incident.id) {
        this.selectedIncidentId = this.incidents[0]?.id ?? 0;
      }
    }
  }

  closeIncident(incident: Incident): void {
    incident.status = 'resolved';
  }

  getStatusLabel(status: Incident['status']): string {
    const labels = {
      open: 'Open',
      processing: 'In progress',
      resolved: 'Resolved'
    };

    return labels[status];
  }

  getStatusClass(status: Incident['status']): string {
    const classes = {
      open: 'bg-red-100 text-red-600',
      processing: 'bg-blue-100 text-blue-600',
      resolved: 'bg-green-100 text-green-600'
    };

    return classes[status];
  }
}
