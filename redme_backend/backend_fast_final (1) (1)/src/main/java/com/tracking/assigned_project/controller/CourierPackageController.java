package com.tracking.assigned_project.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.tracking.assigned_project.model.CourierPackage;
import com.tracking.assigned_project.service.CourierPackageService;

@CrossOrigin(
    origins = "http://localhost:4200",
    allowedHeaders = "*",
    methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT,
               RequestMethod.DELETE, RequestMethod.OPTIONS},
    maxAge = 3600  // cache preflight for 1 hour - browser won't send OPTIONS again
)
@RestController
@RequestMapping("/courier")
public class CourierPackageController {

    @Autowired
    private CourierPackageService courierPackageService;

    @PostMapping("/add")
    public ResponseEntity<CourierPackage> addCourier(@RequestBody CourierPackage courierPackage) {
        return ResponseEntity.ok(courierPackageService.addCourier(courierPackage));
    }

    @PutMapping("/edit/{courierId}")
    public ResponseEntity<CourierPackage> editCourier(@PathVariable Long courierId, @RequestBody CourierPackage updatedData) {
        return ResponseEntity.ok(courierPackageService.editCourier(courierId, updatedData));
    }

    @PutMapping("/assign/{courierId}/{deliveryPersonId}")
    public ResponseEntity<CourierPackage> assignDeliveryPerson(@PathVariable Long courierId, @PathVariable Long deliveryPersonId) {
        return ResponseEntity.ok(courierPackageService.assignDeliveryPerson(courierId, deliveryPersonId));
    }

    @GetMapping("/my-couriers/{employeeId}")
    public List<CourierPackage> getCouriersByEmployee(@PathVariable Long employeeId) {
        return courierPackageService.getCouriersByEmployee(employeeId);
    }

    @GetMapping("/assigned/{deliveryPersonId}")
    public List<CourierPackage> getAssignedCouriers(@PathVariable Long deliveryPersonId) {
        return courierPackageService.getAssignedCouriers(deliveryPersonId);
    }

    @PutMapping("/status/{courierId}")
    public ResponseEntity<CourierPackage> updateStatus(@PathVariable Long courierId, @RequestParam String status) {
        return ResponseEntity.ok(courierPackageService.updateStatus(courierId, status));
    }

    @GetMapping("/track/{trackingId}")
    public ResponseEntity<?> trackCourier(@PathVariable String trackingId) {
        Optional<CourierPackage> courier = courierPackageService.trackCourier(trackingId);
        if (courier.isPresent()) return ResponseEntity.ok(courier.get());
        return ResponseEntity.status(404).body("No courier found: " + trackingId);
    }

    @GetMapping("/all")
    public List<CourierPackage> getAllCouriers() {
        return courierPackageService.getAllCouriers();
    }
}
