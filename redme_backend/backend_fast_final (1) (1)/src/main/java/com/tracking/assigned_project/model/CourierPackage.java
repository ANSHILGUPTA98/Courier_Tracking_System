package com.tracking.assigned_project.model;

import java.time.LocalDateTime;
import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "courier_package", indexes = {
    @Index(name = "idx_tracking_id", columnList = "trackingId"),
    @Index(name = "idx_delivery_person", columnList = "assignedDeliveryPersonId"),
    @Index(name = "idx_employee", columnList = "addedByEmployeeId")
})
public class CourierPackage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 20)
    private String trackingId;

    private String senderName;
    private String receiverName;
    private String flatNo;
    private String area;
    private String landmark;
    private String city;
    private String state;
    private String pincode;
    private String receiverPhone;
    private String status;
    private Long assignedDeliveryPersonId;
    private Long addedByEmployeeId;
    private LocalDateTime createdAt;
}