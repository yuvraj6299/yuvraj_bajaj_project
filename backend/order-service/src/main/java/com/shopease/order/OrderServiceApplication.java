package com.shopease.order;
import org.springframework.boot.*; import org.springframework.boot.autoconfigure.*; import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
@SpringBootApplication @EnableDiscoveryClient public class OrderServiceApplication { public static void main(String[] args){SpringApplication.run(OrderServiceApplication.class,args);} }