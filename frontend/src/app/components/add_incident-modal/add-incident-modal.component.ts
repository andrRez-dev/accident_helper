import { Component, inject, input, output, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '@/app/services/api-service';
import { ApiResponse } from '@/app/models/ApiResponse';
import { IncidentType } from '@/app/models/IncidentType';
import { ErrorModal } from '../error-modal/error-modal.component';

interface editIncident {
  id: number,
  type_id: number,
  description: string,
}

@Component({
  selector: 'app-add-incident-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, ErrorModal],
  templateUrl: './add-incident-modal.component.html',
})
export class AddIncidentModalComponent {
  private apiService = inject(ApiService);
  private errorMessage = signal<string | null>(null);

  isOpen = input.required<boolean>();
  isEditing = input.required<boolean>();
  editingIncident = input.required<editIncident | null>();
  incidentTypes = signal<IncidentType[]>([]);

  closed = output<void>();
  incidentCreated = output<void>();

  isLocating = signal(false);
  isSubmitting = signal(false);
  locationError = signal<string | null>(null);
  photoPreview = signal<string | null>(null);
  selectedPhoto: File | null = null;

  newIncident = {
    id: null as number | null,
    type_id: null as number | null,
    description: '',
    lat: null as number | null,
    long: null as number | null,
  };

  constructor() {
    this.apiService.sendRequestToApi('accident_form', "GET").subscribe({
      next: (response : ApiResponse<IncidentType[]>) => {
        this.incidentTypes.set(response.data ?? []);
        console.log(this.incidentTypes());
      },
      error: (err) => {
        const msg = err?.error?.message ?? 'Something went wrong. Please try again.';
        this.errorMessage.set(msg);
        console.error('Error:', err);
      }
    });

    effect(() => {
      console.log('editing type_id:', this.editingIncident()?.type_id, typeof this.editingIncident()?.type_id);
      console.log('types:', this.incidentTypes().map(t => ({ id: t.id, type: typeof t.id })));
      if (!this.isOpen()) {
        return
      }

      const editing = this.editingIncident();
      if(editing){
        this.newIncident.id = editing.id;
        this.newIncident.type_id = editing.type_id;
        this.newIncident.description = editing.description;
      }
      else{
        this.resetForm();
        this.detectLocation();
      }
    });
  }

  close() {
    this.closed.emit();
  }

  detectLocation() {
    if (!navigator.geolocation) {
      this.locationError.set('Geolocation is not supported by your browser.');
      return;
    }

    this.isLocating.set(true);
    this.locationError.set(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.newIncident.lat = position.coords.latitude;
        this.newIncident.long = position.coords.longitude;
        this.isLocating.set(false);
      },
      () => {
        this.locationError.set('Unable to retrieve your location. Please allow location access.');
        this.isLocating.set(false);
      }
    );
  }

  onPhotoSelected(event: Event) {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0];
    if (!file) return;

    this.selectedPhoto = file;
    const reader = new FileReader();
    reader.onload = () => this.photoPreview.set(reader.result as string);
    reader.readAsDataURL(file);
  }

  removePhoto() {
    this.selectedPhoto = null;
    this.photoPreview.set(null);
  }

  submitIncident() {
    if (this.newIncident.type_id === null || !this.newIncident.description.trim()) return;

    const formData = new FormData();
    formData.append('type_id', String(this.newIncident.type_id));
    formData.append('description', this.newIncident.description.trim());
    if (this.newIncident.lat !== null) formData.append('lat', String(this.newIncident.lat));
    if (this.newIncident.long !== null) formData.append('long', String(this.newIncident.long));
    if (this.selectedPhoto) formData.append('photo', this.selectedPhoto);

    this.isSubmitting.set(true);

    if(this.isEditing()){
      formData.append('_method', 'PUT');
      this.apiService.sendRequestToApi(`accident/${this.newIncident.id}`, 'POST', formData).subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.resetForm();
          this.incidentCreated.emit();
          this.close();
        },
        error: (err) => {
          const msg = err?.error?.message ?? 'Something went wrong. Please try again.';
          this.errorMessage.set(msg);
          console.error('Error creating incident:', err);
          this.isSubmitting.set(false);
        },
      });
    }
    else{
      this.apiService.sendRequestToApi('accident', 'POST', formData).subscribe({
        next: () => {
          this.isSubmitting.set(false);
          this.resetForm();
          this.incidentCreated.emit();
          this.close();
        },
        error: (err) => {
          const msg = err?.error?.message ?? 'Something went wrong. Please try again.';
          this.errorMessage.set(msg);
          console.error('Error creating incident:', err);
          this.isSubmitting.set(false);
        },
      });
    }
  }

  private resetForm() {
    this.newIncident = { id: null, type_id: null, description: '', lat: null, long: null };
    this.removePhoto();
    this.locationError.set(null);
  }
}