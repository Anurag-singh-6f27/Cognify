package com.LearningPlatform.main.auth.repository;

import com.LearningPlatform.main.auth.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    @Query("""
           SELECT u
           FROM User u
           WHERE u.role = com.LearningPlatform.main.auth.model.Role.STUDENT
             AND (
                 LOWER(u.name) LIKE LOWER(CONCAT('%', :query, '%'))
                 OR LOWER(u.email) LIKE LOWER(CONCAT('%', :query, '%'))
             )
           """)
    List<User> searchStudents(@Param("query") String query);
}