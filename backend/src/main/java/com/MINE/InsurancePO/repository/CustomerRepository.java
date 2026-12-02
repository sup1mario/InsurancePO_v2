package com.MINE.InsurancePO.repository;

import com.MINE.InsurancePO.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

}
