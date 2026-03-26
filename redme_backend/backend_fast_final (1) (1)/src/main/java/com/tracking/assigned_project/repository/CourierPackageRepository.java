package com.tracking.assigned_project.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;
import com.tracking.assigned_project.model.CourierPackage;

public interface CourierPackageRepository extends JpaRepository<CourierPackage, Long> {

    Optional<CourierPackage> findByTrackingId(String trackingId);
    List<CourierPackage> findByAssignedDeliveryPersonId(Long assignedDeliveryPersonId);
    List<CourierPackage> findByAddedByEmployeeId(Long addedByEmployeeId);

 
    @Modifying @Transactional
    @Query("UPDATE CourierPackage c SET c.status = :status WHERE c.id = :id")
    int updateStatusById(@Param("id") Long id, @Param("status") String status);

   
    @Modifying @Transactional
    @Query("UPDATE CourierPackage c SET c.assignedDeliveryPersonId = :dpId, c.status = 'Assigned' WHERE c.id = :id")
    int assignDeliveryPerson(@Param("id") Long id, @Param("dpId") Long dpId);
}
