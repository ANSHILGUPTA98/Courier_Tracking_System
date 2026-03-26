import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class Courier {

  private baseUrl = "http://localhost:8181/courier";

  constructor(private http: HttpClient) {}

  addCourier(data: any) {
    return this.http.post(this.baseUrl + "/add", data);
  }

  editCourier(courierId: any, data: any) {
    return this.http.put(this.baseUrl + "/edit/" + courierId, data);
  }

  trackCourier(trackingId: any) {
    return this.http.get(this.baseUrl + "/track/" + trackingId);
  }

  updateStatus(courierId: any, status: any) {
    return this.http.put(this.baseUrl + "/status/" + courierId + "?status=" + status, {});
  }

  assignDeliveryPerson(courierId: any, deliveryPersonId: any) {
    return this.http.put(this.baseUrl + "/assign/" + courierId + "/" + deliveryPersonId, {});
  }

  getAssignedCouriers(deliveryPersonId: any) {
    return this.http.get(this.baseUrl + "/assigned/" + deliveryPersonId);
  }

  getAllCouriers() {
    return this.http.get(this.baseUrl + "/all");
  }

  getMyCouriers(employeeId: any) {
    return this.http.get(this.baseUrl + "/my-couriers/" + employeeId);
  }
}
