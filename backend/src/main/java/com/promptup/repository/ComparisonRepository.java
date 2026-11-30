package com.promptup.repository;

import com.promptup.model.Comparison;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ComparisonRepository extends JpaRepository<Comparison, Long> {
    List<Comparison> findTop30ByOrderByCreatedAtDesc();
}
