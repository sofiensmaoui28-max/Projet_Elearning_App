package com.elearning.repository;

import com.elearning.model.Module;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ModuleRepository extends JpaRepository<Module, Integer> {
    List<Module> findByCourseIdOrderByOrderIndex(Integer courseId);
    long countByCourseId(Integer courseId);
}
