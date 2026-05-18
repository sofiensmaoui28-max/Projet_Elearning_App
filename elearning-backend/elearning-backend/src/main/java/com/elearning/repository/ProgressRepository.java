package com.elearning.repository;

import com.elearning.model.Progress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProgressRepository extends JpaRepository<Progress, Integer> {

    List<Progress> findByEnrollmentId(Integer enrollmentId);

    Optional<Progress> findByEnrollmentIdAndModuleId(Integer enrollmentId, Integer moduleId);

    @Query("SELECT COUNT(p) FROM Progress p WHERE p.enrollment.id = :eid AND p.isCompleted = true")
    long countCompleted(@Param("eid") Integer enrollmentId);
}
