package com.tracking.assigned_project.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.tracking.assigned_project.model.CourierPackage;
import com.tracking.assigned_project.repository.CourierPackageRepository;

@Service
public class CourierPackageService {

    @Autowired
    private CourierPackageRepository repo;

    public CourierPackage addCourier(CourierPackage c) {
        c.setTrackingId("TRK-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        c.setStatus("Booked");
        c.setCreatedAt(LocalDateTime.now());
        return repo.save(c);
    }

    public List<CourierPackage> getAllCouriers() { return repo.findAll(); }

    // Uses indexed column - fast lookup
    public Optional<CourierPackage> trackCourier(String trackingId) {
        return repo.findByTrackingId(trackingId);
    }

    // Single UPDATE query - no fetch
    public CourierPackage updateStatus(Long id, String status) {
        int updated = repo.updateStatusById(id, status);
        if (updated == 0) throw new RuntimeException("Courier not found: " + id);
        return repo.findById(id).orElseThrow();
    }

    // Single UPDATE query - no fetch
    public CourierPackage assignDeliveryPerson(Long id, Long dpId) {
        repo.assignDeliveryPerson(id, dpId);
        return repo.findById(id).orElseThrow();
    }

    public List<CourierPackage> getAssignedCouriers(Long dpId) {
        return repo.findByAssignedDeliveryPersonId(dpId);
    }

    public List<CourierPackage> getCouriersByEmployee(Long empId) {
        return repo.findByAddedByEmployeeId(empId);
    }

    public CourierPackage editCourier(Long id, CourierPackage u) {
        CourierPackage e = repo.findById(id).orElseThrow(() -> new RuntimeException("Courier not found: " + id));
        if (u.getSenderName()    != null) e.setSenderName(u.getSenderName());
        if (u.getReceiverName()  != null) e.setReceiverName(u.getReceiverName());
        if (u.getFlatNo()        != null) e.setFlatNo(u.getFlatNo());
        if (u.getArea()          != null) e.setArea(u.getArea());
        if (u.getLandmark()      != null) e.setLandmark(u.getLandmark());
        if (u.getCity()          != null) e.setCity(u.getCity());
        if (u.getState()         != null) e.setState(u.getState());
        if (u.getPincode()       != null) e.setPincode(u.getPincode());
        if (u.getReceiverPhone() != null) e.setReceiverPhone(u.getReceiverPhone());
        return repo.save(e);
    }
}
