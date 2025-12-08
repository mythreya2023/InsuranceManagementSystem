package com.Polizen.Notification.repository;

import com.Polizen.Notification.entity.Notification;
import com.Polizen.Notification.enums.NotificationType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    @Query("SELECT n FROM Notification n WHERE n.notifyTo = :userId OR n.notifyTo = 'ALL' OR n.notifyTo = :role ORDER BY n.timeStamp DESC")
    Page<Notification> findNotificationsForUser(@Param("userId") String userId, @Param("role") String role, Pageable pageable);

    @Query("SELECT n FROM Notification n WHERE n.notifyFrom = :fromUserId ORDER BY n.timeStamp DESC")
    Page<Notification> findNotificationsFromUser(@Param("fromUserId") Long fromUserId, Pageable pageable);

    Page<Notification> findByTypeOrderByTimeStampDesc(NotificationType type, Pageable pageable);

    List<Notification> findByNotifyToAndIsSeenFalse(String notifyTo);

    Long countByNotifyToAndIsSeenFalse(String notifyTo);

    @Query("SELECT n FROM Notification n WHERE n.notifyFrom = :from OR n.notifyTo = :toId")
    Page<Notification> findByNotifyFromOrNotifyTo(@Param("from") Long from, @Param("toId") String toId, Pageable pageable);

}
