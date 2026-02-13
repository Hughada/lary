package com.kary.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {
    private String userId;
    private String email;
    private String name;
    private String picture;
    private String phone;
    private String role;
    private String createdAt;
}
