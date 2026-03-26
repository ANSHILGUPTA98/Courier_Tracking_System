import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class User {

  private baseUrl = "http://localhost:8181/users";

  constructor(private http: HttpClient) {}

  login(data: any) {
    return this.http.post(this.baseUrl + "/login", data);
  }

  logout(sessionId: any) {
    return this.http.post(
      this.baseUrl + "/logout/" + sessionId,
      {},
      { responseType: 'text' }
    );
  }

  updateUserRole(userId: any, role: any, adminEmail: any) {
    return this.http.put(
      this.baseUrl + "/update-role/" + userId + "?role=" + role + "&adminEmail=" + adminEmail,
      {},
      { responseType: 'text' }
    );
  }

  updateUser(userId: any, data: any, adminEmail: any) {
    return this.http.put(
      this.baseUrl + "/update/" + userId + "?adminEmail=" + adminEmail,
      data,
      { responseType: 'text' }
    );
  }

  checkSession(sessionId: any) {
    return this.http.get(this.baseUrl + "/session/check/" + sessionId);
  }

  addUser(data: any, adminEmail: any) {
    return this.http.post(this.baseUrl + "/add?adminEmail=" + adminEmail, data);
  }

  deleteUserById(userId: any, adminEmail: any) {
    return this.http.delete(
      this.baseUrl + "/delete/" + userId + "?adminEmail=" + adminEmail,
      { responseType: 'text' }
    );
  }

  getSessions() {
    return this.http.get(this.baseUrl + "/sessions");
  }

  getAllUsers() {
    return this.http.get(this.baseUrl + "/all");
  }

  getDeliveryPersons() {
    return this.http.get(this.baseUrl + "/delivery-persons");
  }
}