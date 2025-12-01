import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { WardService } from '../../services/ward';
import { GeminiService } from '../../services/gemini';

@Component({
  selector: 'app-ward-detail',
  templateUrl: './ward-detail.page.html',
  styleUrls: ['./ward-detail.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class WardDetailPage implements OnInit {
  wardNumber: number = 0;
  ward: any = null;
  facilities: any[] = [];
  geminiAnalysis: string = '';
  loading: boolean = false;

  facilityTypes = {
    schools: 0,
    police: 0,
    fire: 0,
    healthcare: 0
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private wardService: WardService,
    private geminiService: GeminiService
  ) {}

  ngOnInit() {
    const wardNum = this.route.snapshot.paramMap.get('wardNumber');
    this.wardNumber = wardNum ? parseInt(wardNum) : 0;

    console.log('Loading ward detail for ward:', this.wardNumber);

    this.loadWardData();
  }

  loadWardData() {
    this.wardService.getWardByNumber(this.wardNumber).subscribe({
      next: (ward) => {
        this.ward = ward;
        console.log('Ward loaded:', ward);
        this.loadFacilities();
      },
      error: (err) => {
        console.error('Error loading ward:', err);
        alert('Error loading ward data');
      }
    });
  }

  loadFacilities() {
    this.wardService.getWardFacilities(this.wardNumber).subscribe({
      next: (facilities) => {
        this.facilities = facilities;
        console.log('Facilities loaded:', facilities);

        // Count facility types
        this.facilityTypes = {
          schools: 0,
          police: 0,
          fire: 0,
          healthcare: 0
        };

        facilities.forEach((f: any) => {
          if (f.type === 'school') this.facilityTypes.schools++;
          if (f.type === 'police') this.facilityTypes.police++;
          if (f.type === 'fire') this.facilityTypes.fire++;
          if (f.type === 'healthcare') this.facilityTypes.healthcare++;
        });

        this.getAIAnalysis();
      },
      error: (err) => {
        console.error('Error loading facilities:', err);
      }
    });
  }

  // Get facilities by type
  getFacilitiesByType(type: string): any[] {
    return this.facilities.filter(f => f.type === type);
  }

  // Get maximum number of rows needed for the table
  getMaxRows(): number[] {
    const max = Math.max(
      this.getFacilitiesByType('school').length,
      this.getFacilitiesByType('police').length,
      this.getFacilitiesByType('fire').length,
      this.getFacilitiesByType('healthcare').length
    );
    return Array(max).fill(0).map((_, i) => i);
  }

  // Get facility OBJECT by type and index (returns full facility object, not just name)
  getFacilityObjectByIndex(type: string, index: number): any {
    const facilities = this.getFacilitiesByType(type);
    return facilities[index] || null;
  }

  // Show facility on map
  showFacilityOnMap(facility: any) {
    if (!facility || !facility.location) {
      console.error('Facility has no location data');
      return;
    }

    console.log('Navigating to map with facility:', facility);

    // Navigate to map with facility coordinates as query params
    this.router.navigate(['/map'], {
      queryParams: {
        facilityLat: facility.location.coordinates[1],
        facilityLng: facility.location.coordinates[0],
        facilityName: facility.name,
        facilityType: facility.type
      }
    });
  }

  getAIAnalysis() {
    this.loading = true;

    this.geminiService.analyzeWard(this.wardNumber, this.facilities).subscribe({
      next: (result) => {
        this.geminiAnalysis = result.analysis;
        this.loading = false;
      },
      error: (err) => {
        console.error('Gemini error:', err);
        this.geminiAnalysis = 'Error getting AI analysis. Check your API key.';
        this.loading = false;
      }
    });
  }

  goBack() {
    this.router.navigate(['/map']);
  }
}