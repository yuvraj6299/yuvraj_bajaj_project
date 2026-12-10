package com.shopease.payment;
import org.springframework.boot.*; import org.springframework.boot.autoconfigure.*; import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
@SpringBootApplication @EnableDiscoveryClient public class PaymentServiceApplication { public static void main(String[] args){SpringApplication.run(PaymentServiceApplication.class,args);} }