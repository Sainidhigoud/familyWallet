package com.healthwallet.healthwallet_backend.controller;

import com.healthwallet.healthwallet_backend.dto.AuthResponse;
import com.healthwallet.healthwallet_backend.dto.LoginDTO;
import com.healthwallet.healthwallet_backend.entity.User;
import com.healthwallet.healthwallet_backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    // Register User
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> registerUser(@Valid @RequestBody User user) {
        AuthResponse authResponse = userService.registerUser(user);
        if (authResponse == null) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(authResponse);
    }

    // Existing create user endpoint (admin use)
    @PostMapping
    public User createUser(@Valid @RequestBody User user) {
        return userService.saveUser(user);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> loginUser(@RequestBody LoginDTO loginDTO) {
        AuthResponse authResponse = userService.loginUser(loginDTO);
        if (authResponse == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(authResponse);
    }

    // Get All Users
    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    // Get User By ID
    @GetMapping("/{id}")
    public User getUserById(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    // Update User
    @PutMapping("/{id}")
public User updateUser(@PathVariable Long id, @Valid @RequestBody User user) {
    return userService.updateUser(id, user);
}

    // Delete User
    @DeleteMapping("/{id}")
    public String deleteUser(@PathVariable Long id) {
        return userService.deleteUser(id);
    }
}