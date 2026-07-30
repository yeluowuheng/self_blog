package com.myspace.site;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import com.myspace.site.config.AdminProperties;
import com.myspace.site.config.NotificationProperties;
import com.myspace.site.config.RateLimitProperties;

@SpringBootApplication
@MapperScan("com.myspace.site.mapper")
@EnableConfigurationProperties({RateLimitProperties.class, AdminProperties.class, NotificationProperties.class})
public class MySpaceApplication {

    public static void main(String[] args) {
        SpringApplication.run(MySpaceApplication.class, args);
    }
}
