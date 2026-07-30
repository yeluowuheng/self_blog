package com.myspace.site.service;

import com.myspace.site.entity.Message;

public interface MessageNotificationService {

    void notifyPendingMessage(Message message);
}
